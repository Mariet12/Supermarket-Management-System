import { getPool } from "@/lib/db";
import Link from "next/link";
import type { RowDataPacket } from "mysql2";

export default async function InvoicesPage({
  searchParams,
}: {
  searchParams: { search?: string; date_from?: string; date_to?: string };
}) {
  const sp = searchParams;
  const search = sp.search?.trim() ?? "";
  const dateFrom = sp.date_from ?? "";
  const dateTo = sp.date_to ?? "";

  const pool = getPool();
  let query = "SELECT * FROM invoices WHERE 1=1";
  const params: string[] = [];
  if (search) {
    query += " AND (invoice_number LIKE ? OR customer_name LIKE ?)";
    const q = `%${search}%`;
    params.push(q, q);
  }
  if (dateFrom) {
    query += " AND DATE(created_at) >= ?";
    params.push(dateFrom);
  }
  if (dateTo) {
    query += " AND DATE(created_at) <= ?";
    params.push(dateTo);
  }
  query += " ORDER BY created_at DESC";

  const [invoices] = await pool.query<
    (RowDataPacket & {
      id: number;
      invoice_number: string;
      customer_name: string | null;
      total_amount: string;
      discount_amount: string;
      final_amount: string;
      payment_method: string;
      created_at: Date;
    })[]
  >(query, params);

  const list = invoices.map((inv) => ({
    ...inv,
    total_amount: Number(inv.total_amount),
    discount_amount: Number(inv.discount_amount),
    final_amount: Number(inv.final_amount),
  }));

  const totalSum = list.reduce((s, i) => s + i.final_amount, 0);
  const avg = list.length ? totalSum / list.length : 0;

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">🧾 إدارة الفواتير</h1>
            <p className="text-gray-600 mt-2">عرض وبحث في جميع الفواتير</p>
          </div>
          <Link
            href="/invoices/new"
            className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition"
          >
            + فاتورة جديدة
          </Link>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <form method="GET" className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <input
            type="text"
            name="search"
            defaultValue={search}
            placeholder="البحث برقم الفاتورة أو اسم العميل..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="date"
            name="date_from"
            defaultValue={dateFrom}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <input
            type="date"
            name="date_to"
            defaultValue={dateTo}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition"
            >
              🔍 بحث
            </button>
            <Link
              href="/invoices"
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold transition text-center"
            >
              🔄 إعادة تعيين
            </Link>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  رقم الفاتورة
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  اسم العميل
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  المبلغ الإجمالي
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  الخصم
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  المبلغ النهائي
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  طريقة الدفع
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  التاريخ
                </th>
                <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-gray-500">
                    لا توجد فواتير. قم بإنشاء فاتورة جديدة للبدء.
                  </td>
                </tr>
              ) : (
                list.map((invoice) => (
                  <tr key={invoice.id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-4 px-4 font-semibold text-blue-600">
                      {invoice.invoice_number}
                    </td>
                    <td className="py-4 px-4 text-gray-700">
                      {invoice.customer_name ?? "غير محدد"}
                    </td>
                    <td className="py-4 px-4 text-gray-700">
                      {invoice.total_amount.toFixed(2)} ر.س
                    </td>
                    <td className="py-4 px-4 text-gray-700">
                      {invoice.discount_amount.toFixed(2)} ر.س
                    </td>
                    <td className="py-4 px-4 font-bold text-green-600">
                      {invoice.final_amount.toFixed(2)} ر.س
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          invoice.payment_method === "نقدي"
                            ? "bg-green-100 text-green-700"
                            : invoice.payment_method === "بطاقة"
                              ? "bg-blue-100 text-blue-700"
                              : "bg-orange-100 text-orange-700"
                        }`}
                      >
                        {invoice.payment_method}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {new Date(invoice.created_at).toLocaleString("ar-SA")}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex justify-center gap-2">
                        <Link
                          href={`/invoices/${invoice.id}`}
                          className="bg-blue-500 hover:bg-blue-600 text-white px-3 py-1 rounded text-sm transition"
                        >
                          عرض
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {list.length > 0 && (
        <div className="mt-6 bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg p-6 text-white">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <p className="text-green-100 text-sm mb-1">عدد الفواتير</p>
              <p className="text-3xl font-bold">{list.length}</p>
            </div>
            <div>
              <p className="text-green-100 text-sm mb-1">إجمالي المبيعات</p>
              <p className="text-3xl font-bold">{totalSum.toFixed(2)} ر.س</p>
            </div>
            <div>
              <p className="text-green-100 text-sm mb-1">متوسط الفاتورة</p>
              <p className="text-3xl font-bold">{avg.toFixed(2)} ر.س</p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
