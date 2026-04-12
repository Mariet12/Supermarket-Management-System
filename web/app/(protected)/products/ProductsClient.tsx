"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { ProductRow } from "./page";

export function ProductsClient({
  products,
  categories,
  initialSearch,
  initialCategory,
}: {
  products: ProductRow[];
  categories: { id: number; name: string }[];
  initialSearch: string;
  initialCategory: string;
}) {
  const router = useRouter();
  const [addOpen, setAddOpen] = useState(false);
  const [editProduct, setEditProduct] = useState<ProductRow | null>(null);

  async function onDelete(id: number) {
    if (!confirm("هل أنت متأكد من حذف هذا المنتج؟")) return;
    const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
    if (res.ok) router.refresh();
    else alert("فشل الحذف");
  }

  async function onEditSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!editProduct) return;
    const fd = new FormData(e.currentTarget);
    const res = await fetch(`/api/products/${editProduct.id}`, {
      method: "PATCH",
      body: fd,
    });
    if (res.ok) {
      setEditProduct(null);
      router.refresh();
    } else {
      const j = await res.json().catch(() => ({}));
      alert((j as { error?: string }).error ?? "فشل التحديث");
    }
  }

  return (
    <>
      <div className="mb-8">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">📦 إدارة المنتجات</h1>
            <p className="text-gray-600 mt-2">إضافة وتعديل وحذف المنتجات</p>
          </div>
          <button
            type="button"
            onClick={() => setAddOpen(true)}
            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold shadow-lg transition"
          >
            + إضافة منتج جديد
          </button>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
        <form
          method="GET"
          className="grid grid-cols-1 md:grid-cols-3 gap-4"
        >
          <input
            type="text"
            name="search"
            defaultValue={initialSearch}
            placeholder="البحث بالاسم أو الباركود..."
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          />
          <select
            name="category"
            defaultValue={initialCategory}
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
          >
            <option value="">جميع الفئات</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <div className="flex gap-2">
            <button
              type="submit"
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-semibold transition"
            >
              🔍 بحث
            </button>
            <a
              href="/products"
              className="flex-1 bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg font-semibold transition text-center"
            >
              🔄 إعادة تعيين
            </a>
          </div>
        </form>
      </div>

      <div className="bg-white rounded-xl shadow-lg overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50">
              <tr>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  الاسم
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  الباركود
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  الفئة
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  السعر
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  الكمية
                </th>
                <th className="text-right py-4 px-4 text-sm font-semibold text-gray-700">
                  تاريخ الانتهاء
                </th>
                <th className="text-center py-4 px-4 text-sm font-semibold text-gray-700">
                  إجراءات
                </th>
              </tr>
            </thead>
            <tbody>
              {products.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-gray-500">
                    لا توجد منتجات. قم بإضافة منتج جديد للبدء.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr key={product.id} className="border-b hover:bg-gray-50 transition">
                    <td className="py-4 px-4">
                      <div className="font-semibold text-gray-800">{product.name}</div>
                      {product.quantity <= product.min_quantity && (
                        <span className="text-xs bg-orange-100 text-orange-700 px-2 py-1 rounded">
                          مخزون منخفض
                        </span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {product.barcode ?? "-"}
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {product.category_name ?? "بدون فئة"}
                    </td>
                    <td className="py-4 px-4 font-semibold text-green-600">
                      {product.price.toFixed(2)} ر.س
                    </td>
                    <td className="py-4 px-4">
                      <span
                        className={
                          product.quantity <= product.min_quantity
                            ? "text-orange-600 font-bold"
                            : "text-gray-700"
                        }
                      >
                        {product.quantity}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-gray-600">
                      {product.expiry_date ?? "-"}
                    </td>
                    <td className="py-4 px-4">
                      <div className="flex justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditProduct(product)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded text-sm transition"
                        >
                          تعديل
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(product.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded text-sm transition"
                        >
                          حذف
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {addOpen && (
        <Modal title="إضافة منتج جديد" onClose={() => setAddOpen(false)}>
          <form action="/api/products" method="POST" className="space-y-4">
            <ProductFields categories={categories} />
            <div className="flex gap-4 mt-6">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
              >
                حفظ المنتج
              </button>
              <button
                type="button"
                onClick={() => setAddOpen(false)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold transition"
              >
                إلغاء
              </button>
            </div>
          </form>
        </Modal>
      )}

      {editProduct && (
        <Modal title="تعديل المنتج" onClose={() => setEditProduct(null)}>
          <form onSubmit={onEditSubmit} className="space-y-4">
            <ProductFields
              categories={categories}
              product={editProduct}
              prefix="edit"
            />
            <div className="flex gap-4 mt-6">
              <button
                type="submit"
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-lg font-semibold transition"
              >
                حفظ التغييرات
              </button>
              <button
                type="button"
                onClick={() => setEditProduct(null)}
                className="flex-1 bg-gray-600 hover:bg-gray-700 text-white py-3 rounded-lg font-semibold transition"
              >
                إلغاء
              </button>
            </div>
          </form>
        </Modal>
      )}
    </>
  );
}

function Modal({
  title,
  children,
  onClose,
}: {
  title: string;
  children: React.ReactNode;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl shadow-2xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">{title}</h2>
        {children}
      </div>
      <button
        type="button"
        className="absolute inset-0 -z-10"
        aria-label="close"
        onClick={onClose}
      />
    </div>
  );
}

function ProductFields({
  categories,
  product,
  prefix = "add",
}: {
  categories: { id: number; name: string }[];
  product?: ProductRow;
  prefix?: string;
}) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div>
        <label className="block text-gray-700 font-semibold mb-2">اسم المنتج *</label>
        <input
          type="text"
          name="name"
          required
          defaultValue={product?.name}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">الباركود</label>
        <input
          type="text"
          name="barcode"
          defaultValue={product?.barcode ?? ""}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">الفئة</label>
        <select
          name="category_id"
          defaultValue={product?.category_id ?? ""}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="">اختر الفئة</option>
          {categories.map((c) => (
            <option key={`${prefix}-${c.id}`} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">السعر *</label>
        <input
          type="number"
          step="0.01"
          name="price"
          required
          defaultValue={product?.price}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">سعر التكلفة</label>
        <input
          type="number"
          step="0.01"
          name="cost_price"
          defaultValue={product?.cost_price ?? ""}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">الكمية *</label>
        <input
          type="number"
          name="quantity"
          required
          defaultValue={product?.quantity}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">
          الحد الأدنى للكمية
        </label>
        <input
          type="number"
          name="min_quantity"
          defaultValue={product?.min_quantity ?? 5}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">تاريخ الانتهاء</label>
        <input
          type="date"
          name="expiry_date"
          defaultValue={product?.expiry_date ?? ""}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
      <div className="md:col-span-2">
        <label className="block text-gray-700 font-semibold mb-2">الوصف</label>
        <textarea
          name="description"
          rows={3}
          defaultValue={product?.description ?? ""}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
        />
      </div>
    </div>
  );
}
