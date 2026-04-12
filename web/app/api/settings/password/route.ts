import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { getSession } from "@/lib/session";
import { verifyPassword, hashBcrypt } from "@/lib/password";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const fd = await req.formData();
  const currentPassword = String(fd.get("current_password") ?? "");
  const newPassword = String(fd.get("new_password") ?? "");

  if (!currentPassword || !newPassword) {
    return NextResponse.json({ error: "أدخل كلمتي المرور" }, { status: 400 });
  }
  if (newPassword.length < 8) {
    return NextResponse.json(
      { error: "كلمة المرور الجديدة 8 أحرف على الأقل" },
      { status: 400 }
    );
  }

  const pool = getPool();
  const [rows] = await pool.query<(RowDataPacket & { password: string })[]>(
    "SELECT password FROM users WHERE id = ? LIMIT 1",
    [session.userId]
  );
  const row = rows[0];
  if (!row || !verifyPassword(row.password, currentPassword)) {
    return NextResponse.redirect(
      new URL("/settings?pw=bad", req.url)
    );
  }

  await pool.execute("UPDATE users SET password = ? WHERE id = ?", [
    hashBcrypt(newPassword),
    session.userId,
  ]);

  return NextResponse.redirect(new URL("/settings?pw=ok", req.url));
}
