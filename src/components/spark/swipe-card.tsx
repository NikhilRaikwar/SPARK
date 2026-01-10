"use client";

import { useState, useRef } from "react";
import { motion, useMotionValue, useTransform, PanInfo, AnimatePresence } from "framer-motion";
import { Heart, X, Sparkles, MapPin, Star, Coins, ChevronUp, ChevronDown } from "lucide-react";
import { SparkProfile, INTENT_PRICES } from "@/types/spark";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";

interface SwipeCardProps {
  profile: SparkProfile;
  onSwipe: (direction: "left" | "right" | "super") => void;
  onSendIntent: (amount: number) => void;
  isTop: boolean;
}

export function SwipeCard({
  profile,
  onSwipe,
  onSendIntent,
  isTop,
}: SwipeCardProps) {
  const [showDetails, setShowDetails] = useState(false);
  const [exitDirection, setExitDirection] = useState<"left" | "right" | null>(null);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);
  const cardRef = useRef<HTMLDivElement>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const rotate = useTransform(x, [-300, 300], [-30, 30]);
  const likeOpacity = useTransform(x, [0, 150], [0, 1]);
  const nopeOpacity = useTransform(x, [-150, 0], [1, 0]);
  const superLikeOpacity = useTransform(y, [-150, 0], [1, 0]);
  const scale = useTransform(
    [x, y],
    ([latestX, latestY]: number[]) => {
      const distance = Math.sqrt(latestX * latestX + latestY * latestY);
      return Math.min(1.05, 1 + distance / 1000);
    }
  );

  const handleDragEnd = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    const threshold = 120;
    const velocityThreshold = 500;

    if (info.offset.y < -threshold || info.velocity.y < -velocityThreshold) {
      setExitDirection(null);
      onSwipe("super");
    } else if (info.offset.x > threshold || info.velocity.x > velocityThreshold) {
      setExitDirection("right");
      onSwipe("right");
    } else if (info.offset.x < -threshold || info.velocity.x < -velocityThreshold) {
      setExitDirection("left");
      onSwipe("left");
    }
  };

  const photos = profile.photos?.length > 0 
    ? profile.photos 
    : [`https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=800&h=1200&fit=crop`];

  const nextPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentPhotoIndex < photos.length - 1) {
      setCurrentPhotoIndex(prev => prev + 1);
    }
  };

  const prevPhoto = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentPhotoIndex > 0) {
      setCurrentPhotoIndex(prev => prev - 1);
    }
  };

  const compatibilityScore = profile.compatibility_score || Math.floor(Math.random() * 20) + 75;

  return (
    <motion.div
      ref={cardRef}
      className={`absolute w-full h-full ${isTop ? "z-10 cursor-grab active:cursor-grabbing" : "z-0"}`}
      style={{ x, y, rotate, scale }}
      drag={isTop ? true : false}
      dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
      dragElastic={0.9}
      onDragEnd={handleDragEnd}
      animate={
        exitDirection
          ? { 
              x: exitDirection === "right" ? 600 : -600, 
              opacity: 0,
              rotate: exitDirection === "right" ? 30 : -30
            }
          : {}
      }
      transition={{ type: "spring", damping: 30, stiffness: 200 }}
      whileTap={{ cursor: "grabbing" }}
    >
      <div className="relative w-full h-full rounded-3xl overflow-hidden shadow-2xl shadow-black/50">
        <div className="absolute inset-0">
          <AnimatePresence mode="wait">
            <motion.img
              key={currentPhotoIndex}
              src={photos[currentPhotoIndex]}
              alt={profile.name}
              className="w-full h-full object-cover"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          </AnimatePresence>
        </div>

        {photos.length > 1 && (
          <div className="absolute top-4 left-4 right-4 flex gap-1 z-20">
            {photos.map((_, idx) => (
              <div
                key={idx}
                className={`flex-1 h-1 rounded-full transition-all ${
                  idx === currentPhotoIndex 
                    ? "bg-white" 
                    : "bg-white/30"
                }`}
              />
            ))}
          </div>
        )}

        {photos.length > 1 && (
          <>
            <button
              onClick={prevPhoto}
              className="absolute left-0 top-0 bottom-1/3 w-1/3 z-10"
            />
            <button
              onClick={nextPhoto}
              className="absolute right-0 top-0 bottom-1/3 w-1/3 z-10"
            />
          </>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-transparent" />

        <motion.div
          className="absolute top-16 left-6 px-8 py-3 border-4 border-emerald-400 rounded-xl rotate-[-15deg] shadow-lg"
          style={{ opacity: likeOpacity }}
        >
          <span className="text-5xl font-black text-emerald-400 tracking-wider drop-shadow-glow">
            LIKE
          </span>
        </motion.div>

        <motion.div
          className="absolute top-16 right-6 px-8 py-3 border-4 border-rose-500 rounded-xl rotate-[15deg] shadow-lg"
          style={{ opacity: nopeOpacity }}
        >
          <span className="text-5xl font-black text-rose-500 tracking-wider drop-shadow-glow">
            NOPE
          </span>
        </motion.div>

        <motion.div
          className="absolute top-1/3 left-1/2 -translate-x-1/2 px-8 py-3 border-4 border-cyan-400 rounded-xl shadow-lg"
          style={{ opacity: superLikeOpacity }}
        >
          <span className="text-4xl font-black text-cyan-400 tracking-wider drop-shadow-glow">
            SUPER LIKE
          </span>
        </motion.div>

        <div className="absolute top-16 right-4 z-20">
          <motion.div 
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gradient-to-r from-amber-500/90 to-orange-500/90 backdrop-blur-sm"
            whileHover={{ scale: 1.05 }}
          >
            <Star className="w-4 h-4 text-white fill-white" />
            <span className="text-white font-bold text-sm">{compatibilityScore}%</span>
          </motion.div>
        </div>

        <motion.div 
          className="absolute bottom-0 left-0 right-0 p-6"
          animate={{ y: showDetails ? -100 : 0 }}
          transition={{ type: "spring", damping: 25 }}
        >
          <div className="space-y-3">
            <div className="flex items-end gap-3">
              <h2 className="text-4xl font-black text-white drop-shadow-lg">
                {profile.name || "Anonymous"}
              </h2>
              <span className="text-3xl text-white/90 font-light">{profile.age || "?"}</span>
              {profile.verified && (
                <motion.div 
                  className="bg-gradient-to-r from-sky-400 to-blue-500 rounded-full p-1.5 shadow-lg shadow-sky-500/30"
                  whileHover={{ scale: 1.1, rotate: 15 }}
                >
                  <Sparkles className="w-4 h-4 text-white" />
                </motion.div>
              )}
            </div>

            {profile.location && (
              <div className="flex items-center gap-2 text-white/80">
                <MapPin className="w-4 h-4" />
                <span className="font-medium">{profile.location}</span>
              </div>
            )}

            {profile.bio && (
              <p className="text-white/90 text-lg leading-relaxed line-clamp-2 font-light">
                {profile.bio}
              </p>
            )}

            {profile.interests && profile.interests.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-1">
                {profile.interests.slice(0, 5).map((interest) => (
                  <Badge
                    key={interest}
                    className="bg-white/15 hover:bg-white/25 text-white border-0 backdrop-blur-md px-3 py-1 text-sm font-medium"
                  >
                    {interest}
                  </Badge>
                ))}
                {profile.interests.length > 5 && (
                  <Badge className="bg-white/15 text-white border-0 backdrop-blur-md">
                    +{profile.interests.length - 5}
                  </Badge>
                )}
              </div>
            )}
          </div>

          <button 
            onClick={() => setShowDetails(!showDetails)}
            className="w-full flex justify-center mt-4"
          >
            <motion.div 
              animate={{ y: [0, 5, 0] }}
              transition={{ repeat: Infinity, duration: 1.5 }}
              className="text-white/60"
            >
              {showDetails ? <ChevronDown className="w-6 h-6" /> : <ChevronUp className="w-6 h-6" />}
            </motion.div>
          </button>

          {isTop && (
            <div className="flex justify-center gap-5 mt-4">
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="lg"
                  className="w-16 h-16 rounded-full border-2 border-rose-500 bg-black/60 hover:bg-rose-500/30 backdrop-blur-md shadow-xl"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExitDirection("left");
                    onSwipe("left");
                  }}
                >
                  <X className="w-8 h-8 text-rose-500" />
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="lg"
                  className="w-14 h-14 rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 hover:from-cyan-500 hover:to-blue-600 shadow-xl shadow-cyan-500/30"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSwipe("super");
                  }}
                >
                  <Star className="w-6 h-6 text-white fill-white" />
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="lg"
                  className="w-20 h-20 rounded-full bg-gradient-to-r from-amber-400 via-orange-500 to-rose-500 hover:from-amber-500 hover:via-orange-600 hover:to-rose-600 shadow-xl shadow-orange-500/40"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSendIntent(INTENT_PRICES.standard);
                  }}
                >
                  <div className="flex flex-col items-center">
                    <Coins className="w-7 h-7 text-white" />
                    <span className="text-[10px] text-white/90 font-bold mt-0.5">SPARK</span>
                  </div>
                </Button>
              </motion.div>

              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.9 }}>
                <Button
                  size="lg"
                  className="w-16 h-16 rounded-full border-2 border-emerald-400 bg-black/60 hover:bg-emerald-500/30 backdrop-blur-md shadow-xl"
                  onClick={(e) => {
                    e.stopPropagation();
                    setExitDirection("right");
                    onSwipe("right");
                  }}
                >
                  <Heart className="w-8 h-8 text-emerald-400" />
                </Button>
              </motion.div>
            </div>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
