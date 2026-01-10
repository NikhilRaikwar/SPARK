"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, Sparkles, Coins, MessageCircle, X, Check } from "lucide-react";
import { useSpark } from "@/context/spark-context";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { SparkProfile } from "@/types/spark";
import { supabase } from "@/lib/supabase";

export function NotificationsPanel() {
  const { notifications, markNotificationRead, fetchNotifications, profile } = useSpark();
  const [profiles, setProfiles] = useState<Map<string, SparkProfile>>(new Map());

  useEffect(() => {
    // Fetch profiles for all notifications
    const fetchNotificationProfiles = async () => {
      const userIds = notifications
        .filter((n) => n.from_user_id)
        .map((n) => n.from_user_id!)
        .filter((id, index, arr) => arr.indexOf(id) === index); // Unique IDs

      if (userIds.length > 0) {
        const { data } = await supabase
          .from("profiles")
          .select("*")
          .in("id", userIds);

        if (data) {
          const profilesMap = new Map<string, SparkProfile>();
          data.forEach((p) => {
            profilesMap.set(p.id, p as SparkProfile);
          });
          setProfiles(profilesMap);
        }
      }
    };

    if (notifications.length > 0) {
      fetchNotificationProfiles();
    }
  }, [notifications]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const formatTimeAgo = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "Just now";
    if (minutes < 60) return `${minutes}m ago`;
    if (hours < 24) return `${hours}h ago`;
    return `${days}d ago`;
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "like":
        return <Heart className="w-5 h-5 text-rose-500" />;
      case "match":
        return <Sparkles className="w-5 h-5 text-emerald-500" />;
      case "intent":
        return <Coins className="w-5 h-5 text-amber-500" />;
      case "message":
        return <MessageCircle className="w-5 h-5 text-blue-500" />;
      default:
        return <Sparkles className="w-5 h-5 text-muted-foreground" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case "like":
        return "from-rose-500/10 to-pink-500/10 border-rose-500/20";
      case "match":
        return "from-emerald-500/10 to-teal-500/10 border-emerald-500/20";
      case "intent":
        return "from-amber-500/10 to-orange-500/10 border-amber-500/20";
      case "message":
        return "from-blue-500/10 to-cyan-500/10 border-blue-500/20";
      default:
        return "from-white/5 to-white/5 border-white/10";
    }
  };

  const handleMarkRead = async (notificationId: string) => {
    await markNotificationRead(notificationId);
  };

  const handleMarkAllRead = async () => {
    const unreadIds = notifications.filter((n) => !n.read).map((n) => n.id);
    for (const id of unreadIds) {
      await markNotificationRead(id);
    }
  };

  if (notifications.length === 0) {
    return (
      <div className="text-center py-12 px-6 rounded-2xl bg-white/5 border border-white/10">
        <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-rose-500/20 to-pink-500/20 flex items-center justify-center">
          <Sparkles className="w-10 h-10 text-rose-500/50" />
        </div>
        <h4 className="font-bold text-lg mb-2">No notifications yet</h4>
        <p className="text-muted-foreground text-sm max-w-xs mx-auto">
          When someone likes you, sends an intent, or you match, you'll see it here!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-r from-rose-500 to-pink-500 flex items-center justify-center">
            <Sparkles className="w-5 h-5 text-white" />
          </div>
          <div>
            <h3 className="font-bold text-lg">Notifications</h3>
            <p className="text-sm text-muted-foreground">
              {unreadCount > 0 ? `${unreadCount} unread` : "All caught up!"}
            </p>
          </div>
        </div>
        {unreadCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={handleMarkAllRead}
            className="text-xs"
          >
            Mark all read
          </Button>
        )}
      </div>

      <div className="space-y-2">
        <AnimatePresence>
          {notifications.map((notification, index) => {
            const fromProfile = notification.from_user_id
              ? profiles.get(notification.from_user_id)
              : null;

            return (
              <motion.div
                key={notification.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.05 }}
                className={`relative overflow-hidden rounded-2xl bg-gradient-to-r ${getNotificationColor(
                  notification.type
                )} border ${!notification.read ? "ring-2 ring-primary/20" : ""}`}
              >
                <div className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="relative">
                      {fromProfile ? (
                        <Avatar className="w-12 h-12 border-2 border-primary/30">
                          <AvatarImage src={fromProfile.photos?.[0]} />
                          <AvatarFallback>
                            {fromProfile.name?.[0] || "?"}
                          </AvatarFallback>
                        </Avatar>
                      ) : (
                        <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center border-2 border-primary/30">
                          {getNotificationIcon(notification.type)}
                        </div>
                      )}
                      {!notification.read && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 border-2 border-background" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1">
                          <h4 className="font-bold text-base">{notification.title}</h4>
                          {notification.message && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {notification.message}
                            </p>
                          )}
                          <p className="text-xs text-muted-foreground mt-1">
                            {formatTimeAgo(notification.created_at)}
                          </p>
                        </div>
                        {!notification.read && (
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 rounded-full"
                            onClick={() => handleMarkRead(notification.id)}
                          >
                            <Check className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>
    </div>
  );
}