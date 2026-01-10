"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import {
  MapPin,
  Edit3,
  Camera,
  Sparkles,
  Wand2,
  Check,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useSpark } from "@/context/spark-context";
import { INTEREST_OPTIONS } from "@/types/spark";

export function ProfileView() {
  const { profile, updateProfile } = useSpark();
  const [isEditing, setIsEditing] = useState(false);
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [editData, setEditData] = useState({
    name: profile?.name || "",
    bio: profile?.bio || "",
    location: profile?.location || "",
    interests: profile?.interests || [],
  });

  const handleSave = async () => {
    await updateProfile(editData);
    setIsEditing(false);
  };

  const handleEnhanceBio = async () => {
    setIsEnhancing(true);
    
    try {
      const response = await fetch("/api/ai/enhance-bio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          currentBio: editData.bio,
          interests: editData.interests,
          name: editData.name,
        }),
      });

      if (response.ok) {
        const { enhancedBio } = await response.json();
        setEditData({ ...editData, bio: enhancedBio });
      }
    } catch (error) {
      console.error("Failed to enhance bio:", error);
    } finally {
      setIsEnhancing(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setEditData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  if (!profile) return null;

  const photos =
    profile.photos?.length > 0
      ? profile.photos
      : [
          "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&h=1200&fit=crop",
        ];

  return (
    <div className="max-w-lg mx-auto space-y-6">
      <div className="relative rounded-2xl overflow-hidden aspect-[3/4]">
        <img
          src={photos[0]}
          alt={profile.name}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />

        <Button
          size="icon"
          className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm hover:bg-black/70"
        >
          <Camera className="w-5 h-5" />
        </Button>

        <div className="absolute bottom-0 left-0 right-0 p-6">
          <div className="flex items-end gap-3">
            <h1 className="text-4xl font-bold text-white">
              {profile.name || "Your Name"}
            </h1>
            <span className="text-3xl text-white/80">{profile.age}</span>
            {profile.verified && (
              <div className="bg-sky-500 rounded-full p-1.5">
                <Sparkles className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
          {profile.location && (
            <div className="flex items-center gap-2 text-white/70 mt-2">
              <MapPin className="w-4 h-4" />
              <span>{profile.location}</span>
            </div>
          )}
        </div>
      </div>

      <div className="flex gap-2">
        {photos.slice(1).map((photo, index) => (
          <div
            key={index}
            className="flex-1 aspect-square rounded-xl overflow-hidden"
          >
            <img
              src={photo}
              alt={`Photo ${index + 2}`}
              className="w-full h-full object-cover"
            />
          </div>
        ))}
        {photos.length < 6 && (
          <button className="flex-1 aspect-square rounded-xl border-2 border-dashed border-white/20 flex items-center justify-center hover:border-rose-500/50 transition-colors">
            <Camera className="w-8 h-8 text-white/30" />
          </button>
        )}
      </div>

      <div className="space-y-4 p-4 rounded-2xl bg-white/5 border border-white/10">
        <div className="flex items-center justify-between">
          <h2 className="font-bold text-lg">About Me</h2>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsEditing(!isEditing)}
          >
            {isEditing ? (
              <>
                <Check className="w-4 h-4 mr-2" />
                Done
              </>
            ) : (
              <>
                <Edit3 className="w-4 h-4 mr-2" />
                Edit
              </>
            )}
          </Button>
        </div>

        {isEditing ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="space-y-2">
              <Input
                value={editData.name}
                onChange={(e) =>
                  setEditData({ ...editData, name: e.target.value })
                }
                placeholder="Your name"
                className="bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <Input
                value={editData.location}
                onChange={(e) =>
                  setEditData({ ...editData, location: e.target.value })
                }
                placeholder="Location"
                className="bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-muted-foreground">Bio</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEnhanceBio}
                  disabled={isEnhancing}
                  className="text-amber-400 hover:text-amber-300"
                >
                  {isEnhancing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Wand2 className="w-4 h-4 mr-2" />
                  )}
                  AI Enhance
                </Button>
              </div>
              <Textarea
                value={editData.bio}
                onChange={(e) =>
                  setEditData({ ...editData, bio: e.target.value })
                }
                placeholder="Tell others about yourself..."
                className="min-h-[100px] bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <span className="text-sm text-muted-foreground">Interests</span>
              <div className="flex flex-wrap gap-2">
                {INTEREST_OPTIONS.map((interest) => (
                  <Badge
                    key={interest}
                    variant={
                      editData.interests.includes(interest)
                        ? "default"
                        : "outline"
                    }
                    className={`cursor-pointer ${
                      editData.interests.includes(interest)
                        ? "bg-rose-500 hover:bg-rose-600"
                        : "hover:bg-white/10"
                    }`}
                    onClick={() => toggleInterest(interest)}
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            </div>

            <Button
              onClick={handleSave}
              className="w-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600"
            >
              Save Changes
            </Button>
          </motion.div>
        ) : (
          <div className="space-y-4">
            <p className="text-muted-foreground">
              {profile.bio || "No bio yet. Add one to help others know you!"}
            </p>

            {profile.interests && profile.interests.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {profile.interests.map((interest) => (
                  <Badge
                    key={interest}
                    variant="secondary"
                    className="bg-white/10"
                  >
                    {interest}
                  </Badge>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-white/5 border border-white/10">
        <div className="text-center">
          <div className="text-2xl font-bold text-rose-400">
            {profile.relationship_goals || "Not set"}
          </div>
          <div className="text-sm text-muted-foreground">Looking for</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-amber-400">
            {profile.looking_for || "Everyone"}
          </div>
          <div className="text-sm text-muted-foreground">Interested in</div>
        </div>
      </div>
    </div>
  );
}
