"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  Flame,
  Heart,
  User,
  Sparkles,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useWallet } from "@aptos-labs/wallet-adapter-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { useSpark } from "@/context/spark-context";
import { ThemeToggle } from "@/components/theme-toggle";

interface SparkHeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export function SparkHeader({ activeTab, onTabChange }: SparkHeaderProps) {
  const { disconnect } = useWallet();
  const { profile, intents } = useSpark();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const tabs = [
    { id: "discover", icon: Flame, label: "Discover" },
    { id: "matches", icon: Heart, label: "Matches" },
    { id: "profile", icon: User, label: "Profile" },
  ];

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-background/80 border-b border-white/10">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-black bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent hidden sm:block">
              SPARK
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;

              return (
                <Button
                  key={tab.id}
                  variant="ghost"
                  onClick={() => onTabChange(tab.id)}
                  className={`relative px-6 ${
                    isActive ? "text-rose-500" : "text-muted-foreground"
                  }`}
                >
                  <Icon className="w-5 h-5 mr-2" />
                  {tab.label}
                  {tab.id === "matches" && intents.length > 0 && (
                    <Badge className="absolute -top-1 -right-1 w-5 h-5 p-0 flex items-center justify-center bg-amber-500 text-black text-xs">
                      {intents.length}
                    </Badge>
                  )}
                  {isActive && (
                    <motion.div
                      layoutId="activeTab"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-500 to-orange-500"
                    />
                  )}
                </Button>
              );
            })}
          </nav>

          <div className="flex items-center gap-3">
            <ThemeToggle />

            <Avatar className="w-9 h-9 border-2 border-rose-500">
              <AvatarImage src={profile?.photos?.[0]} />
              <AvatarFallback>{profile?.name?.[0] || "?"}</AvatarFallback>
            </Avatar>

            <Button
              variant="ghost"
              size="icon"
              className="text-muted-foreground"
              onClick={() => disconnect()}
            >
              <LogOut className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? (
                <X className="w-5 h-5" />
              ) : (
                <Menu className="w-5 h-5" />
              )}
            </Button>
          </div>
        </div>

        {mobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden py-4 border-t border-white/10"
          >
            <nav className="flex flex-col gap-2">
              {tabs.map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;

                return (
                  <Button
                    key={tab.id}
                    variant={isActive ? "secondary" : "ghost"}
                    onClick={() => {
                      onTabChange(tab.id);
                      setMobileMenuOpen(false);
                    }}
                    className="justify-start"
                  >
                    <Icon className="w-5 h-5 mr-2" />
                    {tab.label}
                    {tab.id === "matches" && intents.length > 0 && (
                      <Badge className="ml-auto bg-amber-500 text-black">
                        {intents.length}
                      </Badge>
                    )}
                  </Button>
                );
              })}
            </nav>
          </motion.div>
        )}
      </div>
    </header>
  );
}
