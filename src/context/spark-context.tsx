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
import { supabase, Profile, Notification } from "@/lib/supabase";
import { SparkProfile } from "@/types/spark";

interface SparkContextType {
  profile: SparkProfile | null;
  profiles: SparkProfile[];
  matches: SparkProfile[];
  intents: { profile: SparkProfile; amount: number; created_at: string }[];
  notifications: Notification[];
  loading: boolean;
  fetchProfile: () => Promise<void>;
  fetchProfiles: (ignoreSwipes?: boolean) => Promise<void>;
  fetchMatches: () => Promise<void>;
  fetchIntents: () => Promise<void>;
  fetchNotifications: () => Promise<void>;
  updateProfile: (data: Partial<SparkProfile>) => Promise<void>;
  createProfile: (walletAddress: string) => Promise<void>;
  recordSwipe: (
    swipedId: string,
    direction: "left" | "right" | "super"
  ) => Promise<void>;
  sendIntent: (toUserId: string, amount: number, txHash: string) => Promise<void>;
  createNotification: (
    userId: string,
    type: "like" | "match" | "intent" | "message",
    title: string,
    message?: string,
    fromUserId?: string,
    relatedMatchId?: string,
    relatedIntentId?: string
  ) => Promise<void>;
  markNotificationRead: (notificationId: string) => Promise<void>;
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
  const [notifications, setNotifications] = useState<Notification[]>([]);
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

    // Create profile with wallet address stored from Movement network
    const { data, error } = await supabase
      .from("profiles")
      .insert({ 
        wallet_address: paddedAddress,
        verified: false,
        onboarding_complete: false
      })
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

    // Update profile directly in Supabase - this makes it immediately available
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
      // After updating profile, refresh the profiles list to include new profile
      // This ensures the profile is immediately visible to everyone
      if (updates.onboarding_complete) {
        // Small delay to ensure database is updated
        setTimeout(() => {
          fetchProfiles(true); // Fetch all profiles including this one
        }, 500);
      }
    }
  };

  const shuffleProfiles = () => {
    setProfiles((prev) => [...prev].sort(() => Math.random() - 0.5));
  };

  const fetchProfiles = async (ignoreSwipes: boolean = false) => {
    if (!profile?.id) return;

    // Always fetch directly from Supabase database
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

    // Build query to fetch all profiles directly from Supabase
    let query = supabase
      .from("profiles")
      .select("*")
      .eq("onboarding_complete", true) // Only show completed profiles
      .neq("id", profile.id); // Exclude self

    // Only filter by swiped if not ignoring swipes
    if (!ignoreSwipes && swipedIds.length > 1) {
      query = query.not("id", "in", `(${swipedIds.join(",")})`);
    }

    // Apply gender filter if specified
    if (profile.looking_for && profile.looking_for !== "everyone") {
      query = query.eq("gender", profile.looking_for);
    }

    // Always fetch fresh from database - no caching
    const { data, error } = await query.order("created_at", { ascending: false });

    if (data && !error) {
      // Shuffle the results for variety
      const shuffled = (data as SparkProfile[]).sort(() => Math.random() - 0.5);
      setProfiles(shuffled);
    } else if (error) {
      console.error("Error fetching profiles from Supabase:", error);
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

    // Record the swipe
    await supabase.from("swipes").insert({
      swiper_id: profile.id,
      swiped_id: swipedId,
      direction,
    });

    // If user liked (right or super), create notification for the liked user
    if (direction === "right" || direction === "super") {
      // Create notification for the liked user
      await createNotification(
        swipedId,
        "like",
        `${profile.name} liked you!`,
        direction === "super" 
          ? `${profile.name} super liked you! Check out their profile.`
          : `${profile.name} liked you. Swipe right to match!`,
        profile.id
      );

      // Check for mutual swipe (match)
      const { data: mutualSwipe } = await supabase
        .from("swipes")
        .select("*")
        .eq("swiper_id", swipedId)
        .eq("swiped_id", profile.id)
        .in("direction", ["right", "super"])
        .single();

      if (mutualSwipe) {
        // Create match
        const { data: matchData } = await supabase
          .from("matches")
          .insert({
            user1_id: profile.id,
            user2_id: swipedId,
            compatibility_score: 85,
          })
          .select()
          .single();

        if (matchData) {
          // Create match notifications for both users
          await createNotification(
            swipedId,
            "match",
            `It's a match with ${profile.name}!`,
            `You both liked each other! Start a conversation.`,
            profile.id,
            matchData.id
          );

          await createNotification(
            profile.id,
            "match",
            `It's a match with ${mutualSwipe.swiper_id}!`,
            `You both liked each other! Start a conversation.`,
            swipedId,
            matchData.id
          );

          // Refresh matches
          fetchMatches();
        }
      }
    }

    setProfiles((prev) => prev.filter((p) => p.id !== swipedId));
  };

  const sendIntent = async (toUserId: string, amount: number, txHash: string) => {
    if (!profile?.id) return;

    const { data: intentData } = await supabase
      .from("match_intents")
      .insert({
        from_user_id: profile.id,
        to_user_id: toUserId,
        amount,
        tx_hash: txHash,
        status: "pending",
      })
      .select()
      .single();

    if (intentData) {
      // Create notification for the target user
      await createNotification(
        toUserId,
        "intent",
        `${profile.name} sent you an intent signal!`,
        `${profile.name} paid $${amount.toFixed(2)} to show interest. They're serious about connecting!`,
        profile.id,
        undefined,
        intentData.id
      );
    }
  };

  const createNotification = async (
    userId: string,
    type: "like" | "match" | "intent" | "message",
    title: string,
    message?: string,
    fromUserId?: string,
    relatedMatchId?: string,
    relatedIntentId?: string
  ) => {
    await supabase.from("notifications").insert({
      user_id: userId,
      from_user_id: fromUserId || null,
      type,
      title,
      message: message || null,
      related_match_id: relatedMatchId || null,
      related_intent_id: relatedIntentId || null,
      read: false,
    });
  };

  const fetchNotifications = async () => {
    if (!profile?.id) return;

    const { data, error } = await supabase
      .from("notifications")
      .select("*")
      .eq("user_id", profile.id)
      .order("created_at", { ascending: false })
      .limit(50);

    if (data && !error) {
      setNotifications(data);
    }
  };

  const markNotificationRead = async (notificationId: string) => {
    await supabase
      .from("notifications")
      .update({ read: true })
      .eq("id", notificationId);

    setNotifications((prev) =>
      prev.map((n) => (n.id === notificationId ? { ...n, read: true } : n))
    );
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
      // Always fetch profiles directly from Supabase when profile is ready
      fetchProfiles();
      fetchMatches();
      fetchIntents();
      fetchNotifications();
      
      // Set up polling to refresh profiles from database every 15 seconds
      // This ensures new profiles are immediately visible
      const profileInterval = setInterval(() => {
        fetchProfiles();
      }, 15000);
      
      // Set up polling for notifications every 10 seconds
      const notificationInterval = setInterval(() => {
        fetchNotifications();
      }, 10000);

      return () => {
        clearInterval(profileInterval);
        clearInterval(notificationInterval);
      };
    }
  }, [profile?.onboarding_complete, profile?.id]);

  return (
    <SparkContext.Provider
      value={{
        profile,
        profiles,
        matches,
        intents,
        notifications,
        loading,
        fetchProfile,
        fetchProfiles,
        fetchMatches,
        fetchIntents,
        fetchNotifications,
        updateProfile,
        createProfile,
        recordSwipe,
        sendIntent,
        createNotification,
        markNotificationRead,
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
