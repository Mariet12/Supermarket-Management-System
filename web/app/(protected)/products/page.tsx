import { getPool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { ProductsClient } from "./ProductsClient";

export type ProductRow = {
  id: number;
  name: string;
  barcode: string | null;
  category_id: number | null;
  price: number;
  cost_price: number | null;
  quantity: number;
  min_quantity: number;
  expiry_date: string | null;
  description: string | null;
  category_name: string | null;
};

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: { search?: string; category?: string };
}) {
  const sp = searchParams;
  const search = sp.search?.trim() ?? "";
  const category = sp.category?.trim() ?? "";

  const pool = getPool();
  let query = `
    SELECT p.*, c.name as category_name
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    WHERE 1=1
  `;
  const params: (string | number)[] = [];
  if (search) {
    query += " AND (p.name LIKE ? OR p.barcode LIKE ?)";
    const q = `%${search}%`;
    params.push(q, q);
  }
  if (category) {
    query += " AND p.category_id = ?";
    params.push(Number(category));
  }
  query += " ORDER BY p.created_at DESC";

  const [productRows] = await pool.query<(RowDataPacket & ProductRow)[]>(
    query,
    params
  );

  const [catRows] = await pool.query<
    (RowDataPacket & { id: number; name: string })[]
  >("SELECT * FROM categories ORDER BY name");

  const products: ProductRow[] = productRows.map((r) => ({
    id: r.id,
    name: r.name,
    barcode: r.barcode,
    category_id: r.category_id,
    price: Number(r.price),
    cost_price: r.cost_price != null ? Number(r.cost_price) : null,
    quantity: Number(r.quantity),
    min_quantity: Number(r.min_quantity),
    expiry_date: r.expiry_date
      ? String(r.expiry_date).slice(0, 10)
      : null,
    description: r.description,
    category_name: r.category_name,
  }));

  const categories = catRows.map((c) => ({ id: c.id, name: c.name }));

  return (
    <ProductsClient
      products={products}
      categories={categories}
      initialSearch={search}
      initialCategory={category}
    />
  );
}
