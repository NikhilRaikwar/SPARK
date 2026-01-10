"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  Send,
  Sparkles,
  Wand2,
  Loader2,
  MoreVertical,
  Phone,
  Video,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useSpark } from "@/context/spark-context";
import { SparkProfile } from "@/types/spark";
import { supabase } from "@/lib/supabase";

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  content: string;
  created_at: string;
  read: boolean;
}

interface ChatViewProps {
  match: SparkProfile;
  onBack: () => void;
}

export function ChatView({ match, onBack }: ChatViewProps) {
  const { profile } = useSpark();
  const [messages, setMessages] = useState<Message[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!profile?.id || !match?.id) return;

    const fetchMessages = async () => {
      const { data } = await supabase
        .from("messages")
        .select("*")
        .or(
          `and(sender_id.eq.${profile.id},receiver_id.eq.${match.id}),and(sender_id.eq.${match.id},receiver_id.eq.${profile.id})`
        )
        .order("created_at", { ascending: true });

      if (data) {
        setMessages(data as Message[]);
      }
    };

    fetchMessages();
  }, [profile?.id, match?.id]);

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-zinc-950 via-zinc-900 to-rose-950 flex flex-col">
      <header className="flex items-center gap-3 p-4 border-b border-white/10 bg-background/80 backdrop-blur-xl">
        <Button variant="ghost" size="icon" onClick={onBack}>
          <ArrowLeft className="w-5 h-5" />
        </Button>

        <Avatar className="w-12 h-12 border-2 border-rose-500">
          <AvatarImage src={match.photos?.[0]} />
          <AvatarFallback>{match.name?.[0]}</AvatarFallback>
        </Avatar>

        <div className="flex-1">
          <div className="flex items-center gap-2">
            <h2 className="font-bold text-lg">{match.name}</h2>
            {match.verified && (
              <div className="bg-sky-500 rounded-full p-0.5">
                <Sparkles className="w-3 h-3 text-white" />
              </div>
            )}
          </div>
          <p className="text-sm text-muted-foreground">
            {match.location || "Online"}
          </p>
        </div>

        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Phone className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <Video className="w-5 h-5" />
          </Button>
          <Button variant="ghost" size="icon" className="text-muted-foreground">
            <MoreVertical className="w-5 h-5" />
          </Button>
        </div>
      </header>

      <div className="flex-1 overflow-y-auto p-4 space-y-4 relative">
        <div className="absolute inset-0 bg-background/60 backdrop-blur-md z-10 flex flex-col items-center justify-center text-center p-6">
          <div className="w-20 h-20 bg-rose-500/20 rounded-full flex items-center justify-center mb-6">
            <Send className="w-10 h-10 text-rose-500" />
          </div>
          <h3 className="text-3xl font-bold mb-3 bg-gradient-to-r from-rose-500 to-orange-500 bg-clip-text text-transparent">
            Chat Feature Coming Soon
          </h3>
          <p className="text-muted-foreground max-w-xs leading-relaxed">
            We&apos;re building a secure, end-to-end encrypted messaging system for Spark.
            Stay tuned for our next update!
          </p>
          <div className="mt-8 flex gap-2">
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-bounce" />
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-bounce [animation-delay:-0.15s]" />
            <div className="w-2 h-2 rounded-full bg-rose-500 animate-bounce [animation-delay:-0.3s]" />
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
          <div className="w-24 h-24 rounded-full overflow-hidden mb-4 border-4 border-rose-500/30">
            <img
              src={match.photos?.[0]}
              alt={match.name}
              className="w-full h-full object-cover"
            />
          </div>
          <h3 className="text-xl font-bold mb-2">It&apos;s a Match!</h3>
          <p className="text-muted-foreground mb-6 max-w-xs">
            You and {match.name} match!
          </p>
        </div>
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 border-t border-white/10 bg-background/80 backdrop-blur-xl opacity-50 pointer-events-none">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            disabled={true}
            className="text-amber-400"
          >
            <Wand2 className="w-5 h-5" />
          </Button>

          <Input
            disabled={true}
            placeholder="Messaging is currently disabled..."
            className="flex-1 bg-white/5 border-white/10 h-12 cursor-not-allowed"
          />

          <Button
            disabled={true}
            className="h-12 w-12 rounded-full bg-white/10"
          >
            <Send className="w-5 h-5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
