"use client";

import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { usePrivy } from "@privy-io/react-auth";
import { useEffect, useMemo } from "react";
import { LandingPage } from "@/components/spark/landing-page";
import { SparkApp } from "@/components/spark/spark-app";
import { useSpark } from "@/context/spark-context";

export default function Home() {
  const { account, connected: nativeConnected } = useWallet();
  const { authenticated, user } = usePrivy();
  const { profile, createProfile, loading } = useSpark();

  const isConnected = useMemo(() => {
    return nativeConnected || authenticated;
  }, [nativeConnected, authenticated]);

  const userAddress = useMemo(() => {
    if (authenticated && user?.wallet?.address) {
      return user.wallet.address;
    }
    if (nativeConnected && account?.address) {
      return account.address.toString();
    }
    return null;
  }, [authenticated, user, nativeConnected, account]);

  useEffect(() => {
    if (isConnected && userAddress && !profile && !loading) {
      createProfile(userAddress);
    }
  }, [isConnected, userAddress, profile, loading, createProfile]);

  if (!isConnected) {
    return <LandingPage />;
  }

  return <SparkApp />;
}
