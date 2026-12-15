# v0.4.0
# { "Depends": "py-genlayer:kzybg95x1gn21dw72m7hyg0maaap04n4nx55j9yt6fkdqxtz6bz0" }
import genlayer as gl
import json


class FactCheckContract(gl.contract.Contract):
    claims: gl.storage.TreeMap[str, str]
    verifications_count: gl.u256

    def __init__(self):
        self.verifications_count = gl.u256(0)

    @gl.public.write
    def verify_claim(self, claim: str) -> str:
        prompt = f"""Verify the following news claim: '{claim}'.
Return ONLY a valid JSON object with keys:
- "status": one of "Verified True", "Verified False", or "Unverified"
- "explanation": a brief 1-sentence reason.
It is mandatory that you respond only using the JSON format above, nothing else."""

        def get_verdict():
            result = gl.nondet.exec_prompt(prompt)
            result = result.replace("```json", "").replace("```", "").strip()
            return result

        result_str = gl.eq_principle.prompt_comparative(
            get_verdict, "The status value has to match"
        )
        self.verifications_count += gl.u256(1)
        claim_key = claim.strip().lower()
        self.claims[claim_key] = result_str
        return result_str

    @gl.public.view
    def get_verification(self, claim: str) -> str:
        claim_key = claim.strip().lower()
        if claim_key in self.claims:
            return self.claims[claim_key]
        return json.dumps({"error": "Claim not found"})

    @gl.public.view
    def get_total_verifications(self) -> gl.u256:
        return self.verifications_count