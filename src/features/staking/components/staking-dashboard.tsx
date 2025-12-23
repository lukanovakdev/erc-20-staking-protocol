'use client';

import { useState } from 'react';
import {
  Container,
  Typography,
  Box,
  Grid,
  Card,
  CardContent,
  CardHeader,
  Button,
  TextField,
  Chip,
  Stack,
  Alert,
  CircularProgress,
  Divider,
} from '@mui/material';
import {
  AccountBalanceWallet,
  Lock,
  TrendingUp,
  Coins,
  ExitToApp,
} from '@mui/icons-material';
import { useStaking } from '../hooks/use-staking';
import { parseTokenAmount, formatTokenAmount, formatAddress } from '@/shared/utils/format';
import { MINIMUM_STAKE_AMOUNT } from '@/shared/utils/constants';
import { CONTRACT_ADDRESSES } from '@/shared/utils/constants';

export function StakingDashboard() {
  const {
    wallet,
    transaction,
    stats,
    connectWallet,
    disconnectWallet,
    stake,
    withdraw,
    claimRewards,
    exit,
  } = useStaking();

  const [stakeAmount, setStakeAmount] = useState('');
  const [withdrawAmount, setWithdrawAmount] = useState('');

  const handleStake = async () => {
    if (!stakeAmount) return;
    try {
      const amount = parseTokenAmount(stakeAmount);
      await stake(amount);
      setStakeAmount('');
    } catch (error) {
      console.error('Stake error:', error);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount) return;
    try {
      const amount = parseTokenAmount(withdrawAmount);
      await withdraw(amount);
      setWithdrawAmount('');
    } catch (error) {
      console.error('Withdraw error:', error);
    }
  };

  const handleClaimRewards = async () => {
    try {
      await claimRewards();
    } catch (error) {
      console.error('Claim error:', error);
    }
  };

  const handleExit = async () => {
    try {
      await exit();
    } catch (error) {
      console.error('Exit error:', error);
    }
  };

  return (
    <Container maxWidth="lg" sx={{ py: 4 }}>
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <Typography variant="h1" gutterBottom>
          ERC-20 Staking Protocol
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 800, mx: 'auto' }}>
          Stake your tokens to earn rewards. Powered by OpenZeppelin security standards with
          reentrancy protection and role-based access control.
        </Typography>
      </Box>

      <Box sx={{ display: 'flex', justifyContent: 'center', mb: 4 }}>
        {!wallet.isConnected ? (
          <Button
            variant="contained"
            size="large"
            startIcon={<AccountBalanceWallet />}
            onClick={connectWallet}
            disabled={transaction.isLoading}
          >
            Connect Wallet
          </Button>
        ) : (
          <Chip
            icon={<AccountBalanceWallet />}
            label={`Connected: ${formatAddress(wallet.address!)}`}
            color="success"
            onDelete={disconnectWallet}
            sx={{ px: 2, py: 3, fontSize: '0.95rem' }}
          />
        )}
      </Box>

      {transaction.error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => {}}>
          {transaction.error}
        </Alert>
      )}

      {transaction.success && !transaction.isLoading && (
        <Alert severity="success" sx={{ mb: 3 }} onClose={() => {}}>
          Transaction successful!
        </Alert>
      )}

      {wallet.isConnected && (
        <>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <Lock color="primary" />
                    <Typography variant="body2" color="text.secondary">
                      Total Staked
                    </Typography>
                  </Stack>
                  <Typography variant="h4" fontWeight="bold">
                    {stats.totalStaked} STK
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <Coins color="primary" />
                    <Typography variant="body2" color="text.secondary">
                      Your Stake
                    </Typography>
                  </Stack>
                  <Typography variant="h4" fontWeight="bold">
                    {stats.userStaked} STK
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <TrendingUp color="primary" />
                    <Typography variant="body2" color="text.secondary">
                      Earned Rewards
                    </Typography>
                  </Stack>
                  <Typography variant="h4" fontWeight="bold">
                    {stats.earnedRewards} STK
                  </Typography>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Card>
                <CardContent>
                  <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
                    <TrendingUp color="primary" />
                    <Typography variant="body2" color="text.secondary">
                      Current APY
                    </Typography>
                  </Stack>
                  <Typography variant="h4" fontWeight="bold">
                    {stats.apy}%
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader title="Stake Tokens" subheader="Stake your STK tokens to start earning rewards" />
                <CardContent>
                  <Stack spacing={3}>
                    <TextField
                      label="Amount to Stake"
                      type="number"
                      placeholder="0.00"
                      value={stakeAmount}
                      onChange={(e) => setStakeAmount(e.target.value)}
                      fullWidth
                      InputProps={{
                        endAdornment: 'STK',
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Minimum stake: {formatTokenAmount(MINIMUM_STAKE_AMOUNT)} STK
                    </Typography>
                    <Button
                      variant="contained"
                      size="large"
                      fullWidth
                      onClick={handleStake}
                      disabled={transaction.isLoading || !stakeAmount}
                    >
                      {transaction.isLoading ? <CircularProgress size={24} /> : 'Stake Tokens'}
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>

            <Grid item xs={12} md={6}>
              <Card>
                <CardHeader
                  title="Withdraw & Claim"
                  subheader="Withdraw your staked tokens and claim rewards"
                />
                <CardContent>
                  <Stack spacing={3}>
                    <TextField
                      label="Amount to Withdraw"
                      type="number"
                      placeholder="0.00"
                      value={withdrawAmount}
                      onChange={(e) => setWithdrawAmount(e.target.value)}
                      fullWidth
                      InputProps={{
                        endAdornment: 'STK',
                      }}
                    />
                    <Typography variant="caption" color="text.secondary">
                      Available: {stats.userStaked} STK
                    </Typography>
                    <Grid container spacing={2}>
                      <Grid item xs={6}>
                        <Button
                          variant="outlined"
                          size="large"
                          fullWidth
                          onClick={handleWithdraw}
                          disabled={transaction.isLoading || !withdrawAmount}
                        >
                          Withdraw
                        </Button>
                      </Grid>
                      <Grid item xs={6}>
                        <Button
                          variant="outlined"
                          size="large"
                          fullWidth
                          onClick={handleClaimRewards}
                          disabled={transaction.isLoading}
                        >
                          Claim Rewards
                        </Button>
                      </Grid>
                    </Grid>
                    <Button
                      variant="outlined"
                      color="secondary"
                      size="large"
                      fullWidth
                      startIcon={<ExitToApp />}
                      onClick={handleExit}
                      disabled={transaction.isLoading}
                    >
                      Exit (Withdraw All + Claim)
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Grid>
          </Grid>

          <Card>
            <CardHeader title="Contract Information" />
            <CardContent>
              <Stack spacing={3}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Staking Contract
                    </Typography>
                    <Chip
                      label={CONTRACT_ADDRESSES.stakingContract || 'Not deployed'}
                      variant="outlined"
                      sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                    />
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Staking Token
                    </Typography>
                    <Chip
                      label={CONTRACT_ADDRESSES.stakingToken || 'Not deployed'}
                      variant="outlined"
                      sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}
                    />
                  </Grid>
                </Grid>
                <Divider />
                <Box>
                  <Typography variant="subtitle2" gutterBottom>
                    Security Features
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    <Chip label="Reentrancy Protection" size="small" />
                    <Chip label="Role-Based Access Control" size="small" />
                    <Chip label="OpenZeppelin Audited" size="small" />
                    <Chip label="Event Emission" size="small" />
                  </Stack>
                </Box>
              </Stack>
            </CardContent>
          </Card>
        </>
      )}

      {!wallet.isConnected && (
        <Card sx={{ maxWidth: 800, mx: 'auto', mt: 4 }}>
          <CardHeader title="Getting Started" />
          <CardContent>
            <Stack spacing={2} component="ol" sx={{ pl: 3 }}>
              <Typography component="li" variant="body2">
                <strong>Deploy Contracts:</strong> Run{' '}
                <code style={{ background: 'rgba(255,255,255,0.1)', padding: '2px 6px', borderRadius: 4 }}>
                  npm run deploy:sepolia
                </code>{' '}
                to deploy to Sepolia testnet
              </Typography>
              <Typography component="li" variant="body2">
                <strong>Update Environment:</strong> Add the contract addresses to your .env file
              </Typography>
              <Typography component="li" variant="body2">
                <strong>Connect Wallet:</strong> Connect your MetaMask or other Web3 wallet
              </Typography>
              <Typography component="li" variant="body2">
                <strong>Get Tokens:</strong> You'll need STK tokens to stake (minted during deployment)
              </Typography>
              <Typography component="li" variant="body2">
                <strong>Start Staking:</strong> Stake your tokens and start earning rewards!
              </Typography>
            </Stack>
          </CardContent>
        </Card>
      )}
    </Container>
  );
}

