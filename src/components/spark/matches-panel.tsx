"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Heart, MessageCircle, Coins, Check, X, Sparkles, Clock } from "lucide-react";
import { useSpark } from "@/context/spark-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { supabase } from "@/lib/supabase";
import { toast } from "sonner";
import { SparkProfile } from "@/types/spark";
import { ChatView } from "./chat-view";
import { NotificationsPanel } from "./notifications-panel";

export function MatchesPanel() {
  const { profile, matches, intents, fetchIntents, fetchMatches, notifications } = useSpark();
  const [selectedMatch, setSelectedMatch] = useState<SparkProfile | null>(null);
  const [activeView, setActiveView] = useState<"matches" | "notifications">("matches");

  const handleAcceptIntent = async (intentProfile: { profile: SparkProfile; amount: number }) => {
    if (!profile?.id) return;

    // Update intent status
    const { data: intentData } = await supabase
      .from("match_intents")
      .update({ status: "accepted" })
      .eq("from_user_id", intentProfile.profile.id)
      .eq("to_user_id", profile.id)
      .select()
      .single();

    // Create match
    const { data: matchData } = await supabase
      .from("matches")
      .insert({
        user1_id: intentProfile.profile.id,
        user2_id: profile.id,
        compatibility_score: 90,
      })
      .select()
      .single();

    if (matchData && intentData) {
      // Create match notifications for both users
      await supabase.from("notifications").insert([
        {
          user_id: intentProfile.profile.id,
          from_user_id: profile.id,
          type: "match",
          title: `It's a match with ${profile.name}!`,
          message: `You both liked each other! Start a conversation.`,
          related_match_id: matchData.id,
          read: false,
        },
        {
          user_id: profile.id,
          from_user_id: intentProfile.profile.id,
          type: "match",
          title: `It's a match with ${intentProfile.profile.name}!`,
          message: `You both liked each other! Start a conversation.`,
          related_match_id: matchData.id,
          read: false,
        },
      ]);
    }

    toast.success(`You accepted ${intentProfile.profile.name}'s intent!`, {
      description: "You can now chat with them.",
    });
    fetchIntents();
    fetchMatches();
  };

  const handleRejectIntent = async (intentProfile: { profile: SparkProfile; amount: number }) => {
    await supabase
      .from("match_intents")
      .update({ status: "rejected" })
      .eq("from_user_id", intentProfile.profile.id);

    toast.info(`Declined ${intentProfile.profile.name}'s intent`);
    fetchIntents();
  };

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  if (selectedMatch) {
    return <ChatView match={selectedMatch} onBack={() => setSelectedMatch(null)} />;
  }

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6">
      {/* View Toggle */}
      <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10">
        <button
          onClick={() => setActiveView("matches")}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all ${
            activeView === "matches"
              ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
              : "text-muted-foreground hover:bg-white/5"
          }`}
        >
          Matches
        </button>
        <button
          onClick={() => setActiveView("notifications")}
          className={`flex-1 px-4 py-2 rounded-lg text-sm font-bold transition-all relative ${
            activeView === "notifications"
              ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
              : "text-muted-foreground hover:bg-white/5"
          }`}
        >
          Notifications
          {unreadNotificationsCount > 0 && (
            <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-rose-500 text-white text-xs">
              {unreadNotificationsCount}
            </Badge>
          )}
        </button>
      </div>

      {activeView === "notifications" ? (
        <NotificationsPanel />
      ) : (
        <div className="space-y-8">
      {intents.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-4"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center">
              <Coins className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-lg">Intent Signals</h3>
              <p className="text-sm text-muted-foreground">
                People who paid to connect with you
              </p>
            </div>
            <Badge className="ml-auto bg-amber-500 text-black font-bold">
              {intents.length} new
            </Badge>
          </div>

          <div className="space-y-3">
            {intents.map((intent, index) => (
              <motion.div
                key={intent.profile.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border border-amber-500/20"
              >
                <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-amber-500 via-orange-500 to-rose-500" />
                <div className="p-4">
                  <div className="flex items-center gap-4">
                    <div className="relative">
                      <Avatar className="w-16 h-16 border-2 border-amber-500">
                        <AvatarImage src={intent.profile.photos?.[0]} />
                        <AvatarFallback>{intent.profile.name?.[0]}</AvatarFallback>
                      </Avatar>
                      <div className="absolute -bottom-1 -right-1 bg-amber-500 rounded-full p-1">
                        <Coins className="w-3 h-3 text-black" />
                      </div>
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-lg">{intent.profile.name}</span>
                        <span className="text-muted-foreground">{intent.profile.age}</span>
                        {intent.profile.verified && (
                          <div className="bg-sky-500 rounded-full p-0.5">
                            <Sparkles className="w-3 h-3 text-white" />
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-1 text-amber-400 font-semibold">
                          <Coins className="w-4 h-4" />
                          <span>${intent.amount.toFixed(2)} MOVE</span>
                        </div>
                        <span className="text-muted-foreground text-sm flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          {formatTimeAgo(intent.created_at)}
                        </span>
                      </div>
                      {intent.profile.bio && (
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                          {intent.profile.bio}
                        </p>
                      )}
                    </div>

                    <div className="flex gap-2">
                      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                        <Button
                          size="icon"
                          variant="outline"
                          className="w-12 h-12 rounded-full border-rose-500 text-rose-500 hover:bg-rose-500/10"
                          onClick={() => handleRejectIntent(intent)}
                        >
                          <X className="w-5 h-5" />
                        </Button>
                      </motion.div>
                      <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                        <Button
                          size="icon"
                          className="w-12 h-12 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600"
                          onClick={() => handleAcceptIntent(intent)}
                        >
                          <Check className="w-5 h-5" />
                        </Button>
                      </motion.div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 flex items-center justify-center">
            <Heart className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Your Matches</h3>
            <p className="text-sm text-muted-foreground">
              {matches.length > 0
                ? `${matches.length} people are waiting to chat`
                : "Start swiping to find matches"}
            </p>
          </div>
        </div>

        {matches.length === 0 ? (
          <div className="text-center py-12 px-6 rounded-2xl bg-white/5 border border-white/10">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-rose-500/20 to-pink-500/20 flex items-center justify-center">
              <Heart className="w-10 h-10 text-rose-500/50" />
            </div>
            <h4 className="font-bold text-lg mb-2">No matches yet</h4>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
              Keep swiping and sending intent signals to find your perfect match!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {matches.map((match, index) => (
              <motion.div
                key={match.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedMatch(match)}
                className="relative rounded-2xl overflow-hidden aspect-[3/4] cursor-pointer group"
              >
                <img
                  src={
                    match.photos?.[0] ||
                    "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400"
                  }
                  alt={match.name}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-transparent" />

                <div className="absolute top-3 right-3">
                  <div className="w-3 h-3 rounded-full bg-emerald-500 animate-pulse shadow-lg shadow-emerald-500/50" />
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-1">
                        <span className="font-bold text-white text-lg">
                          {match.name}
                        </span>
                        <span className="text-white/70">{match.age}</span>
                      </div>
                      {match.location && (
                        <p className="text-white/60 text-xs">{match.location}</p>
                      )}
                    </div>
                    <Button
                      size="icon"
                      className="w-10 h-10 rounded-full bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600 shadow-lg"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedMatch(match);
                      }}
                    >
                      <MessageCircle className="w-5 h-5" />
                    </Button>
                  </div>
                </div>

                <div className="absolute inset-0 bg-rose-500/0 group-hover:bg-rose-500/10 transition-colors" />
              </motion.div>
            ))}
          </div>
        )}
      </motion.div>
      </div>
      )}
    </div>
  );
}
