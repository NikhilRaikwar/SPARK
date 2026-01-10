"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { usePrivy, useWallets } from "@privy-io/react-auth";
import {
  Aptos,
  AptosConfig,
  Network,
} from "@aptos-labs/ts-sdk";
import { useMemo, useState, useEffect } from "react";

const MOVEMENT_TESTNET_RPC = "https://testnet.movementnetwork.xyz/v1";
const MOVEMENT_TESTNET_INDEXER = "https://hasura.testnet.movementnetwork.xyz/v1/graphql";

export function usePrivyMovement() {
  const { account, signTransaction, connected: nativeConnected, disconnect: nativeDisconnect } = useWallet();
  const { authenticated, user, logout: privyLogout } = usePrivy();
  const { wallets } = useWallets();
  const [balance, setBalance] = useState<string | null>(null);

  const isConnected = useMemo(() => nativeConnected || authenticated, [nativeConnected, authenticated]);

  const padAddress = (addr: string) => {
    if (!addr) return null;
    if (addr.startsWith("0x")) {
      const cleanAddr = addr.slice(2);
      return `0x${cleanAddr.padStart(64, "0")}`;
    }
    return addr;
  };

  const address = useMemo(() => {
    let rawAddress = null;
    if (authenticated && user?.wallet?.address) rawAddress = user.wallet.address;
    else if (nativeConnected && account?.address) rawAddress = account.address.toString();

    return padAddress(rawAddress as string);
  }, [authenticated, user, nativeConnected, account]);

  const walletType = useMemo(() => {
    if (authenticated) return "Privy Embedded";
    if (nativeConnected) return "Movement Native";
    return null;
  }, [authenticated, nativeConnected]);

  const aptosConfig = new AptosConfig({
    network: Network.CUSTOM,
    fullnode: MOVEMENT_TESTNET_RPC,
    indexer: MOVEMENT_TESTNET_INDEXER,
  });
  const aptos = new Aptos(aptosConfig);

  const fetchBalance = async () => {
    if (!address) return;
    try {
      // Primary method: Account Coins Data
      const resources = await aptos.getAccountCoinsData({ accountAddress: address });
      const moveCoin = resources.find(coin =>
        coin.asset_type === "0x1::aptos_coin::AptosCoin" ||
        coin.asset_type.includes("AptosCoin")
      );

      if (moveCoin) {
        setBalance((moveCoin.amount / 100000000).toFixed(2));
      } else {
        // Fallback: Check Account Resource directly
        try {
          const resource = await aptos.getAccountResource({
            accountAddress: address,
            resourceType: "0x1::coin::CoinStore<0x1::aptos_coin::AptosCoin>",
          });
          const amount = (resource as any).coin.value;
          setBalance((amount / 100000000).toFixed(2));
        } catch (e) {
          setBalance("0.00");
        }
      }
    } catch (error) {
      console.error("Error fetching balance:", error);
      setBalance("0.00");
    }
  };

  useEffect(() => {
    if (address) {
      fetchBalance();
      const interval = setInterval(fetchBalance, 10000); // Update every 10s
      return () => clearInterval(interval);
    }
  }, [address]);

  const disconnect = async () => {
    if (nativeConnected) await nativeDisconnect();
    if (authenticated) await privyLogout();
  };

  const signMovementTransaction = async (transaction: any) => {
    if (nativeConnected) {
      const signed = await signTransaction(transaction);
      return signed;
    }

    if (authenticated && user?.wallet) {
      const embeddedWallet = wallets.find((w) => w.walletClientType === 'privy');
      if (!embeddedWallet) throw new Error("No Privy embedded wallet found");

      throw new Error("Privy embedded wallet signing for Movement is currently experimental. Please use a native Movement wallet for transaction signing.");
    }

    throw new Error("No wallet connected");
  };

  return {
    isConnected,
    address,
    walletType,
    balance,
    disconnect,
    signMovementTransaction,
    network: Network.TESTNET,
    rpcUrl: MOVEMENT_TESTNET_RPC,
    indexerUrl: MOVEMENT_TESTNET_INDEXER,
    explorerUrl: "https://explorer.movementnetwork.xyz/?network=bardock+testnet"
  };
}
