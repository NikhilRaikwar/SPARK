"use client";

import { ReactNode } from "react";
import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { AptosConfig, Network } from "@aptos-labs/ts-sdk";
import { PrivyProvider } from "@privy-io/react-auth";

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  // Movement Testnet Configuration (Chain ID: 250)
  // Use TESTNET network for wallet adapter compatibility (Aptos Connect wallets require standard networks)
  // The actual RPC will be overridden in transaction code to use Movement Testnet
  const MOVEMENT_TESTNET_RPC = "https://testnet.movementnetwork.xyz/v1";
  
  // Use TESTNET for wallet adapter (to avoid "Network not supported" errors)
  // This allows wallets to connect, but we'll use Movement RPC in actual transactions
  const aptosConfig = new AptosConfig({
    network: Network.TESTNET, // Use TESTNET for wallet compatibility
    fullnode: MOVEMENT_TESTNET_RPC, // Override with Movement RPC
  });

  const privyAppId = process.env.NEXT_PUBLIC_PRIVY_APP_ID || "";

  return (
    <PrivyProvider
      appId={privyAppId}
      config={{
        appearance: {
          theme: "dark",
          accentColor: "#676FFF",
        },
        embeddedWallets: {
          ethereum: {
            createOnLogin: "users-without-wallets",
          },
        },
      }}
    >
      <AptosWalletAdapterProvider
        autoConnect={false}
        dappConfig={aptosConfig}
        onError={(error) => {
          // Suppress "Network not supported" errors from Aptos Connect wallets gracefully
          // These wallets don't support custom networks like Movement Testnet
          const errorMessage = error?.message || error?.toString() || "";
          if (errorMessage.includes("Network not supported")) {
            // Silently ignore - these wallets will be filtered out in wallet selection
            return;
          }
          // Only log non-network-related errors
          console.error("Wallet error:", JSON.stringify(error, null, 2));
        }}
      >
        {children}
      </AptosWalletAdapterProvider>
    </PrivyProvider>
  );
}
