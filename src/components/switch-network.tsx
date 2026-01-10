"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { toast } from "sonner";

export function SwitchNetwork() {
  const { network, wallet } = useWallet();
  
  // Movement Network Chain IDs
  // Mainnet: Chain ID 126
  // Testnet: Chain ID 250 (This app uses Testnet)
  const isMovementMainnet = network?.chainId === 126;
  const isMovementTestnet = network?.chainId === 250;
  const isMovementNetwork = isMovementMainnet || isMovementTestnet;
  const isNightly = wallet?.name?.toLowerCase().includes("nightly");

  
  
  const handleSwitchNetwork = async (targetNetwork: "mainnet" | "testnet") => {
    const networkName = targetNetwork === "mainnet" ? "Movement Mainnet" : "Movement Testnet";
    const loadingToast = toast.loading(`Switching to ${networkName}...`);

    try {
      // Movement Network chain IDs
      const chainId = targetNetwork === "mainnet" ? 126 : 250;
      
      // Check if we're using Nightly wallet
      if (isNightly && typeof window !== "undefined") {
        // Use Nightly's direct API
        if ((window as any).nightly?.aptos?.changeNetwork) {
          await (window as any).nightly.aptos.changeNetwork({
            chainId,
            name: "custom"
          });
          
          // Give some time for the network state to update
          setTimeout(() => {
            toast.success(`Switched to ${networkName}`, {
              id: loadingToast,
            });
          }, 1000);
          return;
        }
      }
      
      // No fallback - only Nightly supports Movement network switching
      toast.error("Network switching not supported. Please use Nightly wallet for network switching.", {
        id: loadingToast,
      });
    } catch (err: any) {
      const errorMessage = err.message || `Failed to switch to ${networkName}`;
      toast.error(errorMessage, {
        id: loadingToast,
      });
    }
  };

  // This app is configured for Movement Testnet only - don't show mainnet switch option
  if (isMovementTestnet) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Network Status</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="text-sm">
            <p className="text-muted-foreground">Current Network:</p>
            <p className="font-medium text-green-500">
              ✓ Movement Testnet (Chain ID: 250)
            </p>
            <p className="text-xs text-muted-foreground mt-2">
              You're connected to Movement Testnet. This app uses MOVE tokens from Movement Testnet.
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Switch Network</CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="text-sm">
          <p className="text-muted-foreground">Current Network:</p>
          <p className="font-medium">
            {isMovementMainnet && "Movement Mainnet (Chain ID: 126)"}
            {!isMovementNetwork && `${network?.name || "Unknown"} (Chain ID: ${network?.chainId})`}
          </p>
          <p className="text-xs text-orange-500 mt-1">
            This app requires Movement Testnet (Chain ID: 250). Please switch your wallet to Movement Testnet.
          </p>
        </div>
        
        {isNightly ? (
          <Button
            variant="outline"
            onClick={() => handleSwitchNetwork("testnet")}
            className="w-full"
          >
            Switch to Movement Testnet
          </Button>
        ) : (
          <div className="text-center space-y-2 py-4">
            <p className="text-sm text-muted-foreground">
              Please manually switch to Movement Testnet in your wallet:
            </p>
            <div className="text-xs space-y-1">
              <p><strong>Movement Testnet:</strong> Chain ID 250</p>
              <p className="text-muted-foreground">
                RPC: https://testnet.movementnetwork.xyz/v1
              </p>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}