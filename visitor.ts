import { cookies } from "next/headers";

export const VISITOR_COOKIE = "shobdodin_vid";

export async function getVisitorId(): Promise<string | null> {
  const store = await cookies();
  return store.get(VISITOR_COOKIE)?.value ?? null;
}

export function newVisitorId(): string {
  return `v_${globalThis.crypto.randomUUID().replace(/-/g, "").slice(0, 24)}`;
}
