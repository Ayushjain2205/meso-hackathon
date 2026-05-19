# Product Requirements Document (PRD)

## Call It

**Brand / domain:** `call.it`  
**Version:** 2.0  
**Status:** Sprint-ready  
**Track:** Mezo Hackathon — Supernormal dApps (MUSD Track)  
**Build mode:** **One-day sprint** (last-day submission)  
**Last updated:** May 19, 2026

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [Problem & Opportunity](#2-problem--opportunity)
3. [Product Vision & Principles](#3-product-vision--principles)
4. [Goals & Success Metrics](#4-goals--success-metrics)
5. [Target Users & Personas](#5-target-users--personas)
6. [User Stories](#6-user-stories)
7. [Core User Flows](#7-core-user-flows)
8. [Feature Requirements](#8-feature-requirements)
9. [Mezo Integration (MUSD + MEZO)](#9-mezo-integration-musd--mezo)
10. [Technical Architecture](#10-technical-architecture)
11. [Data Model](#11-data-model)
12. [Smart Contract Specification](#12-smart-contract-specification)
13. [API & Convex Functions](#13-api--convex-functions)
14. [UI/UX Requirements](#14-uiux-requirements)
15. [Non-Functional Requirements](#15-non-functional-requirements)
16. [Security, Trust & Compliance](#16-security-trust--compliance)
17. [Analytics & Events](#17-analytics--events)
18. [Hackathon Submission Requirements](#18-hackathon-submission-requirements)
19. [One-Day Sprint Plan](#19-one-day-sprint-plan)
20. [Out of Scope](#20-out-of-scope)
21. [Risks & Mitigations](#21-risks--mitigations)
22. [Open Questions](#22-open-questions)
23. [Appendix](#23-appendix)

---

## 1. Executive Summary

**Call It** (`call.it`) is a private, group-chat-style prediction app where friends stake small amounts of **MUSD** (Bitcoin-backed stable dollars) on everyday questions — *“Call it: Jake’s late”*, *“Call it: we order dessert”*, *“Call it: Lakers win”* — without politics, charts, or crypto jargon.

Users see **dollars only** (`$3 on Yes`). Stakes and payouts settle on **Mezo testnet** via a minimal escrow contract. Rooms, questions, and live pot display live in **Convex**. **MEZO** appears as a lightweight perk (balance read → badge / fee discount) to satisfy hackathon dual-token requirements without blocking the core loop.

**Tagline:** *Call it with your crew. Stake a few bucks.*

**One-liner:** *Polymarket energy for your group chat — stable $ bets, zero crypto brain.*

**Sprint reality:** Ship one room → one prediction → bet → settle → payout in **~10 hours**. Everything else is post-submission.

---

## 2. Problem & Opportunity

### Problem

- Friends already say *“bet Jake’s late”* in chats; settlement is awkward (*“you owe me Venmo”*).
- Prediction markets target news/politics — wrong vibe, too much friction.
- Crypto apps expose wallets, gas, and volatility; normies bounce.

### Opportunity

- **MUSD** on Mezo = stable micro-stakes, Bitcoin-backed.
- **Private rooms** = host-resolved social bets, not a regulated exchange.
- **Verb brand:** *“Call it”* is how people already talk — product matches behavior.

---

## 3. Product Vision & Principles

### Vision

Make calling shots with friends as normal as sending a meme — settled in stable dollars users never think about as “crypto.”

### Design Principles

| Principle | Implementation |
|-----------|----------------|
| **Supernormal** | UI shows `$` only; chain under “Advanced” |
| **Private first** | `call.it/r/{code}` invite links only |
| **Stable stakes** | MUSD only for bets |
| **Trust but verify** | Chain = money; Convex = mirror after tx confirm |
| **Low ceremony** | One `approve`, then bet; settle pays winners in one tx |
| **Ship today** | Cut ruthlessly; demo path > feature count |

---

## 4. Goals & Success Metrics

### Sprint goals (today)

| Goal | Done when |
|------|-----------|
| Wallet on Mezo testnet | Connect + show MUSD balance |
| Core loop | Create room → bet Yes/No → host settles → winner paid |
| MUSD on-chain | `placeBet` + `settle` visible on explorer |
| MEZO integrated | Balance read → UI perk (badge or 0% fee) |
| Demo-ready | 3–5 wallets, 90s script, deployed URL |

### Hackathon submission

| Deliverable | Required |
|-------------|----------|
| Live URL | Vercel |
| Testnet contracts | `CallItEscrow` address in README |
| Demo video | 2–3 min |
| GitHub repo | App + contracts |

### Post-hackathon (ignore today)

Weekly retention, push notifications, sponsor pools, leaderboards.

---

## 5. Target Users & Personas

### Persona 1: The Host — “Sarah”

- Starts the room, adds the call (*“Jake late?”*)
- Settles who was right
- Not crypto-native

### Persona 2: The Friend — “Marcus”

- Joins via link, picks Yes/No, $1–$3
- Wants instant feedback, not a whitepaper

### Persona 3: The MEZO holder — “Dev” (demo only today)

- `balanceOf(MEZO) > 0` → gold check or “no fees”
- Proves MEZO integration to judges in one `readContract` call

---

## 6. User Stories

### Sprint (P0 — must ship today)

| ID | As a… | I want to… | So that… |
|----|-------|------------|----------|
| S-01 | Host | Create a room and share `call.it/r/{code}` | Friends can join |
| S-02 | Host | Add one Yes/No call with a close time | We have something to bet on |
| S-03 | Friend | Join and bet $1 / $3 / $5 on Yes or No | I’m in the pot |
| S-04 | Friend | See the pot update after bets | It feels real |
| S-05 | Host | Settle the call (Yes or No won) | Winners get MUSD |
| S-06 | Friend | Connect wallet on Mezo testnet | I can sign txs |
| S-07 | Anyone | See MEZO holder perk in UI | Hackathon MEZO box checked |

### Post-sprint (cut today)

| ID | Feature |
|----|---------|
| P-01 | Push notifications |
| P-02 | SponsorPool / boosted pots |
| P-03 | Pull-claim (separate claim tx) |
| P-04 | Refund if host ghosts |
| P-05 | Templates, leaderboard, multiple predictions |
| P-06 | veMEZO NFT reads |

---

## 7. Core User Flows

### 7.1 Host: Create room & call

```
Connect wallet → "Start a room" → Name + emoji
→ Share call.it/r/xK9m2
→ "New call" → Question + close time
→ [On first bet] chain prediction created OR host creates on-chain upfront
```

### 7.2 Friend: Join & bet

```
Open link → Connect → See open call
→ Tap Yes / No → $1 | $3 | $5
→ Approve MUSD (once) → placeBet tx
→ Pot updates (Convex + chain event)
```

### 7.3 Host: Settle (sprint: pay in one tx)

```
Close time passed (or host settles manually for demo)
→ "Yes won" / "No won" → settle tx
→ Escrow transfers MUSD to winners pro-rata (no separate claim step today)
```

### 7.4 MEZO perk (read-only)

```
On wallet connect → read MEZO balance
→ If ≥ threshold: show "MEZO · no fees" and pass 0 fee bps to contract
```

---

## 8. Feature Requirements

### 8.1 Sprint scope only

| Feature | Spec |
|---------|------|
| **Room** | Name, invite code, host address |
| **Call** (prediction) | Binary Yes/No, question text, `closesAt`, status |
| **Bet** | $1 / $3 / $5 chips; min $1 max $20 |
| **Pool** | Parimutuel; 3% fee (0% if MEZO holder) |
| **Settle** | Host-only; **pays winners inside `settle`** (simpler than pull-claim) |
| **Wallet** | Mezo Passport + testnet 31611 |
| **MEZO** | `balanceOf` read → fee discount + badge |

### 8.2 Rooms

| Requirement | Sprint |
|-------------|--------|
| Create room | ✅ Convex |
| Invite `call.it/r/{code}` | ✅ 6-char code |
| Member list | ✅ On join or first bet |
| Room feed | ✅ Single call OK for demo |

### 8.3 Calls (predictions)

| Requirement | Sprint |
|-------------|--------|
| Binary Yes/No | ✅ |
| Close time | ✅ (enforce on-chain or honor in demo) |
| questionHash on-chain | ✅ `keccak256(question)` |
| Multiple calls per room | ⚠️ If time; else 1 for demo |

### 8.4 Betting

| Requirement | Sprint |
|-------------|--------|
| Parimutuel payout | ✅ |
| One bet per user per call per side | ✅ (simplest) |
| Live pot | ✅ Convex cache from `BetPlaced` |

### 8.5 Settlement

| Requirement | Sprint |
|-------------|--------|
| Host `settle` | ✅ |
| Pay winners in `settle` loop | ✅ (max ~20 winners demo) |
| Refund | ❌ today |
| Pull `claim` | ❌ today |

---

## 9. Mezo Integration (MUSD + MEZO)

### 9.1 Network

| Env | Chain ID | RPC |
|-----|----------|-----|
| Testnet | **31611** | `https://rpc.test.mezo.org` |

**Gas:** testnet **BTC** from [faucet](https://faucet.test.mezo.org/).

### 9.2 MUSD (required)

| Item | Value |
|------|-------|
| Testnet | `0x118917a40FAF1CD7a13dB0Ef56C86De7973Ac503` |
| Usage | All stakes + payouts |
| Get test MUSD | [Borrow on Mezo](https://mezo.org/feature/borrow) (borrow once, reuse for demo wallets) |

### 9.3 MEZO (required — minimal sprint)

| Integration | Sprint implementation |
|-------------|----------------------|
| **Fee discount** | If `MEZO.balanceOf(user) ≥ 100e18` → `feeBps = 0` else `300` |
| **Badge** | “MEZO” pill on profile / host row |
| **SponsorPool contract** | ❌ cut — explain in README as v2 |

### 9.4 Wallet

```bash
npm install @mezo-org/passport @rainbow-me/rainbowkit wagmi viem@2.x @tanstack/react-query
```

`initialChain={mezoTestnet}` · chainId `31611`

---

## 10. Technical Architecture

```
┌──────────────────────────────────────────┐
│  Next.js (call.it) + Mezo Passport       │
└────────────┬─────────────────┬───────────┘
             │                 │
             ▼                 ▼
      Mezo testnet         Convex
      CallItEscrow         rooms, calls, bets cache
      MUSD + MEZO read
```

| Layer | Tech |
|-------|------|
| Frontend | Next.js 15, Tailwind, shadcn |
| Wallet | @mezo-org/passport, wagmi, viem |
| DB | Convex |
| Contracts | Foundry, one `CallItEscrow.sol` |
| Deploy | Vercel + explorer.test.mezo.org |

**Source of truth:** stakes/payouts on-chain; Convex updated only after `bets.confirm` verifies tx receipt.

---

## 11. Data Model

### 11.1 Convex (sprint tables)

**`rooms`**

| Field | Type |
|-------|------|
| `name` | string |
| `inviteCode` | string (index) |
| `hostAddress` | string |
| `emoji` | string? |
| `createdAt` | number |

**`calls`** (predictions)

| Field | Type |
|-------|------|
| `roomId` | Id |
| `chainCallId` | number |
| `question` | string |
| `questionHash` | string |
| `closesAt` | number |
| `status` | open \| settled |
| `winningSide` | number? |
| `yesPoolWei` | string |
| `noPoolWei` | string |

**`bets`**

| Field | Type |
|-------|------|
| `callId` | Id |
| `userAddress` | string |
| `side` | 0 \| 1 |
| `amountWei` | string |
| `txHash` | string (unique) |

### 11.2 On-chain

See §12.

---

## 12. Smart Contract Specification

### 12.1 `CallItEscrow` (single file, sprint)

#### Constants

| Name | Sprint value |
|------|----------------|
| `PROTOCOL_FEE_BPS` | 300 (0 if bettor has MEZO perk*) |
| `MIN_BET` | 1e18 |
| `MAX_BET` | 20e18 |

\*Perk: contract accepts `hasMezoPerk` bool from frontend OR reads `IMEZO.balanceOf(msg.sender)` if address configured at deploy.

#### Core functions

| Function | Notes |
|----------|-------|
| `createCall(bytes32 questionHash, uint64 closesAt)` | Returns `callId`; host = `msg.sender` |
| `placeBet(uint256 id, uint8 side, uint256 amount)` | `MUSD.transferFrom` |
| `settle(uint256 id, uint8 winningSide)` | Host only; **transfer to each winner in loop** |

#### Events

```solidity
event CallCreated(uint256 indexed id, address indexed host, bytes32 questionHash, uint64 closesAt);
event BetPlaced(uint256 indexed id, address indexed user, uint8 side, uint256 amount);
event Settled(uint256 indexed id, uint8 winningSide);
```

#### Settlement math

```
totalPot = yesPool + noPool
fee = totalPot * feeBps / 10000
winnerPool = totalPot - fee
payout[user] = winnerPool * stake[user][winningSide] / pool[winningSide]
```

**Sprint limit:** cap participants per call at **20** to avoid gas grief on `settle`.

### 12.2 `SponsorPool`

**Deferred post-sprint.** README lists as roadmap item for MEZO staking narrative.

---

## 13. API & Convex Functions

### Sprint only

| Function | Type | Purpose |
|----------|------|---------|
| `rooms.create` | mutation | New room + invite code |
| `rooms.getByInvite` | query | Room + active call |
| `calls.create` | mutation | Off-chain metadata |
| `bets.confirm` | action | Verify tx → insert bet, bump pools |
| `members.join` | mutation | Track wallet in room |

**Skip today:** cron reconcile, push schedulers, `listForUser`, sponsor tables.

### Verify bet (action sketch)

```typescript
// 1. getTransactionReceipt(txHash) on Mezo RPC
// 2. parse BetPlaced from CallItEscrow
// 3. internal mutation if valid
```

---

## 14. UI/UX Requirements

### Brand & visuals

**Full spec:** [`docs/BRAND.md`](./BRAND.md)

| Element | Value |
|---------|-------|
| **Name** | Call It |
| **Domain** | call.it |
| **Tagline** | Call it with your crew. Stake a few bucks. |
| **Style** | Flat **neubrutalism** — 3px ink borders, hard `4px 4px 0` shadows, no gradients |
| **Display font** | Archivo Black |
| **UI font** | Space Grotesk |
| **Palette** | `paper` bg · `pop-coral` CTA · `pop-yellow` pot · `pop-lime` Yes · `pop-pink` No |
| **CTA** | “Start a room” / “Join with code” |
| **Action copy** | “Call it: {question}” not “Create prediction” |

### Sprint screens (5)

1. **Landing** — logo, tagline, Connect, Start / Join
2. **Room** — call card, pot, Yes/No
3. **Bet sheet** — amount chips, confirm
4. **Settle** (host) — Yes won / No won
5. **Result** — winner amount + explorer link

### Visual

- Clean, warm, mobile-first (not DeFi dark)
- Green = Yes, coral = No
- Show `$4.20` never `4.2 MUSD`

---

## 15. Non-Functional Requirements

| Category | Sprint bar |
|----------|------------|
| Performance | Good enough for 5 concurrent demo users |
| Browser | Chrome + Safari mobile |
| Security | Verify txs; no keys on server |
| Uptime | Works for live demo + judges |

---

## 16. Security, Trust & Compliance

- **Host resolves** — UI: *“Only call it with people you trust.”*
- **Testnet only** for submission
- **Stake cap** $20 · private rooms
- **Sprint checklist:** ReentrancyGuard, SafeERC20, host-only settle

---

## 17. Analytics & Events

**Skip today** except console logs. Optional: one `bet_placed` event if zero-config.

---

## 18. Hackathon Submission Requirements

| Requirement | How Call It satisfies |
|-------------|----------------------|
| **MUSD** | All bets/payouts |
| **MEZO** | Balance read → fee + badge |
| **Testnet** | 31611, verified `CallItEscrow` |
| **Demo** | Live group bet |

### 90-second demo script

1. *“We’re Call It — call it with your crew.”*
2. Host creates room → QR `call.it/r/…`
3. One call: *“Pizza before 8?”*
4. 3 phones bet $1 Yes/No
5. Host settles → winners show balance
6. Flash MEZO badge + explorer tx

### README must include

- Faucet + borrow MUSD steps
- Contract address
- Pre-funded demo wallet note (if used)

---

## 19. One-Day Sprint Plan

### Hour-by-hour

| Hour | Block | Output |
|------|-------|--------|
| **0–1** | Setup | Repo, Convex project, Foundry, env vars, Passport connect shell |
| **1–3** | Contracts | `CallItEscrow`: createCall, placeBet, settle · deploy testnet · cast test |
| **3–5** | Bet flow | Approve + placeBet from UI · `bets.confirm` action |
| **5–7** | Room UI | Create/join room · call card · pot display |
| **7–8** | Settle | Host settle · winner UI · explorer links |
| **8–9** | MEZO | `balanceOf` read · fee bypass · badge |
| **9–10** | Ship | Vercel deploy · README · record demo video · submit |

### If behind schedule — cut order

1. ❌ Second call in room  
2. ❌ MEZO fee logic (keep badge only)  
3. ❌ Convex (use React state — **only if desperate**)  
4. ❌ Never cut: wallet + MUSD bet + settle on explorer  

### Definition of done

- [ ] 3 wallets placed bets on testnet  
- [ ] Host settled; winner MUSD balance increased  
- [ ] MEZO visible in UI  
- [ ] URL live · README · video uploaded  

---

## 20. Out of Scope

### Cut for sprint (explicit)

- SponsorPool, push notifications, refund, pull-claim
- Multiple calls, templates, leaderboard, PWA
- Public discovery, oracles, mainnet
- x402, analytics, hourly reconcile cron

### Post-sprint roadmap

- `claim()` for large rooms
- Sponsor pool (MEZO stakers boost pots)
- Refund after 24h host no-show
- Prediction templates + room history

---

## 21. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| No time | Hour plan above; cut list |
| No testnet MUSD | Borrow once beforehand; fund 3 demo wallets |
| `settle` gas | Cap 20 bettors; pay in one tx |
| Convex slow | Schema minimal; skip reconcile |
| Wrong network | Hardcode chainId 31611 in wagmi |

---

## 22. Open Questions

| # | Question | Sprint decision |
|---|----------|-----------------|
| OQ-1 | Testnet MEZO address? | Discord / contracts reference — block 8–9h |
| OQ-2 | MEZO threshold for perk? | **100 MEZO** default |
| OQ-3 | Multiple bets same side? | **No** — one bet per user per call |
| OQ-4 | Product name? | ✅ **Call It** · `call.it` |
| OQ-5 | Settle before close? | **Allow for demo**; enforce on-chain if trivial |
| OQ-6 | `createCall` on-chain when? | **First bet** or host button — whichever is faster to ship |

---

## 23. Appendix

### A. Glossary

| Term | Definition |
|------|------------|
| **Call** | A Yes/No question friends bet on (aka prediction) |
| **Call It** | Product brand; verb = make a prediction |
| **MUSD** | Bitcoin-backed USD stablecoin on Mezo |
| **MEZO** | Mezo token; sprint = read-only perks |

### B. Environment variables

```env
NEXT_PUBLIC_APP_NAME=Call It
NEXT_PUBLIC_CHAIN_ID=31611
NEXT_PUBLIC_RPC_URL=https://rpc.test.mezo.org
NEXT_PUBLIC_MUSD=0x118917a40FAF1CD7a13dB0Ef56C86De7973Ac503
NEXT_PUBLIC_MEZO=<TBD>
NEXT_PUBLIC_ESCROW=<deploy today>
CONVEX_DEPLOYMENT=<convex dashboard>
```

### C. References

- [Mezo Developer Getting Started](https://mezo.org/docs/developers/getting-started/)
- [MUSD Development Guide](https://mezo.org/docs/developers/musd/)
- [Mezo Hackathon Blog](https://mezo.org/blog/the-mezo-hackathon-is-back/)
- [Convex Docs](https://docs.convex.dev/)

### D. Document history

| Version | Date | Changes |
|---------|------|---------|
| 1.0 | 2026-05-19 | Initial PRD (Prediction Dinner, 6-week plan) |
| 2.0 | 2026-05-19 | **Call It** branding, one-day sprint scope, cut claim/sponsor/refund |

---

*End of PRD*
