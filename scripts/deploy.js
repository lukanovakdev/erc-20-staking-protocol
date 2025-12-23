const hre = require("hardhat")
const { ethers } = require("hardhat")

async function main() {
  console.log("Starting deployment...\n")

  const [deployer] = await ethers.getSigners()
  console.log("Deploying contracts with account:", deployer.address)
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString())
  console.log()

  // Deploy Staking Token
  console.log("Deploying StakingToken...")
  const initialSupply = ethers.parseEther("1000000") // 1 million tokens
  const StakingToken = await ethers.getContractFactory("StakingToken")
  const stakingToken = await StakingToken.deploy(initialSupply)
  await stakingToken.waitForDeployment()
  const stakingTokenAddress = await stakingToken.getAddress()
  console.log("StakingToken deployed to:", stakingTokenAddress)
  console.log()

  // Deploy Rewards Token (using same token for simplicity)
  console.log("Deploying RewardsToken...")
  const RewardsToken = await ethers.getContractFactory("StakingToken")
  const rewardsToken = await RewardsToken.deploy(initialSupply)
  await rewardsToken.waitForDeployment()
  const rewardsTokenAddress = await rewardsToken.getAddress()
  console.log("RewardsToken deployed to:", rewardsTokenAddress)
  console.log()

  // Deploy Staking Contract
  console.log("Deploying StakingRewards...")
  const rewardRate = ethers.parseEther("1") // 1 token per second
  const StakingRewards = await ethers.getContractFactory("StakingRewards")
  const stakingRewards = await StakingRewards.deploy(stakingTokenAddress, rewardsTokenAddress, rewardRate)
  await stakingRewards.waitForDeployment()
  const stakingRewardsAddress = await stakingRewards.getAddress()
  console.log("StakingRewards deployed to:", stakingRewardsAddress)
  console.log()

  // Transfer some reward tokens to the staking contract
  console.log("Transferring reward tokens to staking contract...")
  const rewardAmount = ethers.parseEther("100000") // 100k tokens for rewards
  await rewardsToken.transfer(stakingRewardsAddress, rewardAmount)
  console.log("Transferred", ethers.formatEther(rewardAmount), "reward tokens")
  console.log()

  // Summary
  console.log("Deployment Summary:")
  console.log("===================")
  console.log("Staking Token:", stakingTokenAddress)
  console.log("Rewards Token:", rewardsTokenAddress)
  console.log("Staking Contract:", stakingRewardsAddress)
  console.log()
  console.log("Save these addresses to your .env file:")
  console.log(`NEXT_PUBLIC_STAKING_TOKEN_ADDRESS=${stakingTokenAddress}`)
  console.log(`NEXT_PUBLIC_REWARDS_TOKEN_ADDRESS=${rewardsTokenAddress}`)
  console.log(`NEXT_PUBLIC_STAKING_CONTRACT_ADDRESS=${stakingRewardsAddress}`)
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error)
    process.exit(1)
  })
