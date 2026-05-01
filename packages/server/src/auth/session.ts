import { SignJWT, jwtVerify } from 'jose';

const ALG = 'HS256';

export async function signSession(opts: { secret: string; ttlSeconds: number }) {
  const key = new TextEncoder().encode(opts.secret);
  return await new SignJWT({})
    .setProtectedHeader({ alg: ALG })
    .setIssuedAt()
    .setExpirationTime(`${opts.ttlSeconds}s`)
    .sign(key);
}

export type VerifyResult =
  | { valid: true; payload: { iat: number; exp: number }; needsRefresh: boolean }
  | { valid: false; payload?: undefined; needsRefresh?: undefined };

export async function verifySession(
  token: string,
  secret: string,
  opts: { refreshWithinSeconds?: number } = {},
): Promise<VerifyResult> {
  try {
    const key = new TextEncoder().encode(secret);
    const { payload } = await jwtVerify(token, key, { algorithms: [ALG] });
    const exp = payload.exp ?? 0;
    const iat = payload.iat ?? 0;
    const now = Math.floor(Date.now() / 1000);
    const needsRefresh = (exp - now) <= (opts.refreshWithinSeconds ?? 0);
    return { valid: true, payload: { iat, exp }, needsRefresh };
  } catch {
    return { valid: false };
  }
}
