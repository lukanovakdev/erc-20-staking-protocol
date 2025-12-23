export const CONTRACT_ADDRESSES = {
  stakingContract: process.env.NEXT_PUBLIC_STAKING_CONTRACT_ADDRESS || '',
  stakingToken: process.env.NEXT_PUBLIC_STAKING_TOKEN_ADDRESS || '',
  rewardsToken: process.env.NEXT_PUBLIC_REWARDS_TOKEN_ADDRESS || '',
} as const;

export const SUPPORTED_CHAINS = {
  sepolia: 11155111,
  goerli: 5,
  localhost: 31337,
} as const;

export const MINIMUM_STAKE_AMOUNT = 100n * 10n ** 18n; // 100 tokens

export const RPC_URLS = {
  sepolia: process.env.NEXT_PUBLIC_SEPOLIA_RPC_URL || 'https://rpc.sepolia.org',
  goerli: process.env.NEXT_PUBLIC_GOERLI_RPC_URL || 'https://rpc.goerli.eth.gateway.fm',
} as const;

