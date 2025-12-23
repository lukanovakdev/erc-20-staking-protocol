import { ethers } from 'ethers';
import type { WalletState } from '@/shared/types';

export class WalletService {
  private provider: ethers.BrowserProvider | null = null;
  private signer: ethers.JsonRpcSigner | null = null;

  async connect(): Promise<WalletState> {
    if (typeof window === 'undefined' || !window.ethereum) {
      throw new Error('MetaMask or compatible wallet not found');
    }

    try {
      this.provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await this.provider.send('eth_requestAccounts', []) as string[];
      this.signer = await this.provider.getSigner();
      const network = await this.provider.getNetwork();

      return {
        address: accounts[0],
        isConnected: true,
        chainId: Number(network.chainId),
      };
    } catch (error) {
      throw new Error(`Failed to connect wallet: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async disconnect(): Promise<void> {
    this.provider = null;
    this.signer = null;
  }

  async getAccount(): Promise<string | null> {
    if (!this.provider) return null;
    try {
      const accounts = await this.provider.send('eth_accounts', []) as string[];
      return accounts[0] || null;
    } catch {
      return null;
    }
  }

  async getChainId(): Promise<number | null> {
    if (!this.provider) return null;
    try {
      const network = await this.provider.getNetwork();
      return Number(network.chainId);
    } catch {
      return null;
    }
  }

  getProvider(): ethers.BrowserProvider | null {
    return this.provider;
  }

  getSigner(): ethers.JsonRpcSigner | null {
    return this.signer;
  }

  async switchChain(chainId: number): Promise<void> {
    if (!window.ethereum) {
      throw new Error('MetaMask not found');
    }

    try {
      await window.ethereum.request({
        method: 'wallet_switchEthereumChain',
        params: [{ chainId: `0x${chainId.toString(16)}` }],
      }) as Promise<void>;
    } catch (error: unknown) {
      const err = error as { code?: number };
      if (err.code === 4902) {
        throw new Error(`Chain ${chainId} not found. Please add it to your wallet.`);
      }
      throw error;
    }
  }
}

export const walletService = new WalletService();

