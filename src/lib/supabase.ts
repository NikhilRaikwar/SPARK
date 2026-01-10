import { createClient } from "@supabase/supabase-js";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface Profile {
  id: string;
  wallet_address: string;
  name: string | null;
  age: number | null;
  gender: string | null;
  location: string | null;
  photos: string[];
  bio: string | null;
  interests: string[];
  personality_scores: Record<string, number>;
  looking_for: string | null;
  relationship_goals: string | null;
  verified: boolean;
  onboarding_complete: boolean;
  created_at: string;
  updated_at: string;
}

export interface MatchIntent {
  id: string;
  from_user_id: string;
  to_user_id: string;
  amount: number;
  tx_hash: string | null;
  status: "pending" | "accepted" | "rejected";
  created_at: string;
}

export interface Match {
  id: string;
  user1_id: string;
  user2_id: string;
  compatibility_score: number;
  matched_at: string;
}

export interface Swipe {
  id: string;
  swiper_id: string;
  swiped_id: string;
  direction: "left" | "right" | "super";
  created_at: string;
}

export interface Notification {
  id: string;
  user_id: string;
  from_user_id: string | null;
  type: "like" | "match" | "intent" | "message";
  title: string;
  message: string | null;
  related_match_id: string | null;
  related_intent_id: string | null;
  read: boolean;
  created_at: string;
  updated_at: string;
}
