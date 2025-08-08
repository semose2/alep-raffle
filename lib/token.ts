import jwt from "jsonwebtoken";

const TOKEN_TTL_SECONDS = 60; // 1 min rotating QR

export function issueSlotToken(slotId: string) {
  const nonce = crypto.randomUUID();
  const exp = Math.floor(Date.now() / 1000) + TOKEN_TTL_SECONDS;
  const payload = { slotId, nonce, exp };
  const token = jwt.sign(payload, process.env.NEXTAUTH_SECRET!, { algorithm: "HS256" });
  return { token, nonce, exp };
}

export function verifyToken(token: string): { slotId: string; nonce: string } {
  const payload = jwt.verify(token, process.env.NEXTAUTH_SECRET!) as any;
  return { slotId: payload.slotId, nonce: payload.nonce };
}
