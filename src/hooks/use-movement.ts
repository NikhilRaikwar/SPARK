"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import {
  Aptos,
  AptosConfig,
  Network,
  InputGenerateTransactionPayloadData,
} from "@aptos-labs/ts-sdk";
import { useMemo, useState, useEffect } from "react";

const MOVEMENT_TESTNET_RPC = "https://testnet.movementnetwork.xyz/v1";
const MOVEMENT_TESTNET_INDEXER = "https://hasura.testnet.movementnetwork.xyz/v1/graphql";

export function useMovement() {
  const {
    account,
    signTransaction,
    signAndSubmitTransaction,
    connected,
    disconnect
  } = useWallet();

  const [balance, setBalance] = useState<string | null>(null);

  const isConnected = connected;

  const padAddress = (addr: string) => {
    if (!addr) return null;
    if (addr.startsWith("0x")) {
      const cleanAddr = addr.slice(2);
      return `0x${cleanAddr.padStart(64, "0")}`;
    }
    return addr;
  };

  const address = useMemo(() => {
    if (connected && account?.address) return padAddress(account.address.toString());
    return null;
  }, [connected, account]);

  const walletType = useMemo(() => {
    if (connected) return "Movement Native";
    return null;
  }, [connected]);

  const aptosConfig = new AptosConfig({
    network: Network.CUSTOM,
    fullnode: MOVEMENT_TESTNET_RPC,
    indexer: MOVEMENT_TESTNET_INDEXER,
  });
  const aptos = new Aptos(aptosConfig);

  const fetchBalance = async () => {
    if (!address) return;
    try {
      const resources = await aptos.getAccountCoinsData({ accountAddress: address });
      const moveCoin = resources.find(coin =>
        coin.asset_type === "0x1::aptos_coin::AptosCoin" ||
        coin.asset_type.includes("AptosCoin")
      );

      if (moveCoin) {
        setBalance((moveCoin.amount / 100000000).toFixed(2));
      } else {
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
      const interval = setInterval(fetchBalance, 10000);
      return () => clearInterval(interval);
    }
  }, [address]);

  const signAndSubmitMovementTransaction = async (data: InputGenerateTransactionPayloadData) => {
    if (connected && address) {
      try {
        const response = await signAndSubmitTransaction({
          data: data,
        });
        return response;
      } catch (error: unknown) {
        if (error instanceof Error && error.message.includes("rejected")) {
          throw new Error("Transaction rejected by user.");
        }
        throw error;
      }
    }

    throw new Error("No wallet connected. Please connect your Movement wallet (Nightly, Petra, etc.)");
  };

  return {
    isConnected,
    address,
    walletType,
    balance,
    disconnect,
    signTransaction,
    signAndSubmitMovementTransaction,
    network: Network.CUSTOM,
    rpcUrl: MOVEMENT_TESTNET_RPC,
    indexerUrl: MOVEMENT_TESTNET_INDEXER,
    explorerUrl: "https://explorer.movementnetwork.xyz/?network=bardock+testnet"
  };
}
