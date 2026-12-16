import { createClient } from "https://esm.sh";
import { studionet } from "https://esm.sh";

const CONTRACT_ADDRESS = "0x0fd71E19cEC0161c66f89cB23746780f5E80DFA5";

window.verifyClaim = async function () {
  const claimInput = document.getElementById("claimInput");
  const resultDiv = document.getElementById("result");
  const claim = claimInput ? claimInput.value.trim() : "";

  if (!claim) {
    resultDiv.innerText = "⚠️ Please enter a news claim or statement first.";
    return;
  }

  if (!window.ethereum) {
    resultDiv.innerText = "⚠️ Please install or unlock Rabby / MetaMask wallet.";
    return;
  }

  try {
    resultDiv.innerText = "⏳ Connecting wallet to GenLayer StudioNet...";
    const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
    const walletAddress = accounts[0];

    const client = createClient({
      chain: studionet,
      account: walletAddress,
      provider: window.ethereum,
    });

    await client.connect("studionet");

    // 1. Check if this claim was already verified and stored in the contract
    const readClient = createClient({ chain: studionet });
    const existingResult = await readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_verification",
      args: [claim],
    });

    if (existingResult && !String(existingResult).includes("Claim not found")) {
      resultDiv.innerText =
        "✅ On-Chain Stored Consensus Result:\n" +
        existingResult +
        "\n🔗 Contract: " + CONTRACT_ADDRESS;
      return;
    }

    // 2. Send a real write transaction to verify_claim on the Intelligent Contract
    resultDiv.innerText = "✍️ Please approve the GenLayer transaction in your wallet...";
    const txHash = await client.writeContract({
      address: CONTRACT_ADDRESS,
      functionName: "verify_claim",
      args: [claim],
    });

    resultDiv.innerText =
      "⏳ Transaction submitted (" + String(txHash).slice(0, 12) + "...).\nWaiting for AI validator consensus...";

    await client.waitForTransactionReceipt({
      hash: txHash,
      status: "FINALIZED",
    });

    // 3. Read back the final consensus verdict stored inside the contract
    const finalVerdict = await readClient.readContract({
      address: CONTRACT_ADDRESS,
      functionName: "get_verification",
      args: [claim],
    });

    resultDiv.innerText =
      "✅ GenLayer Consensus Verdict:\n" +
      finalVerdict +
      "\n🔗 Contract: " + CONTRACT_ADDRESS +
      "\n🧾 Tx Hash: " + txHash;
  } catch (err) {
    resultDiv.innerText = "❌ Error: " + (err.message || String(err));
  }
};
