"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Sparkles, Coins } from "lucide-react";
import { Aptos, AptosConfig, Network } from "@aptos-labs/ts-sdk";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { SparkProfile, INTENT_PRICES, MOVE_TO_USD_RATE } from "@/types/spark";
import { useSpark } from "@/context/spark-context";
import { usePrivyMovement } from "@/hooks/use-privy-movement";
import { supabase } from "@/lib/supabase";

interface IntentPaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  targetProfile: SparkProfile | null;
  onSuccess: () => void;
}

export function IntentPaymentModal({
  isOpen,
  onClose,
  targetProfile,
  onSuccess,
}: IntentPaymentModalProps) {
  const { address, signMovementTransaction, rpcUrl, indexerUrl } = usePrivyMovement();
  const { sendIntent } = useSpark();
  const [selectedTier, setSelectedTier] = useState<keyof typeof INTENT_PRICES>("standard");
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Configure Aptos client for Movement Testnet (Chain ID: 250)
  // Uses MOVE tokens from Movement Testnet
  const aptosConfig = new AptosConfig({
    network: Network.CUSTOM,
    fullnode: rpcUrl, // Movement Testnet RPC: https://testnet.movementnetwork.xyz/v1
    indexer: indexerUrl, // Movement Testnet Indexer: https://hasura.testnet.movementnetwork.xyz/v1/graphql
  });
  const aptos = new Aptos(aptosConfig);

  const tiers = [
    {
      key: "basic" as const,
      name: "Basic",
      price: INTENT_PRICES.basic,
      move: INTENT_PRICES.basic / MOVE_TO_USD_RATE,
      description: "Show you're interested",
    },
    {
      key: "standard" as const,
      name: "Standard",
      price: INTENT_PRICES.standard,
      move: INTENT_PRICES.standard / MOVE_TO_USD_RATE,
      description: "Stand out from the crowd",
      popular: true,
    },
    {
      key: "premium" as const,
      name: "Premium",
      price: INTENT_PRICES.premium,
      move: INTENT_PRICES.premium / MOVE_TO_USD_RATE,
      description: "Maximum visibility + AI opener",
    },
  ];

  const handlePayment = async () => {
    if (!address || !targetProfile) return;

    setIsProcessing(true);
    setError(null);

    try {
      const moveAmount = tiers.find((t) => t.key === selectedTier)!.move;
      const totalOctas = Math.floor(moveAmount * 100000000);
      const userPart = Math.floor(totalOctas * 0.5);
      const platformPart = totalOctas - userPart;

      const padAddress = (addr: string) => {
        if (!addr) return "";
        if (addr.startsWith("0x")) {
          const cleanAddr = addr.slice(2);
          return `0x${cleanAddr.padStart(64, "0")}`;
        }
        return addr;
      };

      const platformAddress = padAddress(process.env.NEXT_PUBLIC_MOVEMENT_PAY_TO || "");
      const targetAddress = padAddress(targetProfile.wallet_address);

      // x402 Payment Flow - Using MOVE tokens from Movement Testnet
      // 50% goes to the target user, 50% to platform
      // Both transactions use Movement Testnet MOVE tokens

      // 1. Transfer MOVE tokens to Target User (50% of payment)
      const userTx = await aptos.transaction.build.simple({
        sender: address,
        data: {
          function: "0x1::aptos_account::transfer", // Standard Aptos transfer function
          functionArguments: [targetAddress, userPart], // Amount in octas (1 MOVE = 10^8 octas)
        },
      });

      const signedUserTx = await signMovementTransaction(userTx);
      const userTxResult = await aptos.transaction.submit.simple({
        transaction: userTx,
        senderAuthenticator: signedUserTx.authenticator,
      });

      // 2. Transfer MOVE tokens to Platform (50% of payment)
      const platformTx = await aptos.transaction.build.simple({
        sender: address,
        data: {
          function: "0x1::aptos_account::transfer", // Standard Aptos transfer function
          functionArguments: [platformAddress, platformPart], // Amount in octas
        },
      });

      const signedPlatformTx = await signMovementTransaction(platformTx);
      const platformRes = await aptos.transaction.submit.simple({
        transaction: platformTx,
        senderAuthenticator: signedPlatformTx.authenticator,
      });

      // Wait for both transactions to be confirmed on Movement Testnet
      await aptos.waitForTransaction({ transactionHash: platformRes.hash });
      await aptos.waitForTransaction({ transactionHash: userTxResult.hash });
      
      // Store x402 payment details with both transaction hashes
      // Format: userTxHash,platformTxHash
      // Both transactions are on Movement Testnet using MOVE tokens
      await sendIntent(
        targetProfile.id,
        tiers.find((t) => t.key === selectedTier)!.price,
        `${userTxResult.hash},${platformRes.hash}` // Store both transaction hashes for tracking
      );

      onSuccess();
      onClose();
    } catch (err: unknown) {
      let errorMessage = "Payment failed. Please try again.";
      if (err instanceof Error) {
        if (err.message.includes("account_not_found")) {
          errorMessage = "Account not found on-chain. Please use the Faucet link in the header to fund your wallet with MOVE tokens first!";
        } else {
          errorMessage = err.message;
        }
      }
      setError(errorMessage);
    } finally {
      setIsProcessing(false);
    }
  };

  if (!targetProfile) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-zinc-900 border-white/10">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-amber-400" />
            Send Intent to {targetProfile.name}
          </DialogTitle>
          <DialogDescription>
            Pay with MOVE tokens to show genuine interest and stand out
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4 mt-4">
          {tiers.map((tier) => (
            <motion.div
              key={tier.key}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => setSelectedTier(tier.key)}
              className={`relative p-4 rounded-xl border-2 cursor-pointer transition-all ${selectedTier === tier.key
                ? "border-amber-500 bg-amber-500/10"
                : "border-white/10 hover:border-white/30"
                }`}
            >
              {tier.popular && (
                <span className="absolute -top-2 right-4 px-2 py-0.5 bg-amber-500 text-xs font-bold rounded-full text-black">
                  POPULAR
                </span>
              )}
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="font-bold text-lg">{tier.name}</h3>
                  <p className="text-sm text-muted-foreground">
                    {tier.description}
                  </p>
                </div>
                <div className="text-right">
                  <div className="text-2xl font-bold text-amber-400">
                    {tier.move.toFixed(2)} MOVE
                  </div>
                  <div className="text-sm text-muted-foreground">
                    ~${tier.price.toFixed(2)}
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm">
            {error}
          </div>
        )}

        <div className="flex gap-3 mt-4">
          <Button
            variant="outline"
            onClick={onClose}
            className="flex-1"
            disabled={isProcessing}
          >
            Cancel
          </Button>
          <Button
            onClick={handlePayment}
            disabled={isProcessing}
            className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 font-bold"
          >
            {isProcessing ? (
              "Processing..."
            ) : (
              <>
                <Coins className="w-4 h-4 mr-2" />
                Send Intent
              </>
            )}
          </Button>
        </div>

        <p className="text-xs text-center text-muted-foreground mt-2">
          50% goes to {targetProfile.name}, 50% to platform
        </p>
      </DialogContent>
    </Dialog>
  );
}
