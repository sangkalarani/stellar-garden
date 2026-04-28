<div align="center">

# Stellar Garden 🌸

**Grow on-chain flowers in a cosmic garden — every seed, every drop of water, recorded on Stellar.**

A dApp on Stellar's Soroban smart contract platform. Connect your Freighter wallet, plant a seed, water it, and watch it bloom through four phases. All state transitions are enforced by a Rust smart contract deployed on **Stellar Mainnet**.

🌐 **Live demo:** [stellar-garden-qccjld08f-niamwildan04-8942s-projects.vercel.app](https://stellar-garden-qccjld08f-niamwildan04-8942s-projects.vercel.app/)

[![Live](https://img.shields.io/badge/demo-live-22c55e?style=flat-square)](https://stellar-garden-qccjld08f-niamwildan04-8942s-projects.vercel.app/)
[![Network](https://img.shields.io/badge/network-Stellar%20Mainnet-6C5CE7?style=flat-square)](https://stellar.expert/explorer/public)
[![Contract](https://img.shields.io/badge/contract-live-22c55e?style=flat-square)](https://stellar.expert/explorer/public/contract/CCRBOPEQVSGGY7TMUTG2YNWQEVLAPI4HNJDXI3MX756IODMNQFP5ILHP)
[![SDK](https://img.shields.io/badge/stellar--sdk-15.0.1-blue?style=flat-square)](https://github.com/stellar/js-stellar-sdk)
[![Soroban](https://img.shields.io/badge/soroban--sdk-25.3.1-orange?style=flat-square)](https://crates.io/crates/soroban-sdk)
[![License](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)](#license)

🌰 → 🌱 → 🌿 → 🌸

</div>

---

## Table of Contents

- [What is this?](#what-is-this)
- [Live deployment](#live-deployment)
- [Architecture](#architecture)
- [Features](#features)
- [Quick start](#quick-start)
- [Game mechanics](#game-mechanics)
- [Smart contract](#smart-contract)
- [Frontend](#frontend)
- [Project structure](#project-structure)
- [Development workflow](#development-workflow)
- [Deploying the frontend](#deploying-the-frontend-vercel)
- [Mainnet migration](#mainnet-migration)
- [Troubleshooting](#troubleshooting)
- [License](#license)

---

## What is this?

Stellar Garden is a minimal demonstration of a full-stack Stellar dApp:

- A **Rust smart contract** (`soroban-sdk`) that manages per-user flower state with persistent on-chain storage, TTL extension, and event emission.
- A **React + Vite frontend** that communicates with the contract over Soroban RPC, signs transactions with Freighter, and renders a cosmic garden UI.

Every action — planting, watering, resetting — is a real Stellar transaction signed by your wallet. The contract itself enforces all game rules (you can't plant twice, you can't water a bloomed flower, etc.), so the frontend is purely a presentation layer.

## Live deployment

| | |
|---|---|
| **App** | [stellar-garden-qccjld08f-niamwildan04-8942s-projects.vercel.app](https://stellar-garden-qccjld08f-niamwildan04-8942s-projects.vercel.app/) |
| **Contract ID** | `CCRBOPEQVSGGY7TMUTG2YNWQEVLAPI4HNJDXI3MX756IODMNQFP5ILHP` |
| **Network** | Stellar Mainnet (Public) |
| **WASM hash** | `ebeb76aa42be7054530db81edcf9f38f5f2363c9c30f35f99ae32b95972bbf47` |
| **Explorer** | [stellar.expert/…ILHP](https://stellar.expert/explorer/public/contract/CCRBOPEQVSGGY7TMUTG2YNWQEVLAPI4HNJDXI3MX756IODMNQFP5ILHP) |
| **Soroban Lab** | [lab.stellar.org/r/mainnet/contract/…ILHP](https://lab.stellar.org/r/mainnet/contract/CCRBOPEQVSGGY7TMUTG2YNWQEVLAPI4HNJDXI3MX756IODMNQFP5ILHP) |

> Previous testnet deployment: `CB4VSIYAJRXY6DK6ACDDXM6D54IN7LZ5A35NDYSVTH66ESNZ43SECVFH` ([explorer](https://stellar.expert/explorer/testnet/contract/CB4VSIYAJRXY6DK6ACDDXM6D54IN7LZ5A35NDYSVTH66ESNZ43SECVFH)).

## Architecture

```
┌──────────────────────────────────────┐
│  Frontend (Vite + React)             │
│  • Freighter wallet integration      │
│  • Cosmic starfield UI               │
│  • Signs tx via @stellar/stellar-sdk │
└──────────────────┬───────────────────┘
                   │ Soroban RPC
                   ▼
┌──────────────────────────────────────┐
│  Soroban Smart Contract (Rust)       │
│  • plant()        • reset()          │
│  • water()        • get_flower()     │
│                   • total_planted()  │
│  Deployed on Stellar Testnet         │
└──────────────────────────────────────┘
```

## Features

- **Fully on-chain state.** The `Flower` struct lives in Soroban persistent storage, one per user address. Reloading the page, switching browsers, or sending the link to a friend always reflects the same chain state.
- **Animated cosmic UI.** Twinkling starfield, drifting nebula, shooting stars, a glowing flower orb with counter-rotating orbital rings, and a petal shower on full bloom.
- **Four-phase growth** enforced by the contract: Seed → Sprout → Bud → Bloom.
- **TTL management.** The contract extends persistent storage TTL on every write so flowers don't expire prematurely.
- **Event emission.** `plant`, `water`, and `reset` each emit a Soroban event with the user's address — ready to index.
- **Type-safe, version-agnostic.** Contract logic covered by 6 unit tests; frontend and contract share a single source of truth for phase names and water thresholds.
- **Vercel-ready.** Static SPA build, no server required.

## Quick start

### Prerequisites

- **Node.js** 18+
- **Freighter** browser extension — [freighter.app](https://www.freighter.app/) — set to **Testnet**
- *(Only if you want to modify/redeploy the contract)* **Rust** + **Stellar CLI**:

  ```bash
  curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
  rustup target add wasm32v1-none
  cargo install stellar-cli --features opt
  ```

### Run the frontend against the live contract

```bash
npm install
npm run dev
# open http://localhost:5173
```

That's it. The repo is preconfigured to talk to the deployed testnet contract, so you can start planting immediately once you connect Freighter.

## Game mechanics

| Phase | Emoji | Waters to unlock |
|-------|:-----:|:----------------:|
| Seed    | 🌰 | 0 (initial) |
| Sprout  | 🌱 | 2 |
| Bud     | 🌿 | 4 |
| Bloom   | 🌸 | 6 |

- Each water is a signed transaction on testnet.
- You can only grow one flower at a time per address.
- Reset your flower to plant a new one (old state is wiped from storage).
- A bloomed flower cannot be watered further — it's permanent on-chain.

## Smart contract

Located in `contracts/stellar-garden/`.

### Types

```rust
enum Phase { Seed, Sprout, Bud, Bloom }

struct Flower {
    phase:        Phase,
    waters:       u32,
    planted_at:   u64,  // ledger timestamp (seconds)
    last_watered: u64,
}
```

### Methods

| Method | Auth | Returns | Description |
|---|---|---|---|
| `plant(user)` | `user.require_auth()` | `Flower` | Creates a new flower in `Seed` phase. Panics if the user already has one. |
| `water(user)` | `user.require_auth()` | `Flower` | Increments waters; advances phase every 2 waters. Panics on `Bloom`. |
| `reset(user)` | `user.require_auth()` | `()` | Removes the user's flower from storage. |
| `get_flower(user)` | — | `Option<Flower>` | Read-only. |
| `total_planted()` | — | `u32` | Read-only. Global counter in instance storage. |

### Storage

- `Persistent` — per-user `Flower` entries, TTL extended on every write (~7 days).
- `Instance` — global `total_planted` counter.

### Events

```
("plant", user: Address)
("water", user: Address)
("reset", user: Address)
```

### Running unit tests

```bash
cd contracts/stellar-garden
cargo test
```

```
running 6 tests
test test::test_plant_flower ... ok
test test::test_cannot_plant_twice ... ok
test test::test_total_planted_counter ... ok
test test::test_reset_and_replant ... ok
test test::test_water_and_phase_progression ... ok
test test::test_cannot_water_bloom ... ok
```

## Frontend

Located in `src/`.

### Tech stack

- **Vite 5** + React 18 (SPA)
- **`@stellar/stellar-sdk`** v15 — Soroban RPC client (`rpc.Server`), `TransactionBuilder`, `Contract`, `scValToNative`
- **`@stellar/freighter-api`** v6 — wallet connection and signing
- **Plain CSS** (no Tailwind) — a single `styles.css` with CSS custom properties for phase-themed colors and animations
- **Fonts** — Playfair Display (display), DM Sans (body), JetBrains Mono (addresses)

### Cosmic theme

- Layered starfield with twinkle, drift, and occasional shooting stars
- Nebula gradient that slowly pans
- Flower orb with three orbital rings (two counter-rotating), a pulsing halo, and two glowing bodies on orbit paths
- Constellation-style phase timeline
- Petal shower on full bloom
- Glass-morphism surfaces with backdrop blur

### Interaction flow

1. User clicks **Connect Wallet** → Freighter prompts for access.
2. **Plant a Seed** → builds a `plant(user)` Soroban call, simulates via RPC, asks Freighter to sign, submits, polls for inclusion, re-reads the flower.
3. **Water** → same pattern with `water(user)`.
4. **Reset** → same with `reset(user)`.

All reads (`get_flower`) are done via `simulateTransaction` — no signing, no fee.

## Project structure

```
stellar-garden/
├── contracts/
│   └── stellar-garden/
│       ├── Cargo.toml
│       └── src/
│           ├── lib.rs                  # contract logic
│           └── test.rs                 # 6 unit tests
├── src/
│   ├── main.jsx                        # entry point
│   ├── App.jsx                         # orchestrator
│   ├── stellar.js                      # Soroban RPC + Freighter integration
│   ├── constants.js                    # phases + flower visuals
│   ├── styles.css                      # cosmic theme + animations
│   └── components/
│       ├── StarfieldBackground.jsx
│       ├── FlowerOrb.jsx
│       ├── PhaseProgress.jsx
│       ├── ActionButtons.jsx
│       ├── WalletBar.jsx
│       ├── ConnectScreen.jsx
│       ├── EmptyGarden.jsx
│       ├── OnChainPanel.jsx
│       ├── BloomCelebration.jsx
│       ├── Toast.jsx
│       └── WaterDrop.jsx
├── index.html
├── package.json
├── vite.config.js
├── CLAUDE.md                           # design spec
└── README.md
```

## Development workflow

### Frontend

```bash
npm install         # install deps
npm run dev         # start dev server on :5173
npm run build       # production build → dist/
npm run preview     # serve the production build locally
```

### Contract

```bash
cd contracts/stellar-garden

cargo test                           # run unit tests
stellar contract build               # produces target/wasm32v1-none/release/stellar_garden.wasm
```

### Redeploy

1. Make sure you have a funded testnet identity:
   ```bash
   stellar keys generate deployer --network testnet --fund
   stellar keys address deployer
   ```

2. Build and deploy:
   ```bash
   cd contracts/stellar-garden
   stellar contract build
   stellar contract deploy \
     --wasm target/wasm32v1-none/release/stellar_garden.wasm \
     --source-account deployer \
     --network testnet \
     --alias stellar-garden
   ```

3. Copy the printed `C…` contract ID into `src/stellar.js`:
   ```js
   export const CONTRACT_ID = 'C...your-new-id...';
   ```

### Invoking the contract from the CLI

```bash
# read-only
stellar contract invoke \
  --id stellar-garden \
  --source-account deployer \
  --network testnet \
  -- get_flower --user <USER_ADDRESS>

# write
stellar contract invoke \
  --id stellar-garden \
  --source-account deployer \
  --network testnet \
  --send=yes \
  -- plant --user <USER_ADDRESS>
```

## Deploying the frontend (Vercel)

```bash
npx vercel
```

Vercel auto-detects Vite and builds as a static SPA. No configuration needed. The app is 100% client-side — no server, no API routes.

For CI/CD, just connect the GitHub repo in the Vercel dashboard and every push to `main` auto-deploys.

## Mainnet migration

When you're ready to go live:

1. Deploy the contract to mainnet:
   ```bash
   stellar network add --global mainnet \
     --rpc-url https://mainnet.sorobanrpc.com \
     --network-passphrase "Public Global Stellar Network ; September 2015"

   stellar contract deploy \
     --wasm target/wasm32v1-none/release/stellar_garden.wasm \
     --source-account <mainnet-deployer> \
     --network mainnet
   ```

2. Update `src/stellar.js`:
   ```js
   export const CONTRACT_ID = 'C...mainnet-id...';
   export const NETWORK_PASSPHRASE = Networks.PUBLIC;
   export const SOROBAN_RPC_URL = 'https://mainnet.sorobanrpc.com';
   ```

3. Users point Freighter to **Public** network.

No contract source changes needed.

## Troubleshooting

**"Freighter Wallet Required" keeps showing.**
Make sure the extension is installed, the tab was refreshed after install, and Freighter is unlocked. The app also requires network = Testnet.

**"Simulation failed" on plant/water.**
Your wallet's testnet account may not be funded. Hit [Friendbot](https://friendbot.stellar.org/?addr=YOUR_ADDRESS) with your public key.

**Transactions succeed on CLI but fail in the browser.**
Check that Freighter is set to **Testnet**, not Mainnet or Futurenet. The UI will happily sign for the wrong network and then fail at submit.

**I redeployed the contract but the UI still talks to the old one.**
Update `CONTRACT_ID` in `src/stellar.js` and rebuild. It's hardcoded, not read from the chain.

**Contract storage expired.**
Persistent storage entries have a TTL. The contract auto-extends on every write. If a flower entry expires after long inactivity, just plant a new one — Soroban will tell you the entry is archived and you can restore or replace it.

## License

MIT — use it, remix it, grow your own garden.

---

<div align="center">

Built on Stellar Mainnet · Made with ❤️ and Soroban

</div>
