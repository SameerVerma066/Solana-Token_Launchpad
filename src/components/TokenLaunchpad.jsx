import {
  TOKEN_2022_PROGRAM_ID,
  ExtensionType,
  TYPE_SIZE,
  LENGTH_SIZE,
  getMintLen,
  createInitializeMetadataPointerInstruction,
  createInitializeMintInstruction,
  getAssociatedTokenAddressSync,
  createAssociatedTokenAccountInstruction,
  createMintToInstruction,
} from "@solana/spl-token";
import { createInitializeInstruction, pack } from "@solana/spl-token-metadata";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, SystemProgram, Transaction } from "@solana/web3.js";
import { useMemo, useState } from "react";
export function TokenLaunchpad() {
    const wallet = useWallet();
    const { connection } = useConnection();
    const [error, setError] = useState("");

    const canCreate = useMemo(() => {
        return Boolean(wallet.connected && wallet.publicKey);
    }, [wallet.connected, wallet.publicKey]);

    async function createToken() {
        setError("");

        if (!wallet.publicKey) {
            setError("Please connect your wallet");
            return;
        }

        const nameEl = document.getElementById("name");
        const symbolEl = document.getElementById("symbol");
        const imageEl = document.getElementById("image");
        const initialSupplyEl = document.getElementById("initialSupply");

        if (!nameEl || !symbolEl || !imageEl || !initialSupplyEl) {
            setError("Form inputs not found. Refresh and try again.");
            return;
        }

        const name = nameEl.value.trim();
        const symbol = symbolEl.value.trim();
        const image = imageEl.value.trim();
        const initialSupply = initialSupplyEl.value.trim();

        if (!name || !symbol || !image || !initialSupply) {
            setError("Fill out all fields first.");
            return;
        }

        const supplyNumber = Number(initialSupply);
        if (!Number.isFinite(supplyNumber) || supplyNumber <= 0) {
            setError("Initial Supply must be a valid number greater than 0.");
            return;
        }

        try {
            const decimals = 9;
            const mintKeypair = Keypair.generate();

            const metadata = {
                mint: mintKeypair.publicKey,
                name,
                symbol,
                uri: image,
                additionalMetadata: [],
            };

            const mintLen = getMintLen([ExtensionType.MetadataPointer]);
            const metadataLen = TYPE_SIZE + LENGTH_SIZE + pack(metadata).length;
            const mintSpace = mintLen + metadataLen;

            const lamports = await connection.getMinimumBalanceForRentExemption(mintSpace);

            const ata = getAssociatedTokenAddressSync(
                mintKeypair.publicKey,
                wallet.publicKey,
                false,
                TOKEN_2022_PROGRAM_ID
            );

            const amount = BigInt(Math.floor(supplyNumber * 10 ** decimals));

            const tx = new Transaction().add(
                SystemProgram.createAccount({
                    fromPubkey: wallet.publicKey,
                    newAccountPubkey: mintKeypair.publicKey,
                    space: mintSpace,
                    lamports,
                    programId: TOKEN_2022_PROGRAM_ID,
                }),
                createInitializeMetadataPointerInstruction(
                    mintKeypair.publicKey,
                    wallet.publicKey,
                    mintKeypair.publicKey,
                    TOKEN_2022_PROGRAM_ID
                ),
                createInitializeMintInstruction(
                    mintKeypair.publicKey,
                    decimals,
                    wallet.publicKey,
                    wallet.publicKey,
                    TOKEN_2022_PROGRAM_ID
                ),
                createInitializeInstruction({
                    programId: TOKEN_2022_PROGRAM_ID,
                    mint: mintKeypair.publicKey,
                    metadata: mintKeypair.publicKey,
                    name,
                    symbol,
                    uri: image,
                    mintAuthority: wallet.publicKey,
                    updateAuthority: wallet.publicKey,
                }),
                createAssociatedTokenAccountInstruction(
                    wallet.publicKey,
                    ata,
                    wallet.publicKey,
                    mintKeypair.publicKey,
                    TOKEN_2022_PROGRAM_ID
                ),
                createMintToInstruction(
                    mintKeypair.publicKey,
                    ata,
                    wallet.publicKey,
                    amount,
                    [],
                    TOKEN_2022_PROGRAM_ID
                )
            );

            tx.feePayer = wallet.publicKey;
            tx.recentBlockhash = (await connection.getLatestBlockhash()).blockhash;
            tx.partialSign(mintKeypair);

            const sig = await wallet.sendTransaction(tx, connection);
            await connection.confirmTransaction(sig, "confirmed");

            console.log("Mint:", mintKeypair.publicKey.toBase58(), "Tx:", sig);
        } catch (e) {
            setError(e?.message || "Token creation failed");
        }
    }

    return <div className="Topper">
    <h1>Solana Token Launchpad</h1>
    <input id="name" className="inputText" type="text" placeholder="Name" /> <br />
    <input id="symbol" className="inputText" type="text" placeholder="Symbol" /> <br />
    <input id="image" className="inputText" type="text" placeholder="Image URL" /> <br />
    <input id="initialSupply" className="inputText" type="text" placeholder="Initial Supply" /> <br />
    <button onClick={createToken} className="btn" disabled={!canCreate}>
      {canCreate ? "Create a token" : "Connect wallet to create"}
    </button>
    {error ? <p style={{ color: "salmon" }}>{error}</p> : null}
    </div>;
}