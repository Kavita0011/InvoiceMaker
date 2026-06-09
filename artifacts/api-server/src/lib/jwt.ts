import jwt from "jsonwebtoken";

const SECRET = process.env.JWT_SECRET ?? "receiptai-dev-secret-change-in-prod";
const EXPIRES_IN = "30d";

export interface JwtPayload {
  userId: string;
  email: string;
  role: string;
  plan: string;
  name: string;
  createdAt: string;
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN });
}

export function verifyToken(token: string): JwtPayload {
  return jwt.verify(token, SECRET) as JwtPayload;
}
