"use client";

import { ReactNode } from "react";
import { AptosWalletAdapterProvider } from "@aptos-labs/wallet-adapter-react";
import { AptosConfig, Network } from "@aptos-labs/ts-sdk";
import { PrivyProvider } from "@privy-io/react-auth";

interface WalletProviderProps {
  children: ReactNode;
}

export function WalletProvider({ children }: WalletProviderProps) {
  const aptosConfig = new AptosConfig({
    network: Network.TESTNET,
    fullnode: "https://full.testnet.movementinfra.xyz/v1",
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
        autoConnect={true}
        dappConfig={aptosConfig}
        onError={(error) => {
          console.error("Wallet error:", JSON.stringify(error, null, 2));
        }}
      >
        {children}
      </AptosWalletAdapterProvider>
    </PrivyProvider>
  );
}
