import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { verifyPassword } from "@/lib/password";
import { getSession } from "@/lib/session";
import type { RowDataPacket } from "mysql2";

type UserRow = RowDataPacket & {
  id: number;
  username: string;
  password: string;
  full_name: string;
};

export async function POST(req: Request) {
  const body = (await req.json()) as {
    username?: string;
    password?: string;
    next?: string;
  };
  const username = body.username?.trim();
  const password = body.password ?? "";
  const next = body.next?.startsWith("/") ? body.next : "/dashboard";

  if (!username || !password) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const pool = getPool();
  const [rows] = await pool.query<UserRow[]>(
    "SELECT id, username, password, full_name FROM users WHERE username = ? LIMIT 1",
    [username]
  );
  const user = rows[0];
  if (!user || !verifyPassword(user.password, password)) {
    return NextResponse.json({ ok: false }, { status: 401 });
  }

  const session = await getSession();
  session.userId = user.id;
  session.username = user.username;
  session.fullName = user.full_name;
  await session.save();

  return NextResponse.json({ ok: true, redirect: next });
}
