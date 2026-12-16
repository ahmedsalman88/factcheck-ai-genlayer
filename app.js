import { createClient, createAccount } from 'https://esm.sh';
import { studionet } from 'https://esm.sh';

const CONTRACT_ADDRESS = "0x0fd71E19cEC0161c66f89cB23746780f5E80DFA5";

window.verifyClaim = async function() {
    const claim = document.getElementById('claimInput').value.trim();
    const resultDiv = document.getElementById('result');
    
    if (!claim) {
        resultDiv.innerText = "Please enter a claim first.";
        return;
    }

    resultDiv.innerText = "⏳ Submitting claim to GenLayer AI validators... Please wait (10-20s)...";

    try {
        let account;
        if (window.ethereum) {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            account = accounts[0];
        } else {
            account = createAccount();
        }

        const client = createClient({
            chain: studionet,
            account: account
        });

        const txHash = await client.writeContract({
            address: CONTRACT_ADDRESS,
            functionName: "verify_claim",
            args: [claim],
        });

        resultDiv.innerText = "⏳ Transaction sent (" + txHash.slice(0, 10) + "...). Waiting for AI consensus...";

        await client.waitForTransactionReceipt({
            hash: txHash,
            status: "FINALIZED",
        });

        const verification = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: "get_verification",
            args: [claim],
        });

        resultDiv.innerText = "✅ Consensus Result:\n" + verification;
    } catch (err) {
        resultDiv.innerText = "❌ Error: " + (err.message || err);
    }
};
