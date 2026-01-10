"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  ReactNode,
} from "react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { usePrivy } from "@privy-io/react-auth";
import { supabase, Profile } from "@/lib/supabase";
import { SparkProfile } from "@/types/spark";

interface SparkContextType {
  profile: SparkProfile | null;
  profiles: SparkProfile[];
  matches: SparkProfile[];
  intents: { profile: SparkProfile; amount: number; created_at: string }[];
  loading: boolean;
  fetchProfile: () => Promise<void>;
  fetchProfiles: (ignoreSwipes?: boolean) => Promise<void>;
  fetchMatches: () => Promise<void>;
  fetchIntents: () => Promise<void>;
  updateProfile: (data: Partial<SparkProfile>) => Promise<void>;
  createProfile: (walletAddress: string) => Promise<void>;
  recordSwipe: (
    swipedId: string,
    direction: "left" | "right" | "super"
  ) => Promise<void>;
  sendIntent: (toUserId: string, amount: number, txHash: string) => Promise<void>;
  shuffleProfiles: () => void;
}

const SparkContext = createContext<SparkContextType | null>(null);

export function SparkProvider({ children }: { children: ReactNode }) {
  const { account, connected: nativeConnected } = useWallet();
  const { authenticated, user } = usePrivy();
  const [profile, setProfile] = useState<SparkProfile | null>(null);
  const [profiles, setProfiles] = useState<SparkProfile[]>([]);
  const [matches, setMatches] = useState<SparkProfile[]>([]);
  const [intents, setIntents] = useState<
    { profile: SparkProfile; amount: number; created_at: string }[]
  >([]);
  const [loading, setLoading] = useState(true);

  const padAddress = (addr: string | null) => {
    if (!addr) return null;
    if (addr.startsWith("0x")) {
      const cleanAddr = addr.slice(2);
      return `0x${cleanAddr.padStart(64, "0")}`;
    }
    return addr;
  };

  const connectedAddress = useMemo(() => {
    let rawAddress = null;
    if (authenticated && user?.wallet?.address) rawAddress = user.wallet.address;
    else if (nativeConnected && account?.address) rawAddress = account.address.toString();
    return padAddress(rawAddress);
  }, [authenticated, user, nativeConnected, account]);

  const fetchProfile = async () => {
    if (!connectedAddress) return;

    const { data, error } = await supabase
      .from("profiles")
      .select("*")
      .eq("wallet_address", connectedAddress)
      .single();

    if (data && !error) {
      setProfile(data as SparkProfile);
    } else {
      setProfile(null);
    }
    setLoading(false);
  };

  const createProfile = async (walletAddress: string) => {
    setLoading(true);
    const paddedAddress = padAddress(walletAddress);

    // First, try to fetch to check if it exists (safety check)
    const { data: existing } = await supabase
      .from("profiles")
      .select("*")
      .eq("wallet_address", paddedAddress)
      .single();

    if (existing) {
      setProfile(existing as SparkProfile);
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .insert({ wallet_address: paddedAddress })
      .select()
      .single();

    if (error) {
      console.error("Error creating profile:", error);
    }

    if (data && !error) {
      setProfile(data as SparkProfile);
    }
    setLoading(false);
  };

  const updateProfile = async (updates: Partial<SparkProfile>) => {
    if (!profile?.id) {
      console.error("Cannot update profile: No profile ID found");
      return;
    }

    const { data, error } = await supabase
      .from("profiles")
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq("id", profile.id)
      .select()
      .single();

    if (error) {
      console.error("Error updating profile:", error);
      throw error;
    }

    if (data && !error) {
      setProfile(data as SparkProfile);
    }
  };

  const shuffleProfiles = () => {
    setProfiles((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const fetchProfiles = async (ignoreSwipes: boolean = false) => {
    if (!profile?.id) return;

    let swipedIds = [profile.id];

    if (!ignoreSwipes) {
      const { data: swipedData } = await supabase
        .from("swipes")
        .select("swiped_id")
        .eq("swiper_id", profile.id);

      if (swipedData && swipedData.length > 0) {
        swipedIds = [...swipedIds, ...swipedData.map((s) => s.swiped_id)];
      }
    }

    let query = supabase
      .from("profiles")
      .select("*")
      .eq("onboarding_complete", true)
      .not("id", "in", `(${swipedIds.join(",")})`)
      .limit(100); // Increased limit for better variety

    if (profile.looking_for && profile.looking_for !== "everyone") {
      query = query.eq("gender", profile.looking_for);
    }

    const { data, error } = await query;

    if (data && !error) {
      // Shuffle the results immediately
      const shuffled = (data as SparkProfile[]).sort(() => Math.random() - 0.5);
      setProfiles(shuffled);
    }
  };

  const fetchMatches = async () => {
    if (!profile?.id) return;

    const { data: matchData } = await supabase
      .from("matches")
      .select("*")
      .or(`user1_id.eq.${profile.id},user2_id.eq.${profile.id}`);

    if (matchData) {
      const matchedUserIds = matchData.map((m) =>
        m.user1_id === profile.id ? m.user2_id : m.user1_id
      );

      if (matchedUserIds.length > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("*")
          .in("id", matchedUserIds);

        if (profilesData) {
          setMatches(profilesData as SparkProfile[]);
        }
      }
    }
  };

  const fetchIntents = async () => {
    if (!profile?.id) return;

    const { data: intentData } = await supabase
      .from("match_intents")
      .select("*")
      .eq("to_user_id", profile.id)
      .eq("status", "pending")
      .order("created_at", { ascending: false });

    if (intentData) {
      const fromUserIds = intentData.map((i) => i.from_user_id);

      if (fromUserIds.length > 0) {
        const { data: profilesData } = await supabase
          .from("profiles")
          .select("*")
          .in("id", fromUserIds);

        if (profilesData) {
          const intentsWithProfiles = intentData.map((intent) => ({
            profile: profilesData.find(
              (p) => p.id === intent.from_user_id
            ) as SparkProfile,
            amount: intent.amount,
            created_at: intent.created_at,
          }));
          setIntents(intentsWithProfiles.filter((i) => i.profile));
        }
      }
    }
  };

  const recordSwipe = async (
    swipedId: string,
    direction: "left" | "right" | "super"
  ) => {
    if (!profile?.id) return;

    await supabase.from("swipes").insert({
      swiper_id: profile.id,
      swiped_id: swipedId,
      direction,
    });

    if (direction === "right" || direction === "super") {
      const { data: mutualSwipe } = await supabase
        .from("swipes")
        .select("*")
        .eq("swiper_id", swipedId)
        .eq("swiped_id", profile.id)
        .in("direction", ["right", "super"])
        .single();

      if (mutualSwipe) {
        await supabase.from("matches").insert({
          user1_id: profile.id,
          user2_id: swipedId,
          compatibility_score: 85,
        });
      }
    }

    setProfiles((prev) => prev.filter((p) => p.id !== swipedId));
  };

  const sendIntent = async (toUserId: string, amount: number, txHash: string) => {
    if (!profile?.id) return;

    await supabase.from("match_intents").insert({
      from_user_id: profile.id,
      to_user_id: toUserId,
      amount,
      tx_hash: txHash,
      status: "pending",
    });
  };

  useEffect(() => {
    if (connectedAddress) {
      fetchProfile();
    } else {
      setProfile(null);
      setLoading(false);
    }
  }, [connectedAddress]);

  useEffect(() => {
    if (profile?.onboarding_complete) {
      fetchProfiles();
      fetchMatches();
      fetchIntents();
    }
  }, [profile?.onboarding_complete, profile?.id]);

  return (
    <SparkContext.Provider
      value={{
        profile,
        profiles,
        matches,
        intents,
        loading,
        fetchProfile,
        fetchProfiles,
        fetchMatches,
        fetchIntents,
        updateProfile,
        createProfile,
        recordSwipe,
        sendIntent,
        shuffleProfiles,
      }}
    >
      {children}
    </SparkContext.Provider>
  );
}

export function useSpark() {
  const context = useContext(SparkContext);
  if (!context) {
    throw new Error("useSpark must be used within a SparkProvider");
  }
  return context;
}
