import { getPool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { NewInvoiceClient } from "./NewInvoiceClient";

export default async function NewInvoicePage() {
  const pool = getPool();
  const [rows] = await pool.query<
    (RowDataPacket & {
      id: number;
      name: string;
      price: string;
      quantity: number;
    })[]
  >("SELECT id, name, price, quantity FROM products WHERE quantity > 0 ORDER BY name");

  const products = rows.map((p) => ({
    id: p.id,
    name: p.name,
    price: Number(p.price),
    quantity: p.quantity,
  }));

  return <NewInvoiceClient products={products} />;
}
