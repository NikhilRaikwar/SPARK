"use client";

import { ReactNode } from "react";
import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { AptosConfig, Network } from "@aptos-labs/ts-sdk";

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  // Movement Testnet Configuration (Chain ID: 250)
  const MOVEMENT_TESTNET_RPC = "https://testnet.movementnetwork.xyz/v1";

  const aptosConfig = new AptosConfig({
    network: Network.TESTNET, // Use TESTNET for wallet adapter compatibility
    fullnode: MOVEMENT_TESTNET_RPC,
  });

  return (
    <AptosWalletAdapterProvider
      autoConnect={false}
      dappConfig={aptosConfig}
      onError={(error) => {
        const errorMessage = error?.message || error?.toString() || "";
        if (errorMessage.includes("Network not supported")) {
          return;
        }
        console.error("Wallet error:", JSON.stringify(error, null, 2));
      }}
    >
      {children}
    </AptosWalletAdapterProvider>
  );
}
