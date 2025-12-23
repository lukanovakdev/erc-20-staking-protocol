import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '@/shared/utils/constants';
import type { UserStakingInfo } from '@/shared/types';

const STAKING_ABI = [
  'function stake(uint256 amount) external',
  'function withdraw(uint256 amount) public',
  'function getReward() public',
  'function exit() external',
  'function totalStaked() public view returns (uint256)',
  'function stakedBalance(address) public view returns (uint256)',
  'function earned(address account) public view returns (uint256)',
  'function rewardPerToken() public view returns (uint256)',
  'function getUserInfo(address account) external view returns (uint256 staked, uint256 earnedRewards, uint256 rewardDebt)',
  'function minimumStakeAmount() public view returns (uint256)',
  'function rewardRate() public view returns (uint256)',
  'event Staked(address indexed user, uint256 amount)',
  'event Withdrawn(address indexed user, uint256 amount)',
  'event RewardPaid(address indexed user, uint256 reward)',
] as const;

export class StakingContract {
  private contract: ethers.Contract | null = null;
  private provider: ethers.BrowserProvider | null = null;

  async initialize(provider: ethers.BrowserProvider): Promise<void> {
    this.provider = provider;
    const signer = await provider.getSigner();
    this.contract = new ethers.Contract(
      CONTRACT_ADDRESSES.stakingContract,
      STAKING_ABI,
      signer
    );
  }

  async stake(amount: bigint): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.stake(amount);
  }

  async withdraw(amount: bigint): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.withdraw(amount);
  }

  async claimRewards(): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.getReward();
  }

  async exit(): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.exit();
  }

  async getTotalStaked(): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.totalStaked();
  }

  async getUserStakedBalance(address: string): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.stakedBalance(address);
  }

  async getEarnedRewards(address: string): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.earned(address);
  }

  async getUserInfo(address: string): Promise<UserStakingInfo> {
    if (!this.contract) throw new Error('Contract not initialized');
    const [staked, earnedRewards, rewardDebt] = await this.contract.getUserInfo(address);
    return {
      staked: BigInt(staked.toString()),
      earnedRewards: BigInt(earnedRewards.toString()),
      rewardDebt: BigInt(rewardDebt.toString()),
    };
  }

  async getMinimumStakeAmount(): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.minimumStakeAmount();
  }

  async getRewardRate(): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.rewardRate();
  }

  getContract(): ethers.Contract | null {
    return this.contract;
  }
}

export const stakingContract = new StakingContract();

