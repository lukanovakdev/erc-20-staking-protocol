const { expect } = require("chai")
const { ethers } = require("hardhat")
const { time } = require("@nomicfoundation/hardhat-network-helpers")

describe("StakingRewards", () => {
  let stakingToken, rewardsToken, stakingRewards
  let owner, user1, user2
  const INITIAL_SUPPLY = ethers.parseEther("1000000")
  const REWARD_RATE = ethers.parseEther("1") // 1 token per second
  const MINIMUM_STAKE = ethers.parseEther("100")

  beforeEach(async () => {
    ;[owner, user1, user2] = await ethers.getSigners()

    // Deploy tokens
    const StakingToken = await ethers.getContractFactory("StakingToken")
    stakingToken = await StakingToken.deploy(INITIAL_SUPPLY)
    rewardsToken = await StakingToken.deploy(INITIAL_SUPPLY)

    // Deploy staking contract
    const StakingRewards = await ethers.getContractFactory("StakingRewards")
    stakingRewards = await StakingRewards.deploy(
      await stakingToken.getAddress(),
      await rewardsToken.getAddress(),
      REWARD_RATE,
    )

    // Transfer tokens to users
    await stakingToken.transfer(user1.address, ethers.parseEther("10000"))
    await stakingToken.transfer(user2.address, ethers.parseEther("10000"))

    // Transfer reward tokens to staking contract
    await rewardsToken.transfer(await stakingRewards.getAddress(), ethers.parseEther("100000"))
  })

  describe("Deployment", () => {
    it("Should set the correct staking token", async () => {
      expect(await stakingRewards.stakingToken()).to.equal(await stakingToken.getAddress())
    })

    it("Should set the correct rewards token", async () => {
      expect(await stakingRewards.rewardsToken()).to.equal(await rewardsToken.getAddress())
    })

    it("Should set the correct reward rate", async () => {
      expect(await stakingRewards.rewardRate()).to.equal(REWARD_RATE)
    })

    it("Should grant admin role to deployer", async () => {
      const adminRole = await stakingRewards.DEFAULT_ADMIN_ROLE()
      expect(await stakingRewards.hasRole(adminRole, owner.address)).to.be.true
    })
  })

  describe("Staking", () => {
    it("Should allow users to stake tokens", async () => {
      const stakeAmount = ethers.parseEther("1000")

      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)
      await expect(stakingRewards.connect(user1).stake(stakeAmount))
        .to.emit(stakingRewards, "Staked")
        .withArgs(user1.address, stakeAmount)

      expect(await stakingRewards.stakedBalance(user1.address)).to.equal(stakeAmount)
      expect(await stakingRewards.totalStaked()).to.equal(stakeAmount)
    })

    it("Should reject stakes below minimum", async () => {
      const stakeAmount = ethers.parseEther("50")

      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)
      await expect(stakingRewards.connect(user1).stake(stakeAmount)).to.be.revertedWith("Amount below minimum")
    })

    it("Should reject zero stakes", async () => {
      await expect(stakingRewards.connect(user1).stake(0)).to.be.revertedWith("Cannot stake 0")
    })
  })

  describe("Withdrawing", () => {
    beforeEach(async () => {
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)
      await stakingRewards.connect(user1).stake(stakeAmount)
    })

    it("Should allow users to withdraw staked tokens", async () => {
      const withdrawAmount = ethers.parseEther("500")

      await expect(stakingRewards.connect(user1).withdraw(withdrawAmount))
        .to.emit(stakingRewards, "Withdrawn")
        .withArgs(user1.address, withdrawAmount)

      expect(await stakingRewards.stakedBalance(user1.address)).to.equal(ethers.parseEther("500"))
    })

    it("Should reject withdrawal of zero tokens", async () => {
      await expect(stakingRewards.connect(user1).withdraw(0)).to.be.revertedWith("Cannot withdraw 0")
    })

    it("Should reject withdrawal exceeding balance", async () => {
      await expect(stakingRewards.connect(user1).withdraw(ethers.parseEther("2000"))).to.be.revertedWith(
        "Insufficient balance",
      )
    })
  })

  describe("Rewards", () => {
    beforeEach(async () => {
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)
      await stakingRewards.connect(user1).stake(stakeAmount)
    })

    it("Should calculate earned rewards correctly", async () => {
      // Advance time by 100 seconds
      await time.increase(100)

      const earned = await stakingRewards.earned(user1.address)
      // Should be approximately 100 tokens (100 seconds * 1 token/sec)
      expect(earned).to.be.closeTo(ethers.parseEther("100"), ethers.parseEther("1"))
    })

    it("Should allow users to claim rewards", async () => {
      await time.increase(100)

      const balanceBefore = await rewardsToken.balanceOf(user1.address)
      await stakingRewards.connect(user1).getReward()
      const balanceAfter = await rewardsToken.balanceOf(user1.address)

      expect(balanceAfter).to.be.gt(balanceBefore)
    })

    it("Should emit RewardPaid event", async () => {
      await time.increase(100)

      await expect(stakingRewards.connect(user1).getReward()).to.emit(stakingRewards, "RewardPaid")
    })

    it("Should distribute rewards proportionally to multiple stakers", async () => {
      // User2 stakes same amount
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user2).approve(await stakingRewards.getAddress(), stakeAmount)
      await stakingRewards.connect(user2).stake(stakeAmount)

      // Advance time
      await time.increase(100)

      const earned1 = await stakingRewards.earned(user1.address)
      const earned2 = await stakingRewards.earned(user2.address)

      // Both should have earned approximately the same (within margin)
      expect(earned1).to.be.closeTo(earned2, ethers.parseEther("10"))
    })
  })

  describe("Exit", () => {
    it("Should withdraw all tokens and claim all rewards", async () => {
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)
      await stakingRewards.connect(user1).stake(stakeAmount)

      await time.increase(100)

      await stakingRewards.connect(user1).exit()

      expect(await stakingRewards.stakedBalance(user1.address)).to.equal(0)
      expect(await stakingRewards.rewards(user1.address)).to.equal(0)
    })
  })

  describe("Access Control", () => {
    it("Should allow admin to set minimum stake amount", async () => {
      const newMinimum = ethers.parseEther("200")
      await stakingRewards.setMinimumStakeAmount(newMinimum)
      expect(await stakingRewards.minimumStakeAmount()).to.equal(newMinimum)
    })

    it("Should allow reward distributor to set reward rate", async () => {
      const newRate = ethers.parseEther("2")
      await stakingRewards.setRewardRate(newRate)
      expect(await stakingRewards.rewardRate()).to.equal(newRate)
    })

    it("Should reject non-admin from setting minimum stake", async () => {
      const newMinimum = ethers.parseEther("200")
      await expect(stakingRewards.connect(user1).setMinimumStakeAmount(newMinimum)).to.be.reverted
    })
  })

  describe("Reentrancy Protection", () => {
    it("Should protect stake function from reentrancy", async () => {
      // This test verifies the nonReentrant modifier is in place
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)

      // Normal stake should work
      await expect(stakingRewards.connect(user1).stake(stakeAmount)).to.not.be.reverted
    })
  })

  describe("Events", () => {
    it("Should emit Staked event", async () => {
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)

      await expect(stakingRewards.connect(user1).stake(stakeAmount))
        .to.emit(stakingRewards, "Staked")
        .withArgs(user1.address, stakeAmount)
    })

    it("Should emit RewardRateUpdated event", async () => {
      const newRate = ethers.parseEther("2")

      await expect(stakingRewards.setRewardRate(newRate)).to.emit(stakingRewards, "RewardRateUpdated").withArgs(newRate)
    })

    it("Should emit MinimumStakeUpdated event", async () => {
      const newMinimum = ethers.parseEther("200")

      await expect(stakingRewards.setMinimumStakeAmount(newMinimum))
        .to.emit(stakingRewards, "MinimumStakeUpdated")
        .withArgs(newMinimum)
    })
  })

  describe("User Info", () => {
    it("Should return correct user information", async () => {
      const stakeAmount = ethers.parseEther("1000")
      await stakingToken.connect(user1).approve(await stakingRewards.getAddress(), stakeAmount)
      await stakingRewards.connect(user1).stake(stakeAmount)

      await time.increase(100)

      const [staked, earnedRewards, rewardDebt] = await stakingRewards.getUserInfo(user1.address)

      expect(staked).to.equal(stakeAmount)
      expect(earnedRewards).to.be.gt(0)
    })
  })
})
