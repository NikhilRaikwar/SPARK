# ⚡ SPARK Protocol

> **The First Intent-Based Social Network on Movement**  
> Democratizing high-value networking through blockchain technology

[![Movement Testnet](https://img.shields.io/badge/Movement-Testnet-blue)](https://testnet.movementnetwork.xyz)
[![Aptos SDK](https://img.shields.io/badge/Aptos-SDK-green)](https://aptos.dev/)

---

## ⚠️ Important Note

> **PROJECT STATUS: UNDER ACTIVE DEVELOPMENT**
> 
> **Currently, we do not support full x402 integration** due to insufficient documentation and unstable tooling on the Movement Network. This repository serves as an MVP showcase demonstrating the intended architecture and vision. Production-ready x402 support will be implemented once the protocol stabilizes on Movement Testnet.

---

## 🚨 The Problem

### Professional Networking is Broken

Digital networking platforms are flooded with **low-value noise**, spam, and impersonal outreach.

- **💸 Zero Friction**: Sending 1,000 spam messages costs nothing, devaluing genuine outreach.
- **⏰ Low Signal**: High-value individuals are overwhelmed, leading to missed opportunities.
- **🔒 Data Silos**: Traditional platforms own your professional graph and monetize your data.
- **🏦 Centralized**: Platforms take 100% of the value created by user interactions.

### The DeFi Opportunity

Movement Network's high throughput and low fees allow for a new primitive: **Cost-to-Interact**. By attaching a small economic value (Intent) to every interaction, we can:
- ✅ Eliminate spam through economic friction.
- ✅ Incentivize high-value responses.
- ✅ Direct value from the platform back to the users (80/20 split).

---

## 💡 The SPARK Solution

### A New Social Primitive: Intent-Based Matching

SPARK introduces **Intent Payments**, where:

1. **Senders** attach a small MOVE payment to their interaction request.
2. **Recipients** receive 80% of the fee upon acknowledging the intent.
3. **The Protocol** retains 20% for maintenance and growth.
4. **x402 Middleware** verifies the payment status before granting access to premium content.

### Why This is Revolutionary

**It's Not Just a Social Network - It's a Value Network**

- **Filter the Noise**: Only individuals truly interested in connecting will pay the intent fee.
- **Direct Monetization**: Users are paid for their time and attention, not the platform owners.
- **On-Chain Reputation**: Your "Signal-to-Noise" ratio becomes a verifiable on-chain metric.
- **Movement Powered**: Instant finality ensures interactions feel as fast as Web2.

Think of it as:
- **LinkedIn** with a built-in economic filter.
- **PolyMarket** for professional reputation.
- **OnlyFans** for professional access (without the stigma).

---

## 🏗️ Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     User Applications                        │
│  ┌──────────────────┐          ┌──────────────────┐        │
│  │  Next.js DApp    │          │ x402 Middleware  │        │
│  │  • Premium Feed   │          │  • Paywall Logic │        │
│  │  • Intent Manager │          │  • 402 Responses │        │
│  │  • Split Logic    │          │  • Verification  │        │
│  └──────────────────┘          └──────────────────┘        │
└────────────────────────┬────────────────────────────────────┘
                         │ Movement Wallet Adapter
                         ▼
┌─────────────────────────────────────────────────────────────┐
│                   Movement Network Layer                     │
│                 (Bardock Testnet)                           │
│                                                              │
│  ┌─────────────────────────────────────────────────┐       │
│  │             Intent Manager Module                │       │
│  │  • Route MOVE transfers                          │       │
│  │  • Execute 80/20 split logic                     │       │
│  │  • Emit events for x402 indexing                 │       │
│  └──────────────────┬───────────────────────────────┘       │
│                     │                                        │
│     ┌───────────────┼───────────────┐                       │
│     │               │               │                       │
│     ▼               ▼               ▼                       │
│  ┌────────┐  ┌────────────┐  ┌───────────┐                │
│  │  User  │  │  Platform  │  │  Interaction│                │
│  │  Wallet│  │    Vault   │  │    Log      │                │
│  │ (80%)  │  │    (20%)   │  │ (On-chain)  │                │
│  └────────┘  └────────────┘  └───────────┘                │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

---

## 🔧 Technical Specifications

### Core Components

1. **Movement Wallet Integration**: High-performance connectivity for Nightly, Petra, and Razor wallets.
2. **x402 Server**: A standalone Express server (`x402-server.ts`) implementing HTTP 402 "Payment Required" flows.
3. **Split Payment Hook**: `useMovement` hook for handling sequential transactions (user fee + platform fee) with nonce safety.
4. **Security Hardening**: Purged sensitive `.env` data from Git history using `git filter-repo`.

### Technology Stack

**Blockchain**
- Network: Movement Network (Bardock Testnet)
- SDK: `@aptos-labs/ts-sdk`
- Wallet: Aptos Wallet Adapter

**Frontend**
- Framework: Next.js 15 (App Router)
- CSS: Tailwind CSS 4
- Animations: Framer Motion
- UI: Radix UI + shadcn/ui

**Backend / Middleware**
- Server: Express (Custom x402 implementation)
- Database: Supabase
- Payment Protocol: x402plus
## 🗺️ Roadmap

### Phase 1: Spark MVP (Current)
- [x] **Universal Wallet Support**: Integrated Aptos Wallet Adapter for Nightly, Petra, and Razor wallets.
- [ ] **x402 Protocol Implementation**: (Paused) Established architecture for middleware but pending stable protocol support on Movement.
- [x] **Intent-Based Architecture**: Designed the core 80/20 revenue split logic for social interactions.
- [x] **Aesthetic Excellence**: Deployed a premium glassmorphic UI using Tailwind CSS 4 and Framer Motion.

### Phase 2: Protocol Orchestration (Q1 2026)
- [ ] **Native Move Contracts**: Transition from simple transfers to secure Move escrow modules for intents.
- [ ] **Advanced x402 Indexing**: Develop custom indexing for the Movement Bardock Testnet to reduce verification latency.
- [ ] **Reputation Engine**: Implementation of on-chain "Signal Scores" based on successful intent fulfillment.
- [ ] **Dynamic Pricing**: Allow users to set custom MOVE prices for their "intent invitations."

### Phase 3: Ecosystem & Content (Q2 2026)
- [ ] **Social Graph Integration**: Connect with existing Movement-based identity protocols.
- [ ] **Content Walls**: Extend x402 logic to gate specific developer logs, research papers, and premium posts.
- [ ] **Creator Dashboard**: Real-time analytics on earnings, intent volume, and networking reach.
- [ ] **SPARK SDK**: Enable other Movement developers to integrate SPARK intents into their own dApps.

### Phase 4: Scaling & Mainnet (Vision)
- [ ] **Mainnet Genesis**: Official launch on Movement Mainnet.
- [ ] **Governance Node**: Community-led decision making on protocol fees and ecosystem grants.
- [ ] **Mobile Portability**: Dedicated PWA/Mobile experience with native wallet deep-linking.
- [ ] **Cross-Chain Intents**: Extending SPARK's economic friction layer to other Aptos-compatible chains.

---

## 🚀 Quick Start

### For Users

1. **Connect**: Link your Nightly or Petra wallet on Movement Testnet.
2. **Browse**: Explore high-value professionals and creators.
3. **Spark**: Send an "Intent" with a MOVE payment to request an interaction.
4. **Earn**: Receive MOVE tokens when others connect with you.

### For Developers

```bash
# Clone repository
git clone https://github.com/mbcse/spark-movement
cd spark-movement

# Install dependencies
npm install

# Setup Environment Variables
# Create a .env file with:
# NEXT_PUBLIC_MOVEMENT_PAY_TO=your_wallet_address

# Start the x402 Verification Server
npm run server:x402

# Start development server
npm run dev
```

---

## 🎨 Premium Features

✅ **Glassmorphic UI**: Stunning dark-mode dashboard with vibrant gradients.  
✅ **Dynamic Social Feed**: Real-time updates on high-value interactions.  
✅ **Intent Dashboard**: Track your sent and received intents, and your MOVE earnings.  
✅ **80/20 Revenue Split**: Direct monetization for users, platform sustains through small fees.  

---

<div align="center">

**Built with ⚡ on Movement**

*Filtering the digital noise, one intent at a time.*

</div>
