"use client";

import { motion, useScroll, useTransform } from "framer-motion";
import { Sparkles, Heart, Shield, Coins, Zap, ArrowRight, Check, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { WalletSelectionModal } from "@/components/wallet-selection-modal";

export function LandingPage() {
  const { scrollY } = useScroll();
  const y1 = useTransform(scrollY, [0, 300], [0, -50]);
  const y2 = useTransform(scrollY, [0, 300], [0, -100]);
  const opacity = useTransform(scrollY, [0, 200], [1, 0.5]);

  const features = [
    {
      icon: Heart,
      title: "AI-Powered Matching",
      description: "Our AI analyzes personality traits and interests for deeper compatibility",
      gradient: "from-rose-500 to-pink-600",
    },
    {
      icon: Coins,
      title: "Intent Signals with MOVE",
      description: "Pay with MOVE tokens to show genuine interest and stand out from the crowd",
      gradient: "from-amber-500 to-orange-600",
    },
    {
      icon: Shield,
      title: "Verified Intentions",
      description: "On-chain payments filter spam and prove authentic interest",
      gradient: "from-emerald-500 to-teal-600",
    },
    {
      icon: Zap,
      title: "Instant Connections",
      description: "Get notified when someone pays to match with you - no more bots",
      gradient: "from-violet-500 to-purple-600",
    },
  ];

  const stats = [
    { value: "10K+", label: "Active Users" },
    { value: "$50K", label: "Intent Signals Sent" },
    { value: "95%", label: "Real Matches" },
    { value: "0", label: "Bot Accounts" },
  ];

  const howItWorks = [
    { step: "01", title: "Connect Wallet", description: "Link your Movement wallet to get started" },
    { step: "02", title: "Create Profile", description: "Fill in your details and preferences" },
    { step: "03", title: "Discover Matches", description: "AI finds compatible profiles for you" },
    { step: "04", title: "Send Intent", description: "Pay MOVE tokens to show genuine interest" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white overflow-hidden">
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <motion.div 
          style={{ y: y1 }}
          className="absolute -top-40 -right-40 w-[600px] h-[600px] bg-rose-500/20 rounded-full blur-[150px]" 
        />
        <motion.div 
          style={{ y: y2 }}
          className="absolute top-1/3 -left-40 w-[500px] h-[500px] bg-orange-500/15 rounded-full blur-[150px]" 
        />
        <div className="absolute bottom-0 right-1/4 w-[400px] h-[400px] bg-amber-500/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDMpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50" />
      </div>

      <div className="relative z-10">
        <header className="container mx-auto px-4 py-6">
          <nav className="flex items-center justify-between">
            <motion.div 
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3"
            >
              <div className="relative">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 flex items-center justify-center shadow-lg shadow-rose-500/30">
                  <Sparkles className="w-6 h-6 text-white" />
                </div>
                <div className="absolute -inset-1 bg-gradient-to-br from-rose-500 via-orange-500 to-amber-500 rounded-2xl blur-lg opacity-40" />
              </div>
              <span className="text-3xl font-black tracking-tight">
                <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">
                  SPARK
                </span>
              </span>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
            >
              <WalletSelectionModal>
                <Button
                  variant="outline"
                  className="border-white/20 hover:border-rose-500/50 hover:bg-rose-500/10 transition-all duration-300"
                >
                  Connect Wallet
                </Button>
              </WalletSelectionModal>
            </motion.div>
          </nav>
        </header>

        <main className="container mx-auto px-4">
          <section className="pt-16 pb-24">
            <div className="grid lg:grid-cols-2 gap-12 items-center">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.8 }}
              >
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white/5 border border-white/10 mb-8">
                  <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-sm text-white/70">Powered by Movement Network</span>
                </div>

                <h1 className="text-5xl md:text-7xl font-black leading-[1.1] mb-6">
                  <span className="text-white">Dating with</span>
                  <br />
                  <span className="relative">
                    <span className="bg-gradient-to-r from-rose-400 via-orange-400 to-amber-400 bg-clip-text text-transparent">
                      Verified Intent
                    </span>
                    <motion.span
                      className="absolute -bottom-2 left-0 right-0 h-1 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 rounded-full"
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.5, duration: 0.8 }}
                    />
                  </span>
                </h1>

                <p className="text-xl text-white/60 mb-10 max-w-lg leading-relaxed">
                  The first dating app where matches mean something. Pay with MOVE tokens to prove genuine interest and connect with people who are serious about dating.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <WalletSelectionModal>
                    <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                      <Button
                        size="lg"
                        className="text-lg px-8 py-7 bg-gradient-to-r from-rose-500 via-orange-500 to-amber-500 hover:from-rose-600 hover:via-orange-600 hover:to-amber-600 shadow-xl shadow-rose-500/25 rounded-2xl"
                      >
                        Start Matching
                        <ArrowRight className="w-5 h-5 ml-2" />
                      </Button>
                    </motion.div>
                  </WalletSelectionModal>
                </div>

                <div className="grid grid-cols-4 gap-6 mt-12 pt-8 border-t border-white/10">
                  {stats.map((stat, idx) => (
                    <motion.div
                      key={stat.label}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.8 + idx * 0.1 }}
                      className="text-center"
                    >
                      <div className="text-2xl md:text-3xl font-black bg-gradient-to-r from-white to-white/70 bg-clip-text text-transparent">
                        {stat.value}
                      </div>
                      <div className="text-xs text-white/40 mt-1">{stat.label}</div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.8, delay: 0.2 }}
                style={{ opacity }}
                className="relative hidden lg:block"
              >
                <div className="relative mx-auto w-[320px]">
                  <div className="absolute -inset-8 bg-gradient-to-br from-rose-500/20 via-orange-500/20 to-amber-500/20 rounded-[3rem] blur-2xl" />
                  
                  <div className="relative aspect-[3/4] rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
                    <img
                      src="https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=600&h=900&fit=crop"
                      alt="Profile preview"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black via-black/30 to-transparent" />
                    
                    <div className="absolute top-4 left-4 right-4 flex gap-1">
                      <div className="flex-1 h-1 rounded-full bg-white" />
                      <div className="flex-1 h-1 rounded-full bg-white/30" />
                      <div className="flex-1 h-1 rounded-full bg-white/30" />
                    </div>

                    <div className="absolute bottom-0 left-0 right-0 p-6">
                      <div className="flex items-end gap-3 mb-2">
                        <span className="text-3xl font-bold text-white">Sarah</span>
                        <span className="text-2xl text-white/80">26</span>
                        <div className="bg-sky-500 rounded-full p-1 mb-1">
                          <Sparkles className="w-4 h-4 text-white" />
                        </div>
                      </div>
                      <p className="text-white/70 text-sm">NYC • Coffee addict • Dog mom</p>

                      <div className="flex justify-center gap-4 mt-6">
                        <div className="w-14 h-14 rounded-full border-2 border-rose-500 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                          <span className="text-2xl">✕</span>
                        </div>
                        <div className="w-16 h-16 rounded-full bg-gradient-to-br from-amber-400 via-orange-500 to-rose-500 flex items-center justify-center shadow-lg shadow-orange-500/40">
                          <Sparkles className="w-7 h-7 text-white" />
                        </div>
                        <div className="w-14 h-14 rounded-full border-2 border-emerald-400 flex items-center justify-center bg-black/50 backdrop-blur-sm">
                          <Heart className="w-6 h-6 text-emerald-400" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <motion.div
                    initial={{ opacity: 0, x: 30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1 }}
                    className="absolute -right-8 top-1/4 p-4 rounded-2xl bg-black/80 border border-amber-500/30 backdrop-blur-xl shadow-xl"
                  >
                    <div className="flex items-center gap-2 text-amber-400">
                      <Coins className="w-5 h-5" />
                      <span className="font-bold">0.5 MOVE</span>
                    </div>
                    <p className="text-xs text-white/50 mt-1">Intent Signal</p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -30 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.2 }}
                    className="absolute -left-8 bottom-1/3 p-4 rounded-2xl bg-black/80 border border-emerald-500/30 backdrop-blur-xl shadow-xl"
                  >
                    <div className="flex items-center gap-2 text-emerald-400">
                      <Shield className="w-5 h-5" />
                      <span className="font-bold">Verified</span>
                    </div>
                    <p className="text-xs text-white/50 mt-1">On-chain proof</p>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 1.4 }}
                    className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-gradient-to-r from-rose-500/90 to-orange-500/90 backdrop-blur-sm shadow-lg"
                  >
                    <div className="flex items-center gap-2 text-white text-sm font-medium">
                      <Star className="w-4 h-4 fill-white" />
                      <span>92% Match</span>
                    </div>
                  </motion.div>
                </div>
              </motion.div>
            </div>
          </section>

          <section className="py-24 border-t border-white/5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-black mb-4">How It Works</h2>
              <p className="text-white/50 max-w-lg mx-auto">
                Four simple steps to find meaningful connections
              </p>
            </motion.div>

            <div className="grid md:grid-cols-4 gap-6">
              {howItWorks.map((item, idx) => (
                <motion.div
                  key={item.step}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: idx * 0.1 }}
                  className="relative group"
                >
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-rose-500/30 transition-all duration-300">
                    <div className="text-5xl font-black text-white/10 mb-4">{item.step}</div>
                    <h3 className="text-xl font-bold mb-2">{item.title}</h3>
                    <p className="text-white/50 text-sm">{item.description}</p>
                  </div>
                  {idx < 3 && (
                    <div className="hidden md:block absolute top-1/2 -right-3 w-6 h-[2px] bg-gradient-to-r from-white/20 to-transparent" />
                  )}
                </motion.div>
              ))}
            </div>
          </section>

          <section className="py-24 border-t border-white/5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl md:text-5xl font-black mb-4">Why SPARK is Different</h2>
              <p className="text-white/50 max-w-lg mx-auto">
                Built on blockchain to revolutionize online dating
              </p>
            </motion.div>

            <div className="grid md:grid-cols-2 gap-6">
              {features.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <motion.div
                    key={feature.title}
                    initial={{ opacity: 0, y: 30 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: index * 0.1 }}
                    className="group relative"
                  >
                    <div className="p-8 rounded-3xl bg-white/[0.03] border border-white/10 hover:border-white/20 transition-all duration-500">
                      <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.gradient} flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300`}>
                        <Icon className="w-7 h-7 text-white" />
                      </div>
                      <h3 className="text-2xl font-bold mb-3">{feature.title}</h3>
                      <p className="text-white/50 leading-relaxed">{feature.description}</p>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>

          <section className="py-24 border-t border-white/5">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="relative overflow-hidden rounded-[3rem] p-12 md:p-16"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-rose-500/20 via-orange-500/20 to-amber-500/20" />
              <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMjAwIiBoZWlnaHQ9IjIwMCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZGVmcz48cGF0dGVybiBpZD0iZ3JpZCIgd2lkdGg9IjQwIiBoZWlnaHQ9IjQwIiBwYXR0ZXJuVW5pdHM9InVzZXJTcGFjZU9uVXNlIj48cGF0aCBkPSJNIDQwIDAgTCAwIDAgMCA0MCIgZmlsbD0ibm9uZSIgc3Ryb2tlPSJyZ2JhKDI1NSwyNTUsMjU1LDAuMDUpIiBzdHJva2Utd2lkdGg9IjEiLz48L3BhdHRlcm4+PC9kZWZzPjxyZWN0IHdpZHRoPSIxMDAlIiBoZWlnaHQ9IjEwMCUiIGZpbGw9InVybCgjZ3JpZCkiLz48L3N2Zz4=')] opacity-50" />
              
              <div className="relative z-10 text-center max-w-2xl mx-auto">
                <h2 className="text-4xl md:text-5xl font-black mb-6">Ready to Find Your Spark?</h2>
                <p className="text-white/60 text-lg mb-10">
                  Connect your wallet and start matching with people who are genuinely interested in connecting.
                </p>

                <WalletSelectionModal>
                  <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <Button
                      size="lg"
                      className="text-lg px-10 py-8 bg-white text-black hover:bg-white/90 rounded-2xl font-bold shadow-2xl"
                    >
                      Connect Wallet & Get Started
                      <Sparkles className="w-5 h-5 ml-2" />
                    </Button>
                  </motion.div>
                </WalletSelectionModal>

                <div className="flex items-center justify-center gap-6 mt-10 text-sm text-white/40">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>No seed phrases</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Free to browse</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-emerald-400" />
                    <span>Cancel anytime</span>
                  </div>
                </div>
              </div>
            </motion.div>
          </section>
        </main>

        <footer className="border-t border-white/5 py-10 mt-12">
          <div className="container mx-auto px-4">
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-white" />
                </div>
                <span className="font-bold text-white/70">SPARK</span>
              </div>
              <p className="text-white/30 text-sm">
                © 2025 SPARK. Powered by Movement Network.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
