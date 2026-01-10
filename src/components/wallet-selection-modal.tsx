"use client";

import { useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { usePrivy } from "@privy-io/react-auth";
import { Button } from "@/components/ui/button";
import { Mail, Shield } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { getAptosWallets } from "@aptos-labs/wallet-standard";

interface WalletSelectionModalProps {
  children: React.ReactNode;
}

export function WalletSelectionModal({ children }: WalletSelectionModalProps) {
  const [open, setOpen] = useState(false);
  const { wallets, connect } = useWallet();
  const { login, authenticated } = usePrivy();

  // Filter out Aptos Connect wallets that don't support custom networks (Movement Testnet)
  // Also remove duplicates and sort with Nightly first
  const filteredWallets = wallets
    .filter((wallet) => {
      const name = wallet.name.toLowerCase();
      // Exclude Aptos Connect wallets (Google, Apple, Facebook) that don't support custom networks
      return !name.includes("connect") &&
        !name.includes("google") &&
        !name.includes("apple") &&
        !name.includes("facebook");
    })
    .filter((wallet, index, self) => {
      // Remove duplicates based on wallet name
      return index === self.findIndex((w) => w.name === wallet.name);
    })
    .sort((a, b) => {
      // Nightly always first
      if (a.name.toLowerCase().includes("nightly")) return -1;
      if (b.name.toLowerCase().includes("nightly")) return 1;
      return 0;
    });

  const handleWalletSelect = async (walletName: string) => {
    try {
      // Try to connect with Movement network info using wallet-standard features
      if (typeof window !== "undefined") {
        const allWallets = getAptosWallets();
        const selectedWallet = allWallets.aptosWallets.find(w => w.name === walletName);

        if (selectedWallet?.features?.['aptos:connect']) {
          // Use wallet-standard aptos:connect feature with Movement Testnet network info
          const networkInfo = {
            chainId: 250, // Movement Testnet
            name: "custom" as const,
            url: "https://testnet.movementnetwork.xyz/v1"
          };

          try {
            const result = await selectedWallet.features['aptos:connect'].connect(false, networkInfo as any);

            // If wallet-standard connection succeeded, now connect via wallet adapter
            if (result.status === "Approved") {
              await connect(walletName);
              setOpen(false);
              return;
            }
          } catch (connectError) {
            // Fallback to standard connection
          }
        }
      }

      // Fallback to standard wallet adapter connection
      await connect(walletName);
      setOpen(false);
    } catch (error) {
      // Silent error - wallet adapter will handle error display
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Connect Wallet</DialogTitle>
          <DialogDescription>
            Choose a wallet to connect to Movement Network
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          {/* Privy Login Option */}
          <Button
            variant="default"
            className="w-full justify-start h-14 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
            onClick={() => {
              login();
              setOpen(false);
            }}
          >
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center">
                <Mail className="w-4 h-4" />
              </div>
              <div className="flex flex-col items-start">
                <span className="font-semibold">Login with Privy</span>
                <span className="text-xs opacity-80">Email, Google, or Social</span>
              </div>
            </div>
          </Button>

          {/* Divider */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-border"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground">Or connect with</span>
            </div>
          </div>

          {/* Native Wallets */}
          {filteredWallets.length === 0 ? (
            <p className="text-center text-muted-foreground py-4 text-sm">
              No native wallets detected. Install Nightly or another supported wallet.
            </p>
          ) : (
            filteredWallets.map((wallet) => (
              <Button
                key={wallet.name}
                variant="outline"
                className="w-full justify-start h-12 hover:bg-accent"
                onClick={() => handleWalletSelect(wallet.name)}
              >
                <div className="flex items-center space-x-3">
                  {wallet.icon && (
                    <img
                      src={wallet.icon}
                      alt={wallet.name}
                      className="w-6 h-6"
                    />
                  )}
                  <span>{wallet.name}</span>
                </div>
              </Button>
            ))
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}