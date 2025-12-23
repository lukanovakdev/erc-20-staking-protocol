import { ethers } from 'ethers';
import { CONTRACT_ADDRESSES } from '@/shared/utils/constants';

const ERC20_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function allowance(address owner, address spender) view returns (uint256)',
  'function approve(address spender, uint256 amount) returns (bool)',
  'function decimals() view returns (uint8)',
  'function symbol() view returns (string)',
  'function name() view returns (string)',
] as const;

export class TokenContract {
  private contract: ethers.Contract | null = null;
  private provider: ethers.BrowserProvider | null = null;

  async initialize(provider: ethers.BrowserProvider, tokenAddress: string): Promise<void> {
    this.provider = provider;
    const signer = await provider.getSigner();
    this.contract = new ethers.Contract(tokenAddress, ERC20_ABI, signer);
  }

  async getBalance(address: string): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.balanceOf(address);
  }

  async getAllowance(owner: string, spender: string): Promise<bigint> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.allowance(owner, spender);
  }

  async approve(spender: string, amount: bigint): Promise<ethers.ContractTransactionResponse> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.approve(spender, amount);
  }

  async getDecimals(): Promise<number> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.decimals();
  }

  async getSymbol(): Promise<string> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.symbol();
  }

  async getName(): Promise<string> {
    if (!this.contract) throw new Error('Contract not initialized');
    return this.contract.name();
  }
}

export const stakingTokenContract = new TokenContract();
export const rewardsTokenContract = new TokenContract();

