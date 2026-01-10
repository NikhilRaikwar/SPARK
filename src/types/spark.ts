export interface SparkProfile {
  id: string;
  wallet_address: string;
  name: string;
  age: number;
  gender: "male" | "female" | "non-binary" | "other";
  location: string;
  photos: string[];
  bio: string;
  interests: string[];
  personality_scores: {
    openness?: number;
    conscientiousness?: number;
    extraversion?: number;
    agreeableness?: number;
    neuroticism?: number;
  };
  looking_for: "male" | "female" | "everyone";
  relationship_goals: "casual" | "relationship" | "marriage" | "friendship";
  verified: boolean;
  onboarding_complete: boolean;
  compatibility_score?: number;
}

export interface OnboardingData {
  name: string;
  age: number;
  gender: string;
  location: string;
  photos: string[];
  bio: string;
  interests: string[];
  looking_for: string;
  relationship_goals: string;
  personality_answers: Record<string, number>;
}

export interface IntentPayment {
  from_user_id: string;
  to_user_id: string;
  amount: number;
  tx_hash: string;
}

export const INTEREST_OPTIONS = [
  "Travel",
  "Music",
  "Movies",
  "Reading",
  "Fitness",
  "Cooking",
  "Gaming",
  "Art",
  "Photography",
  "Dancing",
  "Hiking",
  "Yoga",
  "Coffee",
  "Wine",
  "Tech",
  "Crypto",
  "DeFi",
  "NFTs",
  "Pets",
  "Nature",
  "Sports",
  "Fashion",
  "Food",
  "Meditation",
];

export const PERSONALITY_QUESTIONS = [
  {
    id: "q1",
    question: "I enjoy meeting new people and socializing",
    trait: "extraversion",
  },
  {
    id: "q2",
    question: "I prefer planned activities over spontaneous ones",
    trait: "conscientiousness",
  },
  {
    id: "q3",
    question: "I'm always curious about new ideas and experiences",
    trait: "openness",
  },
  {
    id: "q4",
    question: "I tend to trust others easily",
    trait: "agreeableness",
  },
  {
    id: "q5",
    question: "I often feel anxious in uncertain situations",
    trait: "neuroticism",
  },
];

export const MOVE_TO_USD_RATE = 0.5;

export const INTENT_PRICES = {
  basic: 0.1,
  standard: 0.25,
  premium: 0.5,
};
