export interface StakingStats {
  totalStaked: string;
  earnedRewards: string;
  apy: string;
  userStaked: string;
}

export interface UserStakingInfo {
  staked: bigint;
  earnedRewards: bigint;
  rewardDebt: bigint;
}

export interface ContractAddresses {
  stakingContract: string;
  stakingToken: string;
  rewardsToken: string;
}

export interface WalletState {
  address: string | null;
  isConnected: boolean;
  chainId: number | null;
}

export interface TransactionState {
  isLoading: boolean;
  error: string | null;
  success: boolean;
}

