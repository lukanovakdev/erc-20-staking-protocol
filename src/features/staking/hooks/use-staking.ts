'use client';

import { useState, useEffect, useCallback } from 'react';
import { walletService } from '@/services/wallet/wallet.service';
import { stakingContract } from '@/services/contracts/staking.contract';
import { stakingTokenContract, rewardsTokenContract } from '@/services/contracts/token.contract';
import { CONTRACT_ADDRESSES, MINIMUM_STAKE_AMOUNT } from '@/shared/utils/constants';
import { formatTokenAmount } from '@/shared/utils/format';
import type { WalletState, TransactionState, UserStakingInfo } from '@/shared/types';

export function useStaking() {
  const [wallet, setWallet] = useState<WalletState>({
    address: null,
    isConnected: false,
    chainId: null,
  });

  const [transaction, setTransaction] = useState<TransactionState>({
    isLoading: false,
    error: null,
    success: false,
  });

  const [stats, setStats] = useState({
    totalStaked: '0',
    userStaked: '0',
    earnedRewards: '0',
    apy: '0',
  });

  const [userInfo, setUserInfo] = useState<UserStakingInfo | null>(null);

  const connectWallet = useCallback(async () => {
    try {
      setTransaction({ isLoading: true, error: null, success: false });
      const walletState = await walletService.connect();
      setWallet(walletState);

      const provider = walletService.getProvider();
      if (provider && walletState.address) {
        await stakingContract.initialize(provider);
        await stakingTokenContract.initialize(provider, CONTRACT_ADDRESSES.stakingToken);
        await rewardsTokenContract.initialize(provider, CONTRACT_ADDRESSES.rewardsToken);
        await loadStats(walletState.address);
      }
      setTransaction({ isLoading: false, error: null, success: true });
    } catch (error) {
      setTransaction({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to connect wallet',
        success: false,
      });
    }
  }, []);

  const disconnectWallet = useCallback(async () => {
    await walletService.disconnect();
    setWallet({ address: null, isConnected: false, chainId: null });
    setStats({ totalStaked: '0', userStaked: '0', earnedRewards: '0', apy: '0' });
    setUserInfo(null);
  }, []);

  const loadStats = useCallback(async (address: string) => {
    try {
      const [totalStaked, userStaked, earnedRewards, userInfoData] = await Promise.all([
        stakingContract.getTotalStaked(),
        stakingContract.getUserStakedBalance(address),
        stakingContract.getEarnedRewards(address),
        stakingContract.getUserInfo(address),
      ]);

      setStats({
        totalStaked: formatTokenAmount(totalStaked),
        userStaked: formatTokenAmount(userStaked),
        earnedRewards: formatTokenAmount(earnedRewards),
        apy: '12.5', // TODO: Calculate from rewardRate
      });

      setUserInfo(userInfoData);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  }, []);

  const stake = useCallback(async (amount: bigint) => {
    if (amount < MINIMUM_STAKE_AMOUNT) {
      throw new Error(`Amount must be at least ${formatTokenAmount(MINIMUM_STAKE_AMOUNT)} tokens`);
    }

    try {
      setTransaction({ isLoading: true, error: null, success: false });

      // Check allowance
      const allowance = await stakingTokenContract.getAllowance(
        wallet.address!,
        CONTRACT_ADDRESSES.stakingContract
      );

      if (allowance < amount) {
        // Approve first
        const approveTx = await stakingTokenContract.approve(
          CONTRACT_ADDRESSES.stakingContract,
          amount
        );
        await approveTx.wait();
      }

      // Stake
      const tx = await stakingContract.stake(amount);
      await tx.wait();

      if (wallet.address) {
        await loadStats(wallet.address);
      }

      setTransaction({ isLoading: false, error: null, success: true });
    } catch (error) {
      setTransaction({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Transaction failed',
        success: false,
      });
      throw error;
    }
  }, [wallet.address, loadStats]);

  const withdraw = useCallback(async (amount: bigint) => {
    try {
      setTransaction({ isLoading: true, error: null, success: false });
      const tx = await stakingContract.withdraw(amount);
      await tx.wait();

      if (wallet.address) {
        await loadStats(wallet.address);
      }

      setTransaction({ isLoading: false, error: null, success: true });
    } catch (error) {
      setTransaction({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Transaction failed',
        success: false,
      });
      throw error;
    }
  }, [wallet.address, loadStats]);

  const claimRewards = useCallback(async () => {
    try {
      setTransaction({ isLoading: true, error: null, success: false });
      const tx = await stakingContract.claimRewards();
      await tx.wait();

      if (wallet.address) {
        await loadStats(wallet.address);
      }

      setTransaction({ isLoading: false, error: null, success: true });
    } catch (error) {
      setTransaction({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Transaction failed',
        success: false,
      });
      throw error;
    }
  }, [wallet.address, loadStats]);

  const exit = useCallback(async () => {
    try {
      setTransaction({ isLoading: true, error: null, success: false });
      const tx = await stakingContract.exit();
      await tx.wait();

      if (wallet.address) {
        await loadStats(wallet.address);
      }

      setTransaction({ isLoading: false, error: null, success: true });
    } catch (error) {
      setTransaction({
        isLoading: false,
        error: error instanceof Error ? error.message : 'Transaction failed',
        success: false,
      });
      throw error;
    }
  }, [wallet.address, loadStats]);

  useEffect(() => {
    if (wallet.isConnected && wallet.address) {
      loadStats(wallet.address);
      const interval = setInterval(() => loadStats(wallet.address!), 30000); // Refresh every 30s
      return () => clearInterval(interval);
    }
  }, [wallet.isConnected, wallet.address, loadStats]);

  return {
    wallet,
    transaction,
    stats,
    userInfo,
    connectWallet,
    disconnectWallet,
    stake,
    withdraw,
    claimRewards,
    exit,
    refreshStats: () => wallet.address && loadStats(wallet.address),
  };
}

