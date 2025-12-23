# ERC-20 Staking Protocol

A production-ready staking protocol built with Solidity, OpenZeppelin, Hardhat, and Next.js.

## Features

### Smart Contracts
- **StakingToken.sol**: ERC-20 token for staking
- **StakingRewards.sol**: Main staking contract with:
  - Time-based reward distribution
  - Reentrancy protection (OpenZeppelin ReentrancyGuard)
  - Role-based access control (OpenZeppelin AccessControl)
  - Comprehensive event emission
  - Proportional reward distribution

### Security
- ✅ OpenZeppelin security standards
- ✅ Reentrancy protection on all state-changing functions
- ✅ Role-based access control (Admin & Reward Distributor roles)
- ✅ SafeERC20 for token transfers
- ✅ Comprehensive unit tests

### Web Interface
- Modern Next.js 16 dashboard with Material-UI
- Real-time staking statistics
- Easy stake/withdraw/claim interface
- Contract information display
- Feature-based architecture
- Type-safe contract interactions

## Installation

```bash
# Install dependencies
npm install

# Copy environment file
cp .env.example .env
```

## Smart Contract Development

### Compile Contracts
```bash
npm run compile
```

### Run Tests
```bash
npm run test
```

### Test Coverage
```bash
npm run test:coverage
```

### Deploy Locally
```bash
# Start local Hardhat node
npm run node

# In another terminal, deploy
npm run deploy:local
```

### Deploy to Sepolia Testnet
```bash
# Add your private key and RPC URL to .env
npm run deploy:sepolia
```

## Configuration

After deployment, update your `.env` file with the contract addresses:

```env
NEXT_PUBLIC_STAKING_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_REWARDS_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_STAKING_CONTRACT_ADDRESS=0x...
```

## Contract Architecture

### StakingRewards Contract

**Key Functions:**
- `stake(uint256 amount)`: Stake tokens
- `withdraw(uint256 amount)`: Withdraw staked tokens
- `getReward()`: Claim earned rewards
- `exit()`: Withdraw all and claim rewards
- `setRewardRate(uint256 rate)`: Update reward rate (admin only)

**Security Features:**
- NonReentrant modifier on all external functions
- AccessControl for privileged operations
- SafeERC20 for secure token transfers
- Comprehensive input validation

**Events:**
- `Staked(address user, uint256 amount)`
- `Withdrawn(address user, uint256 amount)`
- `RewardPaid(address user, uint256 reward)`
- `RewardRateUpdated(uint256 newRate)`

## Testing

The test suite covers:
- ✅ Deployment and initialization
- ✅ Staking functionality
- ✅ Withdrawal functionality
- ✅ Reward calculation and distribution
- ✅ Access control
- ✅ Reentrancy protection
- ✅ Event emission
- ✅ Edge cases

## Development

```bash
# Run Next.js development server
npm run dev
```

Visit `http://localhost:3000` to see the staking dashboard.

## Project Structure

```
├── contracts/
│   ├── StakingToken.sol
│   └── StakingRewards.sol
├── scripts/
│   └── deploy.js
├── test/
│   └── StakingRewards.test.js
├── app/
│   ├── layout.tsx
│   ├── page.tsx
│   └── globals.css
├── src/
│   ├── features/
│   │   └── staking/
│   │       ├── components/
│   │       │   └── staking-dashboard.tsx
│   │       └── hooks/
│   │           └── use-staking.ts
│   ├── shared/
│   │   ├── types/
│   │   │   ├── index.ts
│   │   │   └── global.d.ts
│   │   └── utils/
│   │       ├── format.ts
│   │       └── constants.ts
│   ├── services/
│   │   ├── wallet/
│   │   │   └── wallet.service.ts
│   │   └── contracts/
│   │       ├── staking.contract.ts
│   │       └── token.contract.ts
│   └── lib/
│       └── mui/
│           ├── theme.ts
│           └── theme-provider.tsx
├── hardhat.config.js
└── package.json
```

### Architecture

- **Features**: Feature-based organization with components and hooks
- **Services**: Business logic layer for wallet and contract interactions
- **Shared**: Reusable types, utilities, and constants
- **Lib**: Third-party library configurations (MUI theme)

## License

MIT
