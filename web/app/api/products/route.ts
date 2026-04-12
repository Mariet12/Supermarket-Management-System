import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";

export async function POST(req: Request) {
  const { error } = await requireApiUser();
  if (error) return error;

  const fd = await req.formData();
  const name = String(fd.get("name") ?? "").trim();
  const barcode = String(fd.get("barcode") ?? "").trim() || null;
  const categoryId = fd.get("category_id");
  const price = fd.get("price");
  const costPrice = fd.get("cost_price");
  const quantity = fd.get("quantity");
  const minQuantity = fd.get("min_quantity") ?? "5";
  const expiryDate = fd.get("expiry_date");
  const description = String(fd.get("description") ?? "").trim() || null;

  if (!name || price == null || quantity == null) {
    return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
  }

  const pool = getPool();
  try {
    await pool.execute(
      `INSERT INTO products (name, barcode, category_id, price, cost_price, quantity, min_quantity, expiry_date, description)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        name,
        barcode,
        categoryId && String(categoryId) !== "" ? Number(categoryId) : null,
        Number(price),
        costPrice && String(costPrice) !== "" ? Number(costPrice) : 0,
        Number(quantity),
        Number(minQuantity) || 5,
        expiryDate && String(expiryDate) !== "" ? String(expiryDate) : null,
        description,
      ]
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  return NextResponse.redirect(new URL("/products", req.url));
}
