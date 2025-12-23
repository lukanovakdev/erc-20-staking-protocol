import { StakingDashboard } from "@/features/staking/components/staking-dashboard"
import { Box } from "@mui/material"

export default function Home() {
  return (
    <Box
      sx={{
        minHeight: '100vh',
        background: 'linear-gradient(to bottom, #0f172a, #1e293b)',
      }}
    >
      <StakingDashboard />
    </Box>
  )
}
