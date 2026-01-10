"use client";

import { useEffect, useMemo, useState } from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { usePrivy } from "@privy-io/react-auth";
import { LandingPage } from "@/components/spark/landing-page";
import { SparkApp } from "@/components/spark/spark-app";
import { useSpark } from "@/context/spark-context";

export default function Home() {
  const { account, connected: nativeConnected } = useWallet();
  const { authenticated, user } = usePrivy();
  const { profile, createProfile, loading } = useSpark();
  const [walletChecked, setWalletChecked] = useState(false);

  // Check if wallet is connected
  const isConnected = useMemo(() => {
    return nativeConnected || authenticated;
  }, [nativeConnected, authenticated]);

  // Get user address if wallet is connected
  const userAddress = useMemo(() => {
    if (authenticated && user?.wallet?.address) {
      return user.wallet.address;
    }
    if (nativeConnected && account?.address) {
      return account.address.toString();
    }
    return null;
  }, [authenticated, user, nativeConnected, account]);

  // Check wallet connection status on mount (after wallet adapter initializes)
  useEffect(() => {
    // Small delay to ensure wallet adapter has fully initialized
    const timer = setTimeout(() => {
      setWalletChecked(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  // Create profile when wallet is connected and profile doesn't exist
  useEffect(() => {
    if (walletChecked && isConnected && userAddress && !profile && !loading) {
      createProfile(userAddress);
    }
  }, [walletChecked, isConnected, userAddress, profile, loading, createProfile]);

  // Always show landing page first while checking wallet status
  if (!walletChecked) {
    return <LandingPage />;
  }

  // Only show app if wallet is connected
  // SparkApp will handle showing onboarding if needed
  if (isConnected) {
    return <SparkApp />;
  }

  // Default: Show landing page (wallet not connected)
  return <LandingPage />;
}
