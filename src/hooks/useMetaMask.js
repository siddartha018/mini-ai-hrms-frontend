import { useState, useCallback, useEffect } from 'react';
import { ethers } from 'ethers';

const chainIdMumbai = '0x13881';

export function useMetaMask() {
  const [account, setAccount] = useState(null);
  const [chainId, setChainId] = useState(null);
  const [error, setError] = useState(null);
  const [connecting, setConnecting] = useState(false);

  const connect = useCallback(async () => {
    if (!window.ethereum) {
      setError('MetaMask not installed');
      return null;
    }
    setConnecting(true);
    setError(null);
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send('eth_requestAccounts', []);
      const network = await provider.getNetwork();
      const chainIdHex = '0x' + network.chainId.toString(16);
      setChainId(chainIdHex);
      setAccount(accounts[0] ?? null);
      if (chainIdHex !== chainIdMumbai) {
        try {
          await window.ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: chainIdMumbai }],
          });
          setChainId(chainIdMumbai);
        } catch (switchErr) {
          setError('Please switch to Polygon Mumbai in MetaMask');
        }
      }
      return accounts[0] ?? null;
    } catch (err) {
      setError(err.message || 'Failed to connect');
      return null;
    } finally {
      setConnecting(false);
    }
  }, []);

  const disconnect = useCallback(() => {
    setAccount(null);
    setChainId(null);
    setError(null);
  }, []);

  useEffect(() => {
    if (!window.ethereum) return;
    const onAccounts = (accounts) => setAccount(accounts[0] ?? null);
    const onChain = () => window.ethereum?.request({ method: 'eth_chainId' }).then(setChainId);
    window.ethereum.on('accountsChanged', onAccounts);
    window.ethereum.on('chainChanged', onChain);
    return () => {
      window.ethereum?.removeListener('accountsChanged', onAccounts);
      window.ethereum?.removeListener('chainChanged', onChain);
    };
  }, []);

  return { account, chainId, error, connecting, connect, disconnect, isMumbai: chainId === chainIdMumbai };
}
