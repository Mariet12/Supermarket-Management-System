import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { getSession } from "@/lib/session";

export async function POST(req: Request) {
  const session = await getSession();
  if (!session.userId) {
    return NextResponse.json({ error: "غير مصرح" }, { status: 401 });
  }

  const fd = await req.formData();
  const fullName = String(fd.get("full_name") ?? "").trim();
  const email = String(fd.get("email") ?? "").trim();

  if (!fullName) {
    return NextResponse.json({ error: "الاسم مطلوب" }, { status: 400 });
  }

  const pool = getPool();
  await pool.execute("UPDATE users SET full_name = ?, email = ? WHERE id = ?", [
    fullName,
    email || null,
    session.userId,
  ]);

  session.fullName = fullName;
  await session.save();

  return NextResponse.redirect(new URL("/settings", req.url));
}
