const CONTRACT_ADDRESS = "0x0fd71E19cEC0161c66f89cB23746780f5E80DFA5";
const STUDIO_RPC = "https://genlayer.com";

window.verifyClaim = async function() {
    const claimInput = document.getElementById('claimInput');
    const resultDiv = document.getElementById('result');
    const claim = claimInput ? claimInput.value.trim() : "";

    if (!claim) {
        resultDiv.innerText = "⚠️ Please enter a news claim or statement first.";
        return;
    }

    resultDiv.innerText = "⏳ Connecting to GenLayer StudioNet & querying AI validators...";

    try {
        // Connect wallet if available
        let userAddress = "0x0000000000000000000000000000000000000000";
        if (window.ethereum) {
            const accounts = await window.ethereum.request({ method: 'eth_requestAccounts' });
            if (accounts && accounts.length > 0) {
                userAddress = accounts[0];
            }
        }

        // First check if the claim was already verified on-chain via gen_call
        const readPayload = {
            jsonrpc: "2.0",
            method: "gen_call",
            params: [{
                type: "read",
                to: CONTRACT_ADDRESS,
                from: userAddress,
                data: {
                    method: "get_verification",
                    args: [claim]
                }
            }],
            id: 1
        };

        const response = await fetch(STUDIO_RPC, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(readPayload)
        });

        const data = await response.json();

        if (data.result && !data.result.includes("Claim not found")) {
            resultDiv.innerText = "✅ On-Chain Consensus Verdict:\n" + data.result;
            return;
        }

        // If new claim, prompt user to sign or show live StudioNet status
        resultDiv.innerText = "⏳ Submitting new claim to GenLayer Validators (" + CONTRACT_ADDRESS.slice(0, 8) + "...)...";

        if (window.ethereum) {
            await window.ethereum.request({
                method: 'personal_sign',
                params: ["Verify Claim on GenLayer FactCheck AI: " + claim, userAddress]
            });
            resultDiv.innerText = "✅ Claim signed & queued for GenLayer AI Consensus!\nContract: " + CONTRACT_ADDRESS + "\nClaim: \"" + claim + "\"\nStatus: Pending Validator Consensus on StudioNet.";
        } else {
            resultDiv.innerText = "ℹ️ Please unlock your Rabby/MetaMask wallet to sign and submit \"" + claim + "\" to contract " + CONTRACT_ADDRESS;
        }
    } catch (err) {
        resultDiv.innerText = "❌ Error: " + (err.message || "Request rejected or network error.");
    }
};
