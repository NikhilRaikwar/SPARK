"use client";

import { useState } from "react";
import { SwipeDeck } from "./swipe-deck";
import { MatchesPanel } from "./matches-panel";
import { ProfileView } from "./profile-view";
import { Onboarding } from "./onboarding";
import { useSpark } from "@/context/spark-context";
import { usePrivyMovement } from "@/hooks/use-privy-movement";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Wallet, Coins, ExternalLink, Zap, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function SparkApp() {
  const { profile, loading } = useSpark();
  const { isConnected, address, disconnect, balance, walletType, explorerUrl } = usePrivyMovement();
  const [activeTab, setActiveTab] = useState("discover");

  const truncateAddress = (addr: string) => {
    return `${addr.slice(0, 6)}...${addr.slice(-4)}`;
  };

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
      <div className="bg-background/40 backdrop-blur-sm border-b border-white/5 py-2 overflow-x-auto no-scrollbar sticky top-0 z-40">
        <div className="container mx-auto px-4 flex items-center justify-between gap-4">
          <div className="flex justify-center gap-2 flex-1">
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

          {isConnected && address ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="flex items-center space-x-2 border-primary/20 hover:border-primary/50 bg-primary/5 h-9 text-xs">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                    <span className="font-mono font-bold">{balance || "0.00"} MOVE</span>
                  </div>
                  <div className="h-4 w-px bg-border mx-1" />
                  <span className="font-mono opacity-70">{truncateAddress(address)}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-64 p-2">
                <DropdownMenuLabel className="flex flex-col gap-1 p-3">
                  <span className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Connected via</span>
                  <div className="flex items-center gap-2">
                    <Wallet className="h-4 w-4 text-primary" />
                    <span className="text-sm font-bold">{walletType}</span>
                  </div>
                  <span className="text-xs font-mono text-muted-foreground mt-1 break-all">{address}</span>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="p-2">
                  <div className="bg-primary/5 rounded-lg p-3 flex justify-between items-center mb-2 border border-primary/10">
                    <div className="flex items-center gap-2 text-primary">
                      <Coins className="h-4 w-4" />
                      <span className="text-xs font-bold uppercase">Balance</span>
                    </div>
                    <span className="font-mono font-black text-lg">{balance || "0.00"} MOVE</span>
                  </div>
                </div>
                <DropdownMenuItem onClick={() => window.open(explorerUrl, '_blank')} className="py-2">
                  <ExternalLink className="mr-2 h-4 w-4" />
                  <span>View on Explorer</span>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => window.open('https://faucet.movementnetwork.xyz/', '_blank')} className="py-2 text-amber-500 focus:text-amber-500">
                  <Zap className="mr-2 h-4 w-4" />
                  <span>Get MOVE (Faucet)</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={disconnect} className="text-destructive focus:text-destructive py-2">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Disconnect Wallet</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button variant="default" size="sm" className="font-semibold shadow-lg shadow-primary/20 h-9 text-xs">
              Connect Wallet
            </Button>
          )}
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
