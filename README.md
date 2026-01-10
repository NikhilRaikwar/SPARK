# ⚡ SPARK: Intent-Based Social Platform on Movement Network

📌 **PROJECT STATUS: UNDER ACTIVE DEVELOPMENT**

⚠️ **Important Note**: This project is currently under build due to insufficient documentation and tooling for x402 payment integration on Movement Network. We're submitting an MVP showcase that demonstrates the complete vision, with production-ready architecture for x402 integration once protocol support stabilizes on Movement Testnet.

---

**SPARK** is a premium social and networking platform built on the **Movement Network**. It utilizes a unique "Intent-Based" matching system powered by the **x402 Payment Protocol**, ensuring every interaction is genuine and high-value.

---

## 📝 Submission Details

### **Overview**
Spark solves the problem of "interaction noise" in digital networking. By combining on-chain intent verification with a premium AI-assisted user experience, Spark ensures that matches are backed by genuine interest. Every 'Intent' sent requires a small MOVE token payment, which is split between the recipient and the platform.

### **What We've Built**
- **Movement Network Integration**: Full support for Movement Bardock Testnet, including native MOVE token transfers and wallet connectivity (Nightly, Petra, etc.).
- **x402 Paywall Verification**: Implemented a standalone Express server (`x402-server.ts`) using `x402plus` middleware to protect premium content via HTTP 402 responses.
- **Revenue Split (80/20)**: Engineered an on-chain fee mechanism where **80% of intent fees go directly to the user** and **20% are retained as platform fees**.
- **Secure Architecture**: 
  - Purged sensitive `.env` data from Git history using `git filter-branch`.
  - Implemented sequential transaction processing to handle nonces/sequence numbers correctly across the split-payment flow.
- **Modern UX/UI**: A glassmorphic, mobile-first design using Next.js 15, Tailwind CSS 4, and Framer Motion.

### **The Process**
1. **Foundation**: Forked the Movement Connect Wallet template and customized it for a social use case.
2. **Payment Layer**: Integrated the `x402` protocol to gate premium features.
3. **Logic Refinement**: Developed a custom hook `useMovement` to abstract complex wallet interactions and ensure transactions hit the Movement RPC instead of defaulting to Aptos Labs.
4. **Security Cleanup**: Identified and removed leaked credentials from the repository history to ensure a clean submission.

---

## ✨ Features

- **🔌 Multi-Wallet Support**: Connect via Petra, Nightly, or any AIP-62 compatible wallet.
- **💸 Intent Split-Payments**: 80% to user, 20% to platform fee.
- **🛡️ x402 Security**: API-level paywalls for premium content.
- **🎨 Premium UI**: Dark mode, vibrant gradients, and smooth animations.
- **📱 Responsive**: Optimized for both desktop and mobile web.

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A Movement Network wallet (Nightly recommended)
- Some test MOVE tokens ([Faucet](https://faucet.movementnetwork.xyz/))

### Installation
1. Install dependencies:
   ```bash
   npm install
   ```

2. Setup Environment Variables:
   Create a `.env` file with:
   ```env
   NEXT_PUBLIC_MOVEMENT_PAY_TO=your_wallet_address
   PORT=4402
   ```

3. Start the x402 Server:
   ```bash
   npm run server:x402
   ```

4. Start the Frontend:
   ```bash
   npm run dev
   ```

---

## 🔧 Technical Stack
- **Frontend**: Next.js 15 (App Router), React 19
- **On-chain**: Aptos TS SDK, Movement Testnet
- **Styling**: Tailwind CSS 4, Framer Motion, shadcn/ui
- **Middleware**: Express, x402plus, CORS

---

## 📄 License
Licensed under the MIT License.
