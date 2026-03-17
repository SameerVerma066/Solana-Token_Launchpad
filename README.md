# Solana Token Launchpad

This project is a React + Vite web app that lets users connect a Solana wallet and create a new SPL token mint on Solana devnet.

## What the Project Does Right Now

- Connects a wallet using Solana Wallet Adapter UI.
- Uses the devnet RPC endpoint: https://api.devnet.solana.com.
- Accepts token form inputs for name, symbol, image URL, and initial supply.
- Creates a new mint account on-chain and initializes it as an SPL token mint.

## How It Works Internally

Current flow in the app:

1. User connects wallet from the top bar button.
2. On Create token click, the app validates required inputs and wallet connection.
3. It requests rent-exempt lamports for a mint account.
4. It generates a new keypair for the mint account.
5. It builds a transaction with:
   - SystemProgram.createAccount (creates the mint account)
   - createInitializeMint2Instruction (initializes mint with 8 decimals)
6. The mint keypair partially signs the transaction.
7. The connected wallet signs and sends the transaction.
8. The app logs the created mint address in the browser console.

Important current limitation:

- Name, symbol, image URL, and initial supply are captured in UI but are not yet written on-chain as metadata or minted supply. The current implementation initializes a mint account only.

## Tech Stack

- React 19
- Vite 7
- Solana Web3.js
- @solana/spl-token
- Solana Wallet Adapter packages
- vite-plugin-node-polyfills

## Prerequisites

- Node.js 18+ (Node.js 20 LTS recommended)
- npm
- A Solana wallet browser extension (for example Phantom)
- Devnet SOL in your wallet (for transaction fees and rent)

## Install and Run

From project root:

```bash
npm install
```

Start development server:

```bash
npm run dev
```

Build production bundle:

```bash
npm run build
```

Preview production build locally:

```bash
npm run preview
```

## Typical Local Setup Steps

1. Clone the repository.
2. Open the folder in VS Code.
3. Run npm install.
4. Run npm run dev.
5. Open the local URL shown in terminal (usually http://localhost:5173).
6. Connect wallet.
7. Use the form and click Create token.
8. Check the browser console for the created mint address.

## Troubleshooting

Dependency conflict while installing node polyfills:

- If you see a peer dependency error between Vite and vite-plugin-node-polyfills, make sure these stay compatible.
- This repo currently uses a compatible set:
  - vite: ^7.3.1
  - @vitejs/plugin-react: ^5.2.0
  - vite-plugin-node-polyfills: ^0.25.0

If node_modules is broken due to partial installs:

```bash
rm -rf node_modules package-lock.json
npm install
```

Changes will be updated shortly.
