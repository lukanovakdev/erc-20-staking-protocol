# Project Structure Upgrade & Migration Guide

## Overview

The project has been upgraded with a modern, scalable architecture and migrated from Shadcn UI to Material-UI (MUI).

## Key Changes

### 1. UI Library Migration
- **Removed**: Shadcn UI / Radix UI components
- **Added**: Material-UI (MUI) v6 with custom dark theme
- **Benefits**: Better TypeScript support, comprehensive component library, mature ecosystem

### 2. New Directory Structure

```
src/
├── features/              # Feature-based organization
│   └── staking/
│       ├── components/   # Feature-specific components
│       └── hooks/        # Feature-specific hooks
├── shared/               # Shared code across features
│   ├── types/           # TypeScript interfaces and types
│   └── utils/           # Utility functions
├── services/            # Business logic layer
│   ├── wallet/          # Wallet connection service
│   └── contracts/       # Smart contract interaction services
└── lib/                 # Third-party library configurations
    └── mui/             # MUI theme configuration
```

### 3. Architecture Improvements

#### Services Layer
- **WalletService**: Handles wallet connections, account management, and chain switching
- **StakingContract**: Type-safe contract interactions for staking operations
- **TokenContract**: ERC-20 token operations (balance, allowance, approve)

#### Custom Hooks
- **useStaking**: Comprehensive hook for staking operations with state management

#### Type Safety
- Centralized type definitions in `src/shared/types/`
- Global type declarations for Web3 providers
- Strong typing throughout the application

### 4. Updated Files

#### Core Application
- `app/layout.tsx`: Updated to use MUI ThemeProvider
- `app/page.tsx`: Updated imports to new structure
- `app/globals.css`: Simplified (MUI handles most styling)

#### Configuration
- `package.json`: Removed Shadcn/Radix dependencies, added MUI
- `tsconfig.json`: Updated paths to use `src/` directory

### 5. Removed Files
- `components/staking-dashboard.tsx` (moved to `src/features/staking/components/`)
- `components/theme-provider.tsx` (replaced with MUI ThemeProvider)

### 6. New Files Created

#### Types
- `src/shared/types/index.ts`: Core type definitions
- `src/shared/types/global.d.ts`: Global type declarations

#### Utils
- `src/shared/utils/format.ts`: Token amount formatting utilities
- `src/shared/utils/constants.ts`: Application constants

#### Services
- `src/services/wallet/wallet.service.ts`: Wallet management
- `src/services/contracts/staking.contract.ts`: Staking contract interactions
- `src/services/contracts/token.contract.ts`: Token contract interactions

#### Features
- `src/features/staking/components/staking-dashboard.tsx`: New MUI-based dashboard
- `src/features/staking/hooks/use-staking.ts`: Staking operations hook

#### Theme
- `src/lib/mui/theme.ts`: MUI theme configuration
- `src/lib/mui/theme-provider.tsx`: Theme provider component

## Migration Notes

### Old Components Directory
The `components/ui/` directory still exists with Shadcn components but is no longer used. You can safely remove it if not needed.

### Environment Variables
Ensure your `.env` file includes:
```env
NEXT_PUBLIC_STAKING_CONTRACT_ADDRESS=0x...
NEXT_PUBLIC_STAKING_TOKEN_ADDRESS=0x...
NEXT_PUBLIC_REWARDS_TOKEN_ADDRESS=0x...
```

### Installation
After pulling these changes, run:
```bash
pnpm install
# or
npm install
```

## Benefits of New Structure

1. **Scalability**: Feature-based organization makes it easy to add new features
2. **Maintainability**: Clear separation of concerns (services, hooks, components)
3. **Type Safety**: Comprehensive TypeScript types throughout
4. **Reusability**: Shared utilities and types can be used across features
5. **Testability**: Services and hooks can be easily unit tested
6. **Modern UI**: Material-UI provides a professional, accessible component library

## Next Steps

1. Install dependencies: `pnpm install`
2. Update environment variables with contract addresses
3. Test wallet connection and staking operations
4. (Optional) Remove old `components/ui/` directory if not needed

