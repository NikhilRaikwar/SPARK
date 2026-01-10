"use client";

import { useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronRight,
  ChevronLeft,
  User,
  Heart,
  Camera,
  Sparkles,
  Check,
  X,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { useSpark } from "@/context/spark-context";
import { usePrivyMovement } from "@/hooks/use-privy-movement";
import {
  INTEREST_OPTIONS,
  PERSONALITY_QUESTIONS,
  OnboardingData,
} from "@/types/spark";

const STEPS = [
  { id: "basics", title: "Basic Info", icon: User },
  { id: "photos", title: "Photos", icon: Camera },
  { id: "interests", title: "Interests", icon: Heart },
  { id: "personality", title: "Personality", icon: Sparkles },
];

const SAMPLE_PHOTOS = [
  "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&h=600&fit=crop",
  "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=400&h=600&fit=crop",
];

export function Onboarding() {
  const { updateProfile, createProfile } = useSpark();
  const { address } = usePrivyMovement();
  const [currentStep, setCurrentStep] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [data, setData] = useState<OnboardingData>({
    name: "",
    age: 25,
    gender: "",
    location: "",
    photos: [],
    bio: "",
    interests: [],
    looking_for: "",
    relationship_goals: "",
    personality_answers: {},
  });

  const handleNext = () => {
    if (currentStep < STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleComplete = async () => {
    setIsLoading(true);

    const personalityScores: Record<string, number> = {};
    PERSONALITY_QUESTIONS.forEach((q) => {
      const answer = data.personality_answers[q.id];
      if (answer !== undefined) {
        personalityScores[q.trait] =
          (personalityScores[q.trait] || 0) + answer / 5;
      }
    });

    try {
      // Ensure profile exists with wallet address
      if (address) {
        await createProfile(address);
      }

      // Update profile with all onboarding data - this makes it immediately available
      await updateProfile({
        name: data.name,
        age: data.age,
        gender: data.gender as "male" | "female" | "non-binary" | "other",
        location: data.location,
        photos: data.photos.length > 0 ? data.photos : [SAMPLE_PHOTOS[Math.floor(Math.random() * SAMPLE_PHOTOS.length)]],
        bio: data.bio,
        interests: data.interests,
        looking_for: data.looking_for as "male" | "female" | "everyone",
        relationship_goals: data.relationship_goals as
          | "casual"
          | "relationship"
          | "marriage"
          | "friendship",
        personality_scores: personalityScores,
        onboarding_complete: true,
        verified: false,
      });

      // Profile is now immediately available in database for everyone
      import("sonner").then(({ toast }) => {
        toast.success("Profile created successfully!", {
          description: "Your profile is now live and visible to everyone!",
        });
      });
    } catch (error) {
      console.error("Failed to complete onboarding:", error);
      import("sonner").then(({ toast }) => {
        toast.error("Failed to save profile. Please try again.");
      });
    } finally {
      setIsLoading(false);
    }
  };

  const toggleInterest = (interest: string) => {
    setData((prev) => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter((i) => i !== interest)
        : [...prev.interests, interest],
    }));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      const newPhotos: string[] = [];
      Array.from(files).forEach(file => {
        const url = URL.createObjectURL(file);
        newPhotos.push(url);
      });

      setData(prev => ({
        ...prev,
        photos: [...prev.photos, ...newPhotos].slice(0, 6)
      }));
    }
  };

  const removePhoto = (index: number) => {
    setData(prev => ({
      ...prev,
      photos: prev.photos.filter((_, i) => i !== index)
    }));
  };

  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label htmlFor="name" className="text-lg font-semibold">
                What&apos;s your name?
              </Label>
              <Input
                id="name"
                value={data.name}
                onChange={(e) => setData({ ...data, name: e.target.value })}
                placeholder="Enter your name"
                className="h-14 text-lg bg-white/5 border-white/10 rounded-xl"
              />
            </div>

            <div className="space-y-2">
              <Label className="text-lg font-semibold">How old are you?</Label>
              <div className="flex items-center gap-4 bg-white/5 p-4 rounded-xl border border-white/10">
                <Slider
                  value={[data.age]}
                  onValueChange={([age]) => setData({ ...data, age })}
                  min={18}
                  max={65}
                  step={1}
                  className="flex-1"
                />
                <span className="text-2xl font-bold w-12 text-center text-rose-500">
                  {data.age}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-semibold">I am a...</Label>
              <RadioGroup
                value={data.gender}
                onValueChange={(gender) => setData({ ...data, gender })}
                className="grid grid-cols-2 gap-3"
              >
                {["male", "female", "non-binary", "other"].map((g) => (
                  <Label
                    key={g}
                    className={`flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${data.gender === g
                        ? "border-rose-500 bg-rose-500/10"
                        : "border-white/10 hover:border-white/30 bg-white/5"
                      }`}
                  >
                    <RadioGroupItem value={g} className="sr-only" />
                    <span className="capitalize font-medium">{g}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-lg font-semibold">
                Where are you located?
              </Label>
              <Input
                id="location"
                value={data.location}
                onChange={(e) => setData({ ...data, location: e.target.value })}
                placeholder="City, Country"
                className="h-14 text-lg bg-white/5 border-white/10 rounded-xl"
              />
            </div>
          </motion.div>
        );

      case 1:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label className="text-lg font-semibold">Upload your photos</Label>
              <p className="text-muted-foreground text-sm">
                Upload up to 6 photos. The first one will be your profile picture.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-3">
              {[...Array(6)].map((_, i) => {
                const photo = data.photos[i];
                return (
                  <div
                    key={i}
                    className={`relative aspect-[3/4] rounded-xl border-2 border-dashed ${photo ? "border-rose-500/50" : "border-white/10"
                      } flex items-center justify-center overflow-hidden cursor-pointer hover:border-rose-500 transition-colors bg-white/5 group`}
                    onClick={() => !photo && fileInputRef.current?.click()}
                  >
                    {photo ? (
                      <>
                        <img
                          src={photo}
                          alt={`Photo ${i + 1}`}
                          className="w-full h-full object-cover"
                        />
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            removePhoto(i);
                          }}
                          className="absolute top-1 right-1 p-1 bg-black/50 rounded-full text-white opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </>
                    ) : (
                      <div className="flex flex-col items-center gap-1">
                        <Upload className="w-6 h-6 text-white/20" />
                        <span className="text-[10px] text-white/20 font-medium">Upload</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className="hidden"
            />

            <div className="space-y-2 pt-4">
              <Label htmlFor="bio" className="text-lg font-semibold">
                Your Bio
              </Label>
              <Textarea
                id="bio"
                value={data.bio}
                onChange={(e) => setData({ ...data, bio: e.target.value })}
                placeholder="Share something interesting about yourself..."
                className="min-h-[120px] bg-white/5 border-white/10 rounded-xl"
              />
            </div>
          </motion.div>
        );

      case 2:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-6"
          >
            <div className="space-y-2">
              <Label className="text-lg font-semibold">Select your interests</Label>
              <p className="text-muted-foreground text-sm">
                Choose at least 3 interests to help us find better matches.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {INTEREST_OPTIONS.map((interest) => (
                <Badge
                  key={interest}
                  variant={
                    data.interests.includes(interest) ? "default" : "outline"
                  }
                  className={`cursor-pointer text-sm py-2 px-4 rounded-full transition-all ${data.interests.includes(interest)
                      ? "bg-rose-500 hover:bg-rose-600 border-rose-500 shadow-lg shadow-rose-500/20"
                      : "hover:bg-white/10 bg-white/5"
                    }`}
                  onClick={() => toggleInterest(interest)}
                >
                  {interest}
                </Badge>
              ))}
            </div>

            <div className="space-y-3 pt-4">
              <Label className="text-lg font-semibold">I&apos;m looking for...</Label>
              <RadioGroup
                value={data.looking_for}
                onValueChange={(looking_for) =>
                  setData({ ...data, looking_for })
                }
                className="grid grid-cols-3 gap-3"
              >
                {["male", "female", "everyone"].map((g) => (
                  <Label
                    key={g}
                    className={`flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${data.looking_for === g
                        ? "border-rose-500 bg-rose-500/10"
                        : "border-white/10 hover:border-white/30 bg-white/5"
                      }`}
                  >
                    <RadioGroupItem value={g} className="sr-only" />
                    <span className="capitalize font-medium">{g}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>

            <div className="space-y-3">
              <Label className="text-lg font-semibold">Relationship goal</Label>
              <RadioGroup
                value={data.relationship_goals}
                onValueChange={(relationship_goals) =>
                  setData({ ...data, relationship_goals })
                }
                className="grid grid-cols-2 gap-3"
              >
                {[
                  { value: "casual", label: "Casual Dating" },
                  { value: "relationship", label: "Relationship" },
                  { value: "marriage", label: "Marriage" },
                  { value: "friendship", label: "Friendship" },
                ].map((g) => (
                  <Label
                    key={g.value}
                    className={`flex items-center justify-center p-4 rounded-xl border-2 cursor-pointer transition-all ${data.relationship_goals === g.value
                        ? "border-rose-500 bg-rose-500/10"
                        : "border-white/10 hover:border-white/30 bg-white/5"
                      }`}
                  >
                    <RadioGroupItem value={g.value} className="sr-only" />
                    <span className="font-medium text-center">{g.label}</span>
                  </Label>
                ))}
              </RadioGroup>
            </div>
          </motion.div>
        );

      case 3:
        return (
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="space-y-8"
          >
            <div className="space-y-2 text-center">
              <Label className="text-2xl font-bold">Personality Test</Label>
              <p className="text-muted-foreground text-sm">
                Rate how much you agree with each statement (1-5)
              </p>
            </div>

            <div className="space-y-10">
              {PERSONALITY_QUESTIONS.map((q) => (
                <div key={q.id} className="space-y-4">
                  <p className="font-semibold text-lg text-center">{q.question}</p>
                  <div className="flex justify-between items-center px-2">
                    {[1, 2, 3, 4, 5].map((value) => (
                      <button
                        key={value}
                        onClick={() =>
                          setData({
                            ...data,
                            personality_answers: {
                              ...data.personality_answers,
                              [q.id]: value,
                            },
                          })
                        }
                        className={`w-12 h-12 rounded-full border-2 font-bold transition-all flex items-center justify-center ${data.personality_answers[q.id] === value
                            ? "border-rose-500 bg-rose-500 text-white scale-110 shadow-lg shadow-rose-500/30"
                            : "border-white/10 bg-white/5 hover:border-white/30"
                          }`}
                      >
                        {value}
                      </button>
                    ))}
                  </div>
                  <div className="flex justify-between text-[10px] text-muted-foreground uppercase tracking-widest px-2">
                    <span>Strongly Disagree</span>
                    <span>Strongly Agree</span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  const isStepValid = () => {
    switch (currentStep) {
      case 0:
        return data.name && data.gender && data.location;
      case 1:
        return data.photos.length > 0;
      case 2:
        return (
          data.interests.length >= 3 &&
          data.looking_for &&
          data.relationship_goals
        );
      case 3:
        return (
          Object.keys(data.personality_answers).length ===
          PERSONALITY_QUESTIONS.length
        );
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 flex flex-col relative overflow-hidden">
      {/* Background Decor */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-rose-500 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-orange-500 rounded-full blur-[120px]" />
      </div>

      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-8 relative z-10">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-black bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">
            SPARK
          </h1>
          <p className="text-white/60 mt-2 font-medium tracking-wide uppercase text-[10px]">
            Step {currentStep + 1} of {STEPS.length} • {STEPS[currentStep].title}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="flex justify-center mb-10 gap-2">
          {STEPS.map((step, index) => {
            const isActive = index === currentStep;
            const isCompleted = index < currentStep;

            return (
              <div
                key={step.id}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${isActive ? "bg-rose-500" : isCompleted ? "bg-emerald-500" : "bg-white/10"
                  }`}
              />
            );
          })}
        </div>

        <div className="bg-white/[0.03] border border-white/10 rounded-3xl p-6 backdrop-blur-sm shadow-2xl">
          <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
        </div>

        <div className="flex gap-4 mt-8">
          {currentStep > 0 && (
            <Button
              variant="outline"
              onClick={handleBack}
              className="flex-1 h-14 rounded-2xl border-white/10 bg-white/5 hover:bg-white/10"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Back
            </Button>
          )}

          {currentStep < STEPS.length - 1 ? (
            <Button
              onClick={handleNext}
              disabled={!isStepValid()}
              className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 font-bold shadow-lg shadow-rose-500/20"
            >
              Continue
              <ChevronRight className="w-5 h-5 ml-2" />
            </Button>
          ) : (
            <Button
              onClick={handleComplete}
              disabled={!isStepValid() || isLoading}
              className="flex-1 h-14 rounded-2xl bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600 font-bold shadow-lg shadow-rose-500/20"
            >
              {isLoading ? "Setting up..." : "Start Matching"}
              <Sparkles className="w-5 h-5 ml-2" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
