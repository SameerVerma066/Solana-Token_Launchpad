# Solana Token Launchpad

This project is a React + Vite web app that lets users connect a Solana wallet and create a new Token-2022 mint on Solana devnet with metadata and initial supply.

## What the Project Does Right Now

- Connects a wallet using Solana Wallet Adapter UI.
- Uses Solana devnet RPC.
- Accepts token form inputs for name, symbol, image URL, and initial supply.
- Creates a new Token-2022 mint account on-chain.
- Attaches on-chain metadata during mint creation.
- Creates the creator's associated token account for the new mint.
- Mints the initial supply into that associated token account.

## Updated Internal Flow

Current create-token flow in the app:

1. User connects wallet from the top bar button.
2. On Create token click, the app validates wallet connection and required inputs.
3. It generates a new mint keypair.
4. It builds metadata payload from form values.
5. It computes required mint + metadata account space.
6. It requests rent-exempt lamports for that full space.
7. It derives the creator ATA for the new mint.
8. It builds one transaction containing all setup and mint instructions.
9. The mint keypair partially signs the transaction.
10. The connected wallet signs and sends it.
11. The app confirms the signature and logs mint address and tx signature.

## How Metadata Was Added

The app now uses Token-2022 metadata pointer + metadata initialization in the same transaction.

### 1. Use Token-2022 and Metadata Libraries

The implementation imports:

- TOKEN_2022_PROGRAM_ID and Token-2022 instruction builders from @solana/spl-token
- createInitializeInstruction and pack from @solana/spl-token-metadata

This is required because classic SPL Token program does not support Token-2022 metadata extensions.

### 2. Build Metadata Object from UI

The metadata payload includes:

- mint: new mint public key
- name: value from Name input
- symbol: value from Symbol input
- uri: value from Image URL input
- additionalMetadata: empty list

Note: uri should ideally point to a JSON metadata file. Right now the field accepts an image URL for convenience.

### 3. Allocate Space for Extension + Metadata

The app calculates:

- mintLen using getMintLen with ExtensionType.MetadataPointer
- metadataLen using TYPE_SIZE + LENGTH_SIZE + pack(metadata).length
- total space as mintLen + metadataLen

Then it fetches rent exemption lamports for that total space.

### 4. Add Metadata Instructions

The transaction includes these metadata-related steps:

1. createInitializeMetadataPointerInstruction
2. createInitializeInstruction from @solana/spl-token-metadata

This links and writes metadata during mint creation.

### 5. Keep Program ID Consistent

Every token instruction uses TOKEN_2022_PROGRAM_ID, including:

- createAccount programId
- metadata pointer init
- mint init
- metadata init
- ATA creation
- mintTo

Using mixed token program IDs would fail.

## Mint and Initial Supply Logic

After metadata setup, the app:

1. Initializes mint with decimals = 9.
2. Creates creator ATA for the new mint.
3. Converts initial supply to base units:
	 - amount = floor(initialSupply * 10^decimals)
4. Mints that amount to ATA in the same transaction.

## Tech Stack

- React 19
- Vite 7
- Solana Web3.js
- @solana/spl-token
- @solana/spl-token-metadata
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
7. Fill Name, Symbol, Image URL, and Initial Supply.
8. Click Create token.
9. Check browser console for mint address and transaction signature.

## Troubleshooting

Dependency conflict while installing node polyfills:

- If you see a peer dependency error between Vite and vite-plugin-node-polyfills, keep package versions compatible.
- This repo currently uses a compatible set:
	- vite: ^7.3.1
	- @vitejs/plugin-react: ^5.2.0
	- vite-plugin-node-polyfills: ^0.25.0

If node_modules is broken due to partial installs:

```bash
rm -rf node_modules package-lock.json
npm install
```

## Next Improvements (would need suggestions on how to implement these)

- Store form values in React state instead of document.getElementById.
- Accept a proper metadata JSON URI instead of raw image URL.
- Add success UI showing mint address and transaction link.
- Add network selector and optional mainnet safeguards.