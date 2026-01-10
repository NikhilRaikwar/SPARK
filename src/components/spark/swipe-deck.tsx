"use client";

import { useState, useEffect } from "react";
import { SwipeCard } from "./swipe-card";
import { IntentPaymentModal } from "./intent-payment-modal";
import { useSpark } from "@/context/spark-context";
import { SparkProfile } from "@/types/spark";
import { Sparkles, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

export function SwipeDeck() {
  const { profiles, recordSwipe, fetchProfiles, profile } = useSpark();
  const [intentModalOpen, setIntentModalOpen] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<SparkProfile | null>(null);

  // Fetch profiles directly from Supabase whenever component mounts or profile changes
  useEffect(() => {
    if (profile?.onboarding_complete) {
      // Always fetch fresh from Supabase database
      fetchProfiles();
    }
  }, [profile?.id, profile?.onboarding_complete]);

  const handleSwipe = async (
    profile: SparkProfile,
    direction: "left" | "right" | "super"
  ) => {
    await recordSwipe(profile.id, direction);

    if (direction === "right" || direction === "super") {
      toast.success(`You liked ${profile.name}!`, {
        description: "If they like you back, it is a match!",
      });
    }
  };

  const handleSendIntent = (profile: SparkProfile) => {
    setSelectedProfile(profile);
    setIntentModalOpen(true);
  };

  const handleIntentSuccess = () => {
    toast.success("Intent sent successfully!", {
      description: `${selectedProfile?.name} will be notified of your interest.`,
    });
  };

  if (profiles.length === 0) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center text-center p-8">
        <div className="w-24 h-24 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 flex items-center justify-center mb-6">
          <Sparkles className="w-12 h-12 text-white" />
        </div>
        <h2 className="text-2xl font-bold mb-2">No more profiles</h2>
        <p className="text-muted-foreground mb-6 max-w-sm">
          You've seen everyone for now. Check back later or adjust your
          preferences.
        </p>
        <Button
          onClick={() => {
            fetchProfiles(true);
            toast.success("Refreshing from database...");
          }}
          className="bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh from Database
        </Button>
      </div>
    );
  }

  return (
    <>
      <div className="flex justify-between items-center mb-6 max-w-md mx-auto w-full px-2">
        <h2 className="text-xl font-bold bg-gradient-to-r from-white to-white/60 bg-clip-text text-transparent">
          Discover
        </h2>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            fetchProfiles(true);
            toast.success("Refreshing from Supabase...", {
              description: "Fetching latest profiles from database.",
            });
          }}
          className="text-muted-foreground hover:text-white hover:bg-white/10 transition-all rounded-full"
        >
          <RefreshCw className="w-4 h-4 mr-2" />
          Refresh from DB
        </Button>
      </div>

      <div className="flex-1 relative max-w-md mx-auto w-full aspect-[3/4]">
        {profiles.slice(0, 3).map((profile, index) => (
          <SwipeCard
            key={profile.id}
            profile={profile}
            isTop={index === 0}
            onSwipe={(direction) => handleSwipe(profile, direction)}
            onSendIntent={() => handleSendIntent(profile)}
          />
        ))}
      </div>

      <IntentPaymentModal
        isOpen={intentModalOpen}
        onClose={() => setIntentModalOpen(false)}
        targetProfile={selectedProfile}
        onSuccess={handleIntentSuccess}
      />
    </>
  );
}
