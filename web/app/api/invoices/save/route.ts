import { NextResponse } from "next/server";
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import { getPool } from "@/lib/db";
import { requireApiUser } from "@/lib/api-auth";

type Item = {
  product_id: number;
  product_name: string;
  quantity: number;
  unit_price: number;
  total_price: number;
};

export async function POST(req: Request) {
  const { session, error } = await requireApiUser();
  if (error || !session?.userId) return error!;

  const data = (await req.json()) as {
    items?: Item[];
    total_amount?: number;
    tax_amount?: number;
    discount_amount?: number;
    final_amount?: number;
    payment_method?: string;
    customer_name?: string;
    notes?: string;
  };

  if (!data.items?.length) {
    return NextResponse.json({ success: false, error: "لا توجد بنود" }, { status: 400 });
  }

  const pool = getPool();
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [maxRows] = await conn.query<RowDataPacket[]>(
      "SELECT MAX(id) as max_id FROM invoices"
    );
    const nextId = Number(maxRows[0]?.max_id ?? 0) + 1;
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    const invoiceNumber = `INV-${y}${m}${d}-${String(nextId).padStart(4, "0")}`;

    const [result] = await conn.execute<ResultSetHeader>(
      `INSERT INTO invoices (invoice_number, total_amount, tax_amount, discount_amount,
        final_amount, payment_method, customer_name, notes, user_id)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        invoiceNumber,
        data.total_amount ?? 0,
        data.tax_amount ?? 0,
        data.discount_amount ?? 0,
        data.final_amount ?? 0,
        data.payment_method ?? "نقدي",
        data.customer_name ?? "",
        data.notes ?? "",
        session.userId,
      ]
    );
    const invoiceId = Number(result.insertId);

    for (const item of data.items) {
      await conn.execute(
        `INSERT INTO invoice_items (invoice_id, product_id, product_name, quantity, unit_price, total_price)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [
          invoiceId,
          item.product_id,
          item.product_name,
          item.quantity,
          item.unit_price,
          item.total_price,
        ]
      );
      await conn.execute(
        "UPDATE products SET quantity = quantity - ? WHERE id = ?",
        [item.quantity, item.product_id]
      );
    }

    await conn.commit();
    return NextResponse.json({
      success: true,
      invoice_id: invoiceId,
      invoice_number: invoiceNumber,
    });
  } catch (e) {
    await conn.rollback();
    const msg = e instanceof Error ? e.message : String(e);
    return NextResponse.json({ success: false, error: msg }, { status: 500 });
  } finally {
    conn.release();
  }
}
