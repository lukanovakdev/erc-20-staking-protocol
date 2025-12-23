// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import "@openzeppelin/contracts/access/AccessControl.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title StakingRewards
 * @dev ERC-20 staking contract with time-based reward distribution
 * Features:
 * - Stake and unstake ERC-20 tokens
 * - Earn rewards proportional to stake amount and duration
 * - Role-based access control
 * - Reentrancy protection
 * - Event emission for all key actions
 */
contract StakingRewards is AccessControl, ReentrancyGuard {
    using SafeERC20 for IERC20;

    // Roles
    bytes32 public constant REWARD_DISTRIBUTOR_ROLE = keccak256("REWARD_DISTRIBUTOR_ROLE");

    // Tokens
    IERC20 public immutable stakingToken;
    IERC20 public immutable rewardsToken;

    // Reward rate (rewards per second per token staked)
    uint256 public rewardRate;
    uint256 public lastUpdateTime;
    uint256 public rewardPerTokenStored;

    // Staking parameters
    uint256 public totalStaked;
    uint256 public minimumStakeAmount;

    // User data
    mapping(address => uint256) public stakedBalance;
    mapping(address => uint256) public userRewardPerTokenPaid;
    mapping(address => uint256) public rewards;

    // Events
    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardPaid(address indexed user, uint256 reward);
    event RewardRateUpdated(uint256 newRate);
    event MinimumStakeUpdated(uint256 newMinimum);
    event RewardAdded(uint256 reward);

    /**
     * @dev Constructor
     * @param _stakingToken Token to be staked
     * @param _rewardsToken Token used for rewards
     * @param _rewardRate Initial reward rate
     */
    constructor(
        address _stakingToken,
        address _rewardsToken,
        uint256 _rewardRate
    ) {
        require(_stakingToken != address(0), "Invalid staking token");
        require(_rewardsToken != address(0), "Invalid rewards token");
        
        stakingToken = IERC20(_stakingToken);
        rewardsToken = IERC20(_rewardsToken);
        rewardRate = _rewardRate;
        minimumStakeAmount = 100 * 10**18; // 100 tokens minimum
        
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        _grantRole(REWARD_DISTRIBUTOR_ROLE, msg.sender);
        
        lastUpdateTime = block.timestamp;
    }

    /**
     * @dev Calculate reward per token
     */
    function rewardPerToken() public view returns (uint256) {
        if (totalStaked == 0) {
            return rewardPerTokenStored;
        }
        return rewardPerTokenStored + 
            ((block.timestamp - lastUpdateTime) * rewardRate * 1e18 / totalStaked);
    }

    /**
     * @dev Calculate earned rewards for a user
     */
    function earned(address account) public view returns (uint256) {
        return (stakedBalance[account] * 
            (rewardPerToken() - userRewardPerTokenPaid[account]) / 1e18) + 
            rewards[account];
    }

    /**
     * @dev Update reward variables
     */
    modifier updateReward(address account) {
        rewardPerTokenStored = rewardPerToken();
        lastUpdateTime = block.timestamp;
        
        if (account != address(0)) {
            rewards[account] = earned(account);
            userRewardPerTokenPaid[account] = rewardPerTokenStored;
        }
        _;
    }

    /**
     * @dev Stake tokens
     * @param amount Amount to stake
     */
    function stake(uint256 amount) external nonReentrant updateReward(msg.sender) {
        require(amount >= minimumStakeAmount, "Amount below minimum");
        require(amount > 0, "Cannot stake 0");
        
        totalStaked += amount;
        stakedBalance[msg.sender] += amount;
        
        stakingToken.safeTransferFrom(msg.sender, address(this), amount);
        
        emit Staked(msg.sender, amount);
    }

    /**
     * @dev Withdraw staked tokens
     * @param amount Amount to withdraw
     */
    function withdraw(uint256 amount) public nonReentrant updateReward(msg.sender) {
        require(amount > 0, "Cannot withdraw 0");
        require(stakedBalance[msg.sender] >= amount, "Insufficient balance");
        
        totalStaked -= amount;
        stakedBalance[msg.sender] -= amount;
        
        stakingToken.safeTransfer(msg.sender, amount);
        
        emit Withdrawn(msg.sender, amount);
    }

    /**
     * @dev Claim earned rewards
     */
    function getReward() public nonReentrant updateReward(msg.sender) {
        uint256 reward = rewards[msg.sender];
        if (reward > 0) {
            rewards[msg.sender] = 0;
            rewardsToken.safeTransfer(msg.sender, reward);
            emit RewardPaid(msg.sender, reward);
        }
    }

    /**
     * @dev Withdraw all stake and claim all rewards
     */
    function exit() external {
        withdraw(stakedBalance[msg.sender]);
        getReward();
    }

    /**
     * @dev Update reward rate (only reward distributor)
     * @param _rewardRate New reward rate
     */
    function setRewardRate(uint256 _rewardRate) 
        external 
        onlyRole(REWARD_DISTRIBUTOR_ROLE) 
        updateReward(address(0)) 
    {
        rewardRate = _rewardRate;
        emit RewardRateUpdated(_rewardRate);
    }

    /**
     * @dev Update minimum stake amount (only admin)
     * @param _minimumStakeAmount New minimum stake amount
     */
    function setMinimumStakeAmount(uint256 _minimumStakeAmount) 
        external 
        onlyRole(DEFAULT_ADMIN_ROLE) 
    {
        minimumStakeAmount = _minimumStakeAmount;
        emit MinimumStakeUpdated(_minimumStakeAmount);
    }

    /**
     * @dev Add rewards to the contract (only reward distributor)
     * @param amount Amount of reward tokens to add
     */
    function notifyRewardAmount(uint256 amount) 
        external 
        onlyRole(REWARD_DISTRIBUTOR_ROLE) 
        updateReward(address(0)) 
    {
        rewardsToken.safeTransferFrom(msg.sender, address(this), amount);
        emit RewardAdded(amount);
    }

    /**
     * @dev Get user staking info
     */
    function getUserInfo(address account) external view returns (
        uint256 staked,
        uint256 earnedRewards,
        uint256 rewardDebt
    ) {
        return (
            stakedBalance[account],
            earned(account),
            userRewardPerTokenPaid[account]
        );
    }
}
