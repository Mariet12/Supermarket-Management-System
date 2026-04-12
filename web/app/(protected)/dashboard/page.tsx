import { getPool } from "@/lib/db";
import Link from "next/link";
import type { RowDataPacket } from "mysql2";
import { SalesChart } from "./SalesChart";

export default async function DashboardPage() {
  const pool = getPool();

  const [pc] = await pool.query<(RowDataPacket & { count: number })[]>(
    "SELECT COUNT(*) as count FROM products"
  );
  const productsCount = Number(pc[0]?.count ?? 0);

  const [lc] = await pool.query<(RowDataPacket & { count: number })[]>(
    "SELECT COUNT(*) as count FROM products WHERE quantity <= min_quantity"
  );
  const lowStockCount = Number(lc[0]?.count ?? 0);

  const [ti] = await pool.query<(RowDataPacket & { count: number })[]>(
    "SELECT COUNT(*) as count FROM invoices WHERE DATE(created_at) = CURDATE()"
  );
  const todayInvoices = Number(ti[0]?.count ?? 0);

  const [ts] = await pool.query<
    (RowDataPacket & { total: string | number | null })[]
  >(
    "SELECT COALESCE(SUM(final_amount), 0) as total FROM invoices WHERE DATE(created_at) = CURDATE()"
  );
  const todaySales = ts[0]?.total ?? 0;

  const [ms] = await pool.query<
    (RowDataPacket & { total: string | number | null })[]
  >(
    "SELECT COALESCE(SUM(final_amount), 0) as total FROM invoices WHERE MONTH(created_at) = MONTH(CURDATE()) AND YEAR(created_at) = YEAR(CURDATE())"
  );
  const monthSales = ms[0]?.total ?? 0;

  const [recentRows] = await pool.query<
    (RowDataPacket & {
      id: number;
      invoice_number: string;
      final_amount: string;
      created_at: Date;
    })[]
  >(
    `SELECT id, invoice_number, final_amount, created_at FROM invoices
     ORDER BY created_at DESC LIMIT 5`
  );

  const [lowStockRows] = await pool.query<
    (RowDataPacket & {
      id: number;
      name: string;
      quantity: number;
      min_quantity: number;
      category_name: string | null;
    })[]
  >(
    `SELECT p.id, p.name, p.quantity, p.min_quantity, c.name as category_name
     FROM products p
     LEFT JOIN categories c ON p.category_id = c.id
     WHERE p.quantity <= p.min_quantity
     ORDER BY p.quantity ASC LIMIT 5`
  );

  const [weeklyRows] = await pool.query<
    (RowDataPacket & { date: string; total: string })[]
  >(
    `SELECT DATE(created_at) as date, COALESCE(SUM(final_amount), 0) as total
     FROM invoices
     WHERE created_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
     GROUP BY DATE(created_at)
     ORDER BY date ASC`
  );

  const weeklySales = weeklyRows.map((r) => ({
    date: r.date,
    total: parseFloat(String(r.total)),
  }));

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">📊 لوحة التحكم</h1>
        <p className="text-gray-600 mt-2">مرحباً بك في نظام إدارة السوبر ماركت</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <div className="bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm mb-1">إجمالي المنتجات</p>
              <p className="text-3xl font-bold">{productsCount}</p>
            </div>
            <div className="text-5xl opacity-50">📦</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-orange-100 text-sm mb-1">منتجات قليلة المخزون</p>
              <p className="text-3xl font-bold">{lowStockCount}</p>
            </div>
            <div className="text-5xl opacity-50">⚠️</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm mb-1">مبيعات اليوم</p>
              <p className="text-3xl font-bold">
                {Number(todaySales).toFixed(2)} ر.س
              </p>
              <p className="text-sm text-green-100 mt-1">{todayInvoices} فاتورة</p>
            </div>
            <div className="text-5xl opacity-50">💰</div>
          </div>
        </div>
        <div className="bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm mb-1">مبيعات الشهر</p>
              <p className="text-3xl font-bold">
                {Number(monthSales).toFixed(2)} ر.س
              </p>
            </div>
            <div className="text-5xl opacity-50">📈</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">آخر الفواتير</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">
                    رقم الفاتورة
                  </th>
                  <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">
                    المبلغ
                  </th>
                  <th className="text-right py-3 px-2 text-sm font-semibold text-gray-700">
                    الوقت
                  </th>
                </tr>
              </thead>
              <tbody>
                {recentRows.length === 0 ? (
                  <tr>
                    <td colSpan={3} className="py-4 text-center text-gray-500">
                      لا توجد فواتير
                    </td>
                  </tr>
                ) : (
                  recentRows.map((inv) => (
                    <tr key={inv.id} className="border-b hover:bg-gray-50">
                      <td className="py-3 px-2 text-sm">{inv.invoice_number}</td>
                      <td className="py-3 px-2 text-sm font-semibold text-green-600">
                        {Number(inv.final_amount).toFixed(2)} ر.س
                      </td>
                      <td className="py-3 px-2 text-sm text-gray-600">
                        {new Date(inv.created_at).toLocaleTimeString("ar-SA", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="mt-4">
            <Link
              href="/invoices"
              className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
            >
              عرض جميع الفواتير ←
            </Link>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            منتجات قليلة المخزون
          </h2>
          <div className="space-y-3">
            {lowStockRows.length === 0 ? (
              <p className="text-center text-gray-500 py-4">جميع المنتجات متوفرة 👍</p>
            ) : (
              lowStockRows.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center justify-between p-3 bg-orange-50 rounded-lg border border-orange-200"
                >
                  <div>
                    <p className="font-semibold text-gray-800">{p.name}</p>
                    <p className="text-sm text-gray-600">
                      {p.category_name ?? "بدون فئة"}
                    </p>
                  </div>
                  <div className="text-left">
                    <p className="text-lg font-bold text-orange-600">{p.quantity}</p>
                    <p className="text-xs text-gray-500">الحد الأدنى: {p.min_quantity}</p>
                  </div>
                </div>
              ))
            )}
          </div>
          <div className="mt-4">
            <Link
              href="/products"
              className="text-blue-600 hover:text-blue-800 text-sm font-semibold"
            >
              إدارة المنتجات ←
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mt-6">
        <h2 className="text-xl font-bold text-gray-800 mb-4">مبيعات آخر 7 أيام</h2>
        <SalesChart weeklySales={weeklySales} />
      </div>
    </>
  );
}
