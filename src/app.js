import { createClient, chains } from 'genlayer-js';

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
    resultDiv.innerText = "Initializing GenLayer client and submitting transaction to StudioNet...";

    try {
        const client = createClient({ chain: chains.studionet });

        resultDiv.innerText = "Submitting writeContract('verify_claim') to GenLayer validators...";
        const txHash = await client.writeContract({
            address: CONTRACT_ADDRESS,
            functionName: "verify_claim",
            args: [claim]
        });

        resultDiv.innerText = `Transaction submitted! Tx Hash: ${txHash}\nPolling contract state for verification result...`;

        // Read back result
        const verification = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: "get_verification",
            args: [claim]
        });

        resultDiv.innerText = `✅ Verification Complete!\n\nTx Hash: ${txHash}\nResult: \n${JSON.stringify(verification, null, 2)}`;
    } catch (err) {
        resultDiv.innerText = "❌ Error: " + (err.message || err);
    } finally {
        verifyBtn.disabled = false;
    }
};
