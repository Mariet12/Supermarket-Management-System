"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

type Product = { id: number; name: string; price: number; quantity: number };

type CartItem = Product & { cartQty: number };

export function NewInvoiceClient({ products }: { products: Product[] }) {
  const router = useRouter();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [filter, setFilter] = useState("");
  const [discount, setDiscount] = useState(0);
  const [customerName, setCustomerName] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("نقدي");
  const [notes, setNotes] = useState("");

  function addToCart(p: Product) {
    setCart((prev) => {
      const existing = prev.find((x) => x.id === p.id);
      if (existing) {
        if (existing.cartQty < p.quantity) {
          return prev.map((x) =>
            x.id === p.id ? { ...x, cartQty: x.cartQty + 1 } : x
          );
        }
        alert("الكمية المطلوبة أكبر من المتوفر في المخزون");
        return prev;
      }
      return [...prev, { ...p, cartQty: 1 }];
    });
  }

  function removeFromCart(id: number) {
    setCart((prev) => prev.filter((x) => x.id !== id));
  }

  function updateQty(id: number, delta: number) {
    setCart((prev) => {
      const item = prev.find((x) => x.id === id);
      if (!item) return prev;
      const next = item.cartQty + delta;
      if (next <= 0) return prev.filter((x) => x.id !== id);
      if (next > item.quantity) {
        alert("الكمية المطلوبة أكبر من المتوفر في المخزون");
        return prev;
      }
      return prev.map((x) => (x.id === id ? { ...x, cartQty: next } : x));
    });
  }

  const subtotal = cart.reduce((s, i) => s + i.price * i.cartQty, 0);
  const tax = subtotal * 0.15;
  const total = subtotal + tax - discount;

  const q = filter.toLowerCase();
  const visible = products.filter(
    (p) => !q || p.name.toLowerCase().includes(q) || String(p.id).includes(q)
  );

  async function saveInvoice() {
    if (cart.length === 0) {
      alert("يرجى إضافة منتجات للفاتورة");
      return;
    }
    const data = {
      items: cart.map((item) => ({
        product_id: item.id,
        product_name: item.name,
        quantity: item.cartQty,
        unit_price: item.price,
        total_price: item.price * item.cartQty,
      })),
      total_amount: subtotal,
      tax_amount: tax,
      discount_amount: discount,
      final_amount: total,
      payment_method: paymentMethod,
      customer_name: customerName,
      notes,
    };
    try {
      const res = await fetch("/api/invoices/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = (await res.json()) as {
        success?: boolean;
        invoice_id?: number;
        invoice_number?: string;
        error?: string;
      };
      if (result.success && result.invoice_id) {
        alert(`تم حفظ الفاتورة!\nرقم الفاتورة: ${result.invoice_number}`);
        router.push(`/invoices/${result.invoice_id}`);
        router.refresh();
      } else {
        alert("حدث خطأ: " + (result.error ?? ""));
      }
    } catch {
      alert("حدث خطأ في الاتصال بالخادم");
    }
  }

  function clearCart() {
    if (confirm("هل أنت متأكد من مسح جميع المنتجات؟")) setCart([]);
  }

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">🧾 إنشاء فاتورة جديدة</h1>
        <p className="text-gray-600 mt-2">أضف المنتجات واحفظ الفاتورة</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">البحث عن منتج</h2>
            <div className="flex gap-4">
              <input
                type="text"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                placeholder="ابحث بالاسم أو امسح الباركود..."
                className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none text-lg"
              />
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-lg p-6">
            <h2 className="text-xl font-bold text-gray-800 mb-4">المنتجات المتاحة</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
              {visible.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => addToCart(p)}
                  className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 transition text-right w-full"
                >
                  <div className="font-semibold text-gray-800">{p.name}</div>
                  <div className="text-sm text-gray-600 mt-1">
                    السعر: {p.price.toFixed(2)} ر.س
                  </div>
                  <div className="text-sm text-gray-600">المتوفر: {p.quantity}</div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-lg p-6 sticky top-4">
            <h2 className="text-xl font-bold text-gray-800 mb-4">تفاصيل الفاتورة</h2>
            <div className="mb-4">
              <label className="block text-gray-700 font-semibold mb-2">
                اسم العميل (اختياري)
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="mb-4">
              <h3 className="font-semibold text-gray-700 mb-2">المنتجات المحددة:</h3>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {cart.length === 0 ? (
                  <p className="text-gray-500 text-sm text-center py-4">لا توجد منتجات</p>
                ) : (
                  cart.map((item) => (
                    <div key={item.id} className="bg-gray-50 p-3 rounded-lg">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1">
                          <div className="font-semibold text-sm text-gray-800">
                            {item.name}
                          </div>
                          <div className="text-xs text-gray-600">
                            {item.price.toFixed(2)} ر.س × {item.cartQty}
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeFromCart(item.id)}
                          className="text-red-500 hover:text-red-700"
                        >
                          ✕
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, -1)}
                            className="bg-gray-300 hover:bg-gray-400 w-6 h-6 rounded text-sm"
                          >
                            -
                          </button>
                          <span className="text-sm font-semibold">{item.cartQty}</span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.id, 1)}
                            className="bg-gray-300 hover:bg-gray-400 w-6 h-6 rounded text-sm"
                          >
                            +
                          </button>
                        </div>
                        <span className="font-bold text-green-600">
                          {(item.price * item.cartQty).toFixed(2)} ر.س
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
            <div className="border-t pt-4 space-y-2">
              <div className="flex justify-between text-gray-700">
                <span>المجموع:</span>
                <span className="font-semibold">{subtotal.toFixed(2)} ر.س</span>
              </div>
              <div className="flex justify-between text-gray-700">
                <span>الضريبة (15%):</span>
                <span className="font-semibold">{tax.toFixed(2)} ر.س</span>
              </div>
              <div className="flex justify-between items-center text-gray-700">
                <label>الخصم:</label>
                <input
                  type="number"
                  value={discount}
                  step={0.01}
                  min={0}
                  onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                  className="w-24 px-2 py-1 border border-gray-300 rounded text-left"
                />
              </div>
              <div className="flex justify-between text-xl font-bold text-green-600 border-t pt-2">
                <span>الإجمالي النهائي:</span>
                <span>{total.toFixed(2)} ر.س</span>
              </div>
            </div>
            <div className="mt-4">
              <label className="block text-gray-700 font-semibold mb-2">طريقة الدفع</label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              >
                <option value="نقدي">نقدي</option>
                <option value="بطاقة">بطاقة</option>
                <option value="آجل">آجل</option>
              </select>
            </div>
            <div className="mt-4">
              <label className="block text-gray-700 font-semibold mb-2">
                ملاحظات (اختياري)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="mt-6 space-y-3">
              <button
                type="button"
                onClick={saveInvoice}
                className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-lg font-semibold transition shadow-lg"
              >
                💾 حفظ الفاتورة
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="w-full bg-red-600 hover:bg-red-700 text-white py-3 rounded-lg font-semibold transition"
              >
                🗑️ مسح الكل
              </button>
              <Link
                href="/invoices"
                className="block w-full bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold transition text-center"
              >
                ← العودة للفواتير
              </Link>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
