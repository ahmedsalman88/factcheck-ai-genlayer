import { createClient, chains } from 'genlayer-js';

window.verifyClaim = async function() {
    const claim = document.getElementById('claimInput').value;
    const resultDiv = document.getElementById('result');
    if (!claim) {
        resultDiv.innerText = "Please enter a claim.";
        return;
    }
    resultDiv.innerText = "Submitting claim to GenLayer AI validators...";
    try {
        const client = createClient({ chain: chains.studionet });
        // Example call syntax using genlayer-js
        const tx = await client.writeContract({
            address: "0x0fd71E19cEC0161c66f89cB23746780f5E80DFA5",
            functionName: "verify_claim",
            args: [claim]
        });
        resultDiv.innerText = "Verification submitted! Tx: " + JSON.stringify(tx, null, 2);
    } catch (err) {
        resultDiv.innerText = "Error: " + err.message;
    }
};
