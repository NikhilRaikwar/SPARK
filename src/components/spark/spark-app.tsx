"use client";

import { useState } from "react";
import { Header } from "../header";
import { SwipeDeck } from "./swipe-deck";
import { MatchesPanel } from "./matches-panel";
import { ProfileView } from "./profile-view";
import { Onboarding } from "./onboarding";
import { useSpark } from "@/context/spark-context";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

export function SparkApp() {
  const { profile, loading } = useSpark();
  const [activeTab, setActiveTab] = useState("discover");

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-rose-950 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 animate-spin text-rose-500 mx-auto mb-4" />
          <p className="text-muted-foreground">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!profile?.onboarding_complete) {
    return <Onboarding />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-zinc-950 via-zinc-900 to-rose-950 flex flex-col">
      <Header />

      <div className="bg-background/40 backdrop-blur-sm border-b border-white/5 py-2 overflow-x-auto no-scrollbar">
        <div className="container mx-auto px-4 flex justify-center gap-2">
          {[
            { id: "discover", label: "🔥 Discover" },
            { id: "matches", label: "💕 Matches" },
            { id: "profile", label: "👤 Profile" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-1.5 rounded-full text-sm font-bold transition-all whitespace-nowrap ${activeTab === tab.id
                  ? "bg-rose-500 text-white shadow-lg shadow-rose-500/20"
                  : "text-muted-foreground hover:bg-white/5"
                }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <main className="flex-1 container mx-auto px-4 py-6">
        <AnimatePresence mode="wait">
          {activeTab === "discover" && (
            <motion.div
              key="discover"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="h-full flex flex-col"
            >
              <SwipeDeck />
            </motion.div>
          )}

          {activeTab === "matches" && (
            <motion.div
              key="matches"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="max-w-lg mx-auto"
            >
              <MatchesPanel />
            </motion.div>
          )}

          {activeTab === "profile" && (
            <motion.div
              key="profile"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <ProfileView />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-background/80 backdrop-blur-xl border-t border-white/10">
        <div className="flex justify-around py-3">
          {[
            { id: "discover", icon: "🔥" },
            { id: "matches", icon: "💕" },
            { id: "profile", icon: "👤" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`text-2xl p-2 rounded-full transition-all ${activeTab === tab.id
                  ? "bg-rose-500/20 scale-110"
                  : "opacity-50"
                }`}
            >
              {tab.icon}
            </button>
          ))}
        </div>
      </nav>
    </div>
  );
}
