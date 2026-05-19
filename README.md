# Call It

**Call it with your crew. Stake a few bucks.**

Private group predictions on Mezo testnet — bet Yes/No in **MUSD**, settle on-chain, powered by neubrutalist UI.

## Stack

- **Next.js 16** + Tailwind v4 (neubrutalism)
- **Convex** — rooms, calls, bet feed
- **Foundry** — `CallItEscrow.sol` on Mezo testnet (31611)
- **wagmi** + RainbowKit — wallet (MetaMask / injected)

## Quick start

```bash
npm install --legacy-peer-deps
npx convex dev          # terminal 1 — keep running
npm run dev             # terminal 2
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy smart contract

1. Get testnet BTC: [faucet.test.mezo.org](https://faucet.test.mezo.org/)
2. Add to `.env.local`:

```env
DEPLOYER_PRIVATE_KEY=0x...
MEZO_ADDRESS=0x7B7c000000000000000000000000000000000001
```

3. Deploy:

```bash
npm run contracts:deploy
```

4. Copy logged address into `.env.local`:

```env
NEXT_PUBLIC_ESCROW=0x...
NEXT_PUBLIC_MUSD=0x118917a40FAF1CD7a13dB0Ef56C86De7973Ac503
NEXT_PUBLIC_MEZO=0x7B7c000000000000000000000000000000000001
NEXT_PUBLIC_CHAIN_ID=31611
```

5. Sync Convex env (optional, for on-chain bet verification):

```bash
npx convex env set NEXT_PUBLIC_ESCROW 0xYourEscrow
npx convex env set NEXT_PUBLIC_RPC_URL https://rpc.test.mezo.org
```

6. Rebuild ABIs after contract changes:

```bash
npm run contracts:build
```

## Get MUSD (demo bets)

Borrow testnet MUSD on Mezo: [mezo.org/feature/borrow](https://mezo.org/feature/borrow)  
Minimum borrow is ~1,800 MUSD (one-time; reuse for demos).

Add Mezo Testnet to your wallet:

| Field | Value |
|-------|-------|
| RPC | `https://rpc.test.mezo.org` |
| Chain ID | `31611` |
| Symbol | BTC |

## Demo script (90s)

1. Connect wallet on Mezo testnet
2. **Start a room** → share `/room/{code}`
3. Host: **New call** → “Pizza before 8?”
4. Friends bet $1–$5 on Yes/No
5. Host: **Yes won** / **No won**
6. Show [explorer.test.mezo.org](https://explorer.test.mezo.org) txs

## MEZO integration

- UI badge when `MEZO.balanceOf ≥ 100`
- On-chain: 0% protocol fee on bets (vs 3%) when holder meets threshold

## Contracts

| Contract | Path |
|----------|------|
| `CallItEscrow` | [`contracts/src/CallItEscrow.sol`](contracts/src/CallItEscrow.sol) |
| Tests | `npm run contracts:test` |

## Project docs

- [PRD](docs/PRD.md)
- [Brand](docs/BRAND.md)

## Hackathon

Mezo Supernormal dApps — MUSD Track. Requires MUSD + MEZO + testnet demo.
