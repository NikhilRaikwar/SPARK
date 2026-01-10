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
  const [newMessage, setNewMessage] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isGeneratingOpener, setIsGeneratingOpener] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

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

    const channel = supabase
      .channel("messages")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          const newMsg = payload.new as Message;
          if (
            (newMsg.sender_id === profile.id && newMsg.receiver_id === match.id) ||
            (newMsg.sender_id === match.id && newMsg.receiver_id === profile.id)
          ) {
            setMessages((prev) => [...prev, newMsg]);
          }
        }
      )
      .subscribe();

    return () => {
      channel.unsubscribe();
    };
  }, [profile?.id, match?.id]);

  const sendMessage = async () => {
    if (!newMessage.trim() || !profile?.id || !match?.id) return;

    setIsLoading(true);
    const messageContent = newMessage;
    setNewMessage("");

    const { error } = await supabase.from("messages").insert({
      sender_id: profile.id,
      receiver_id: match.id,
      content: messageContent,
      match_id: match.id,
    });

    if (error) {
      setNewMessage(messageContent);
    }

    setIsLoading(false);
    inputRef.current?.focus();
  };

  const generateOpener = async () => {
    if (!profile || !match) return;

    setIsGeneratingOpener(true);

    try {
      const response = await fetch("/api/ai/conversation-starter", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fromProfile: profile,
          toProfile: match,
        }),
      });

      const data = await response.json();
      if (data.suggestions) {
        setSuggestions(data.suggestions);
      }
    } catch (error) {
      console.error("Failed to generate opener:", error);
    } finally {
      setIsGeneratingOpener(false);
    }
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);

    if (date.toDateString() === today.toDateString()) {
      return "Today";
    } else if (date.toDateString() === yesterday.toDateString()) {
      return "Yesterday";
    }
    return date.toLocaleDateString([], { month: "short", day: "numeric" });
  };

  const groupMessagesByDate = () => {
    const groups: { date: string; messages: Message[] }[] = [];
    let currentDate = "";

    messages.forEach((msg) => {
      const msgDate = formatDate(msg.created_at);
      if (msgDate !== currentDate) {
        currentDate = msgDate;
        groups.push({ date: msgDate, messages: [msg] });
      } else {
        groups[groups.length - 1].messages.push(msg);
      }
    });

    return groups;
  };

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

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 ? (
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
              You and {match.name} have liked each other. Send a message to start
              the conversation!
            </p>
            <Button
              onClick={generateOpener}
              disabled={isGeneratingOpener}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
            >
              {isGeneratingOpener ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Wand2 className="w-4 h-4 mr-2" />
              )}
              AI Conversation Starter
            </Button>
          </div>
        ) : (
          groupMessagesByDate().map((group) => (
            <div key={group.date} className="space-y-3">
              <div className="flex justify-center">
                <span className="text-xs text-muted-foreground bg-white/5 px-3 py-1 rounded-full">
                  {group.date}
                </span>
              </div>

              {group.messages.map((msg, idx) => {
                const isMine = msg.sender_id === profile?.id;
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: idx * 0.05 }}
                    className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-[75%] px-4 py-2.5 rounded-2xl ${
                        isMine
                          ? "bg-gradient-to-r from-rose-500 to-orange-500 text-white rounded-br-sm"
                          : "bg-white/10 text-white rounded-bl-sm"
                      }`}
                    >
                      <p className="text-sm leading-relaxed">{msg.content}</p>
                      <p
                        className={`text-[10px] mt-1 ${
                          isMine ? "text-white/70" : "text-white/50"
                        }`}
                      >
                        {formatTime(msg.created_at)}
                      </p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          ))
        )}
        <div ref={messagesEndRef} />
      </div>

      <AnimatePresence>
        {suggestions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="p-3 border-t border-white/10 bg-amber-500/10"
          >
            <p className="text-xs text-amber-400 mb-2 flex items-center gap-1">
              <Sparkles className="w-3 h-3" />
              AI Suggestions
            </p>
            <div className="space-y-2">
              {suggestions.map((suggestion, idx) => (
                  <motion.button
                    key={idx}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: idx * 0.1 }}
                    onClick={() => {
                      setNewMessage(suggestion);
                      setSuggestions([]);
                      inputRef.current?.focus();
                    }}
                    className="block w-full text-left text-sm p-2.5 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
                  >
                    {suggestion}
                  </motion.button>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="p-4 border-t border-white/10 bg-background/80 backdrop-blur-xl">
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={generateOpener}
            disabled={isGeneratingOpener}
            className="text-amber-400 hover:text-amber-300 hover:bg-amber-500/10"
          >
            {isGeneratingOpener ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Wand2 className="w-5 h-5" />
            )}
          </Button>

          <Input
            ref={inputRef}
            value={newMessage}
            onChange={(e) => setNewMessage(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
            placeholder="Type a message..."
            className="flex-1 bg-white/5 border-white/10 h-12"
          />

          <Button
            onClick={sendMessage}
            disabled={!newMessage.trim() || isLoading}
            className="h-12 w-12 rounded-full bg-gradient-to-r from-rose-500 to-orange-500 hover:from-rose-600 hover:to-orange-600"
          >
            {isLoading ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>
    </div>
  );
}
