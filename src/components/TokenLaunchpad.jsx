import {TOKEN_PROGRAM_ID,  getMinimumBalanceForRentExemptMint, MINT_SIZE, createInitializeMint2Instruction } from "@solana/spl-token";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import { Keypair, SystemProgram, Transaction } from "@solana/web3.js";
import { useMemo, useState } from "react";
export function TokenLaunchpad() {

    const wallet = useWallet();
    const { connection } =  useConnection();
    const [ error, setError ] = useState("");

    const canCreate= useMemo(() => {
        return wallet.publicKey && wallet.publicKey;
    },[wallet.connected,wallet.publicKey]);
    async function createToken() {

        setError("");


        if(!wallet.publicKey){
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
        const lamports = await getMinimumBalanceForRentExemptMint(connection);
        const keypair = Keypair.generate();
        const transaction = new Transaction().add(
        SystemProgram.createAccount({
            fromPubkey: wallet.publicKey,
            newAccountPubkey: keypair.publicKey,
            space: MINT_SIZE,
            lamports,
            programId:TOKEN_PROGRAM_ID,
        }),
         createInitializeMint2Instruction(
            keypair.publicKey,
            8 ,
            wallet.publicKey,
            wallet.publicKey, 
            TOKEN_PROGRAM_ID
            )
        );
        const {blockhash} = await connection.getLatestBlockhash();
        transaction.recentBlockhash = blockhash;
        transaction.feePayer = wallet.publicKey;


       transaction.partialSign(keypair);
       wallet.sendTransaction(transaction, connection);
       console.log(`Token mint created at ${keypair.publicKey.toBase58()}`);
    }

    return  <div className="Topper">
    <h1>Solana Token Launchpad</h1>
    <input id="name" className="inputText" type="text" placeholder="Name" /> <br />
    <input id="symbol" className="inputText" type="text" placeholder="Symbol" /> <br />
    <input id="image" className="inputText" type="text" placeholder="Image URL" /> <br />
    <input id="initialSupply" className="inputText" type="text" placeholder="Initial Supply" /> <br />
    <button onClick={createToken} className="btn" disabled={!canCreate}>
      {canCreate ? "Create a token" : "Connect wallet to create"}
    </button>
    {error ? <p style={{ color: "salmon" }}>{error}</p> : null}
  </div>

}