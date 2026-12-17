import { createClient, createAccount, generatePrivateKey, chains } from 'genlayer-js';

const CONTRACT_ADDRESS = "0xda9be6c79eA64E58f7b8552D96cD71F2172A8F18";

// إنشاء حساب تلقائي للمتصفح لتوقيع معاملات الشبكة التجريبية
const privateKey = generatePrivateKey();
const account = createAccount(privateKey);

window.verifyClaim = async function() {
    const claim = document.getElementById('claimInput').value.trim();
    const resultDiv = document.getElementById('result');
    const verifyBtn = document.getElementById('verifyBtn');

    if (!claim) {
        resultDiv.innerText = "Please enter a claim to verify.";
        return;
    }

    verifyBtn.disabled = true;
    resultDiv.innerText = "Initializing GenLayer client and calculating fees...";

    try {
        const client = createClient({
            chain: chains.studionet,
            account: account
        });

        // حساب رسوم المعاملة المطلوبة في التحديث الجديد للشبكة
        const fees = await client.estimateTransactionFeesForWrite({
            address: CONTRACT_ADDRESS,
            functionName: "verify_claim",
            args: [claim]
        });

        resultDiv.innerText = "Submitting writeContract('verify_claim') to GenLayer validators...";
        const txHash = await client.writeContract({
            address: CONTRACT_ADDRESS,
            functionName: "verify_claim",
            args: [claim],
            ...fees
        });

        resultDiv.innerText = `Transaction submitted! Tx Hash: ${txHash}\nWaiting for validators consensus...`;

        // الانتظار حتى تأكيد المعاملة من المدققين
        await client.waitForTransactionReceipt({
            hash: txHash,
            status: "ACCEPTED"
        });

        // قراءة النتيجة بنفس حالة الأحرف بالضبط
        const verification = await client.readContract({
            address: CONTRACT_ADDRESS,
            functionName: "get_verification",
            args: [claim]
        });

        resultDiv.innerText = `✅ Verification Complete!\n\nTx Hash: ${txHash}\nResult: \n${verification}`;
    } catch (err) {
        resultDiv.innerText = "❌ Error: " + (err.message || err);
    } finally {
        verifyBtn.disabled = false;
    }
};
