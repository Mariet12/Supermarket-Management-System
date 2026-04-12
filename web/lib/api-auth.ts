import { NextResponse } from "next/server";
import { getSession, type SessionData } from "./session";

export async function requireApiUser(): Promise<
  | { session: SessionData & { userId: number }; error: null }
  | { session: null; error: NextResponse }
> {
  const session = await getSession();
  if (!session.userId) {
    return {
      session: null,
      error: NextResponse.json({ error: "غير مصرح" }, { status: 401 }),
    };
  }
  return {
    session: session as SessionData & { userId: number },
    error: null,
  };
}
