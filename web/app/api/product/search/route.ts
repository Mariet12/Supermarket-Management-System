import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";
import type { RowDataPacket } from "mysql2";

export async function GET(req: Request) {
  const { error } = await requireApiUser();
  if (error) return error;

  const { searchParams } = new URL(req.url);
  const barcode = searchParams.get("barcode")?.trim() ?? "";
  if (!barcode) {
    return NextResponse.json({ success: false, error: "باركود فارغ" });
  }

  const pool = getPool();
  const [rows] = await pool.query<
    (RowDataPacket & {
      id: number;
      name: string;
      price: string;
      quantity: number;
    })[]
  >("SELECT id, name, price, quantity FROM products WHERE barcode = ? AND quantity > 0", [
    barcode,
  ]);
  const product = rows[0];
  if (!product) {
    return NextResponse.json({
      success: false,
      error: "المنتج غير موجود أو غير متوفر",
    });
  }
  return NextResponse.json({
    success: true,
    product: {
      id: product.id,
      name: product.name,
      price: parseFloat(String(product.price)),
      quantity: product.quantity,
    },
  });
}
