import { createClient, createAccount, chains } from 'genlayer-js';

const CONTRACT_ADDRESS = "0x0fd71E19cEC0161c66f89cB23746780f5E80DFA5";

window.verifyClaim = async function() {
    const claim = document.getElementById('claimInput').value.trim();
    const resultDiv = document.getElementById('result');
    const verifyBtn = document.getElementById('verifyBtn');

    if (!claim) {
        resultDiv.innerText = "Please enter a claim to verify.";
        return;
    }

    verifyBtn.disabled = true;
    resultDiv.innerText = "Initializing GenLayer client & checking contract...";

    try {
        // Use browser wallet if connected, otherwise create a fresh account
        let account;
        if (window.ethereum) {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            account = accounts[0];
        } else {
            account = createAccount();
        }

        const client = createClient({
            chain: chains.studionet,
            account: account
        });

        await client.initializeConsensusSmartContract();

        // 1. First read if this claim is already stored in the contract
        const existing = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: "get_verification",
            args: [claim],
        });

        if (existing && !String(existing).includes("Claim not found")) {
            resultDiv.innerText = `✅ On-Chain Stored Consensus Result:\n\n${existing}`;
            return;
        }

        // 2. Estimate required fees for write transaction (GenLayer v2.2+)
        resultDiv.innerText = "Estimating fees & submitting transaction to GenLayer validators...";
        const feeData = await client.estimateTransactionFeesForWrite({
            address: CONTRACT_ADDRESS,
            functionName: "verify_claim",
            args: [claim],
        });

        const txHash = await client.writeContract({
            address: CONTRACT_ADDRESS,
            functionName: "verify_claim",
            args: [claim],
            ...feeData
        });

        resultDiv.innerText = `⏳ Transaction submitted! Tx Hash: ${txHash}\nWaiting for AI validator consensus (15-30s)...`;

        await client.waitForTransactionReceipt({
            hash: txHash,
            status: "FINALIZED",
        });

        // 3. Read back the newly stored result from contract
        const verification = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: "get_verification",
            args: [claim],
        });

        resultDiv.innerText = `✅ Verification Complete!\n\nTx Hash: ${txHash}\nResult:\n${verification}`;
    } catch (err) {
        resultDiv.innerText = "❌ Error: " + (err.message || err);
    } finally {
        verifyBtn.disabled = false;
    }
};
