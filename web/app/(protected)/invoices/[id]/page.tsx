import { PrintButton } from "@/components/PrintButton";
import { getPool } from "@/lib/db";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import type { RowDataPacket } from "mysql2";

export default async function ViewInvoicePage({
  params,
}: {
  params: { id: string };
}) {
  const { id } = params;
  const invoiceId = Number(id);
  if (!Number.isFinite(invoiceId)) notFound();

  const pool = getPool();
  const [invRows] = await pool.query<
    (RowDataPacket & {
      invoice_number: string;
      created_at: Date;
      payment_method: string;
      customer_name: string | null;
      total_amount: string;
      tax_amount: string;
      discount_amount: string;
      final_amount: string;
      notes: string | null;
    })[]
  >("SELECT * FROM invoices WHERE id = ?", [invoiceId]);

  const invoice = invRows[0];
  if (!invoice) redirect("/invoices");

  const [itemRows] = await pool.query<
    (RowDataPacket & {
      id: number;
      product_name: string;
      quantity: number;
      unit_price: string;
      total_price: string;
    })[]
  >("SELECT * FROM invoice_items WHERE invoice_id = ?", [invoiceId]);

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">🧾 تفاصيل الفاتورة</h1>
            <p className="text-gray-600 mt-2">رقم الفاتورة: {invoice.invoice_number}</p>
          </div>
          <div className="flex gap-3 no-print">
            <PrintButton />
            <Link
              href="/invoices"
              className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition"
            >
              ← العودة
            </Link>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-8" id="invoicePrint">
        <div className="border-b pb-6 mb-6">
          <div className="text-center mb-6">
            <h1 className="text-4xl font-bold text-gray-800 mb-2">🛒 سوبر ماركت</h1>
            <p className="text-gray-600">نظام إدارة السوبر ماركت</p>
          </div>
          <div className="grid grid-cols-2 gap-8">
            <div>
              <h3 className="font-bold text-gray-700 mb-2">معلومات الفاتورة:</h3>
              <p className="text-gray-600">
                رقم الفاتورة: <strong>{invoice.invoice_number}</strong>
              </p>
              <p className="text-gray-600">
                التاريخ:{" "}
                <strong>
                  {new Date(invoice.created_at).toLocaleString("ar-SA")}
                </strong>
              </p>
              <p className="text-gray-600">
                طريقة الدفع: <strong>{invoice.payment_method}</strong>
              </p>
            </div>
            <div>
              <h3 className="font-bold text-gray-700 mb-2">معلومات العميل:</h3>
              <p className="text-gray-600">
                الاسم:{" "}
                <strong>{invoice.customer_name ?? "غير محدد"}</strong>
              </p>
            </div>
          </div>
        </div>

        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">المنتجات:</h2>
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                  المنتج
                </th>
                <th className="text-center py-3 px-4 text-sm font-semibold text-gray-700">
                  الكمية
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                  سعر الوحدة
                </th>
                <th className="text-right py-3 px-4 text-sm font-semibold text-gray-700">
                  الإجمالي
                </th>
              </tr>
            </thead>
            <tbody>
              {itemRows.map((item) => (
                <tr key={item.id} className="border-b">
                  <td className="py-3 px-4 text-gray-700">{item.product_name}</td>
                  <td className="py-3 px-4 text-center text-gray-700">{item.quantity}</td>
                  <td className="py-3 px-4 text-gray-700">
                    {Number(item.unit_price).toFixed(2)} ر.س
                  </td>
                  <td className="py-3 px-4 font-semibold text-gray-800">
                    {Number(item.total_price).toFixed(2)} ر.س
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="border-t pt-6">
          <div className="max-w-md mr-auto">
            <div className="space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>المجموع الفرعي:</span>
                <span className="font-semibold">
                  {Number(invoice.total_amount).toFixed(2)} ر.س
                </span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>الضريبة (15%):</span>
                <span className="font-semibold">
                  {Number(invoice.tax_amount).toFixed(2)} ر.س
                </span>
              </div>
              {Number(invoice.discount_amount) > 0 && (
                <div className="flex justify-between text-red-600">
                  <span>الخصم:</span>
                  <span className="font-semibold">
                    -{Number(invoice.discount_amount).toFixed(2)} ر.س
                  </span>
                </div>
              )}
              <div className="flex justify-between text-2xl font-bold text-green-600 border-t pt-2">
                <span>الإجمالي النهائي:</span>
                <span>{Number(invoice.final_amount).toFixed(2)} ر.س</span>
              </div>
            </div>
          </div>
        </div>

        {invoice.notes && (
          <div className="mt-6 p-4 bg-gray-50 rounded-lg">
            <h3 className="font-bold text-gray-700 mb-2">ملاحظات:</h3>
            <p className="text-gray-600">{invoice.notes}</p>
          </div>
        )}

        <div className="mt-8 text-center text-gray-600 text-sm border-t pt-6">
          <p>شكراً لتعاملكم معنا 💚</p>
          <p className="mt-2">© 2026 نظام إدارة السوبر ماركت - جميع الحقوق محفوظة</p>
        </div>
      </div>

      <style>{`
        @media print {
          nav, footer, .no-print { display: none !important; }
          body { background: white; }
          #invoicePrint { box-shadow: none; }
        }
      `}</style>
    </>
  );
}
