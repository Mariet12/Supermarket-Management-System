import { NextResponse } from "next/server";
import { getPool } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";

export async function PATCH(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { session, error } = await requireApiUser();
  if (error || !session) return error!;

  const { id } = await params;
  const fd = await req.formData();
  const name = String(fd.get("name") ?? "").trim();
  const barcode = String(fd.get("barcode") ?? "").trim() || null;
  const categoryId = fd.get("category_id");
  const price = fd.get("price");
  const costPrice = fd.get("cost_price");
  const quantity = fd.get("quantity");
  const minQuantity = fd.get("min_quantity");
  const expiryDate = fd.get("expiry_date");
  const description = String(fd.get("description") ?? "").trim() || null;

  if (!name || price == null || quantity == null || minQuantity == null) {
    return NextResponse.json({ error: "بيانات ناقصة" }, { status: 400 });
  }

  const pool = getPool();
  try {
    await pool.execute(
      `UPDATE products SET name=?, barcode=?, category_id=?, price=?, cost_price=?,
       quantity=?, min_quantity=?, expiry_date=?, description=? WHERE id=?`,
      [
        name,
        barcode,
        categoryId && String(categoryId) !== "" ? Number(categoryId) : null,
        Number(price),
        costPrice && String(costPrice) !== "" ? Number(costPrice) : 0,
        Number(quantity),
        Number(minQuantity),
        expiryDate && String(expiryDate) !== "" ? String(expiryDate) : null,
        description,
        Number(id),
      ]
    );
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ";
    return NextResponse.json({ error: msg }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { error } = await requireApiUser();
  if (error) return error;

  const { id } = await params;
  const pool = getPool();
  try {
    await pool.execute("DELETE FROM products WHERE id = ?", [Number(id)]);
  } catch (e) {
    const msg = e instanceof Error ? e.message : "خطأ";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
  return NextResponse.json({ ok: true });
}
