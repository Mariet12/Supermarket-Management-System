import { getPool } from "@/lib/db";
import type { RowDataPacket } from "mysql2";
import { getSession } from "@/lib/session";

export default async function SettingsPage({
  searchParams,
}: {
  searchParams: { pw?: string };
}) {
  const session = await getSession();
  const sp = searchParams;

  const pool = getPool();
  const [rows] = await pool.query<
    (RowDataPacket & {
      username: string;
      full_name: string;
      email: string | null;
      created_at: Date;
      updated_at: Date;
    })[]
  >("SELECT username, full_name, email, created_at, updated_at FROM users WHERE id = ?", [
    session.userId!,
  ]);
  const user = rows[0];
  if (!user) return null;

  return (
    <>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-800">⚙️ الإعدادات</h1>
        <p className="text-gray-600 mt-2">إدارة معلومات الحساب والإعدادات</p>
      </div>

      {sp.pw === "ok" && (
        <div className="alert p-4 rounded-lg mb-4 bg-green-100 text-green-800 max-w-3xl">
          تم تحديث كلمة المرور بنجاح
        </div>
      )}
      {sp.pw === "bad" && (
        <div className="alert p-4 rounded-lg mb-4 bg-red-100 text-red-800 max-w-3xl">
          كلمة المرور الحالية غير صحيحة
        </div>
      )}

      <div className="max-w-3xl">
        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">معلومات الحساب</h2>
          <form action="/api/settings/profile" method="POST" className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">اسم المستخدم</label>
              <input
                type="text"
                value={user.username}
                disabled
                readOnly
                className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              />
              <p className="text-xs text-gray-500 mt-1">لا يمكن تعديل اسم المستخدم</p>
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">الاسم الكامل</label>
              <input
                type="text"
                name="full_name"
                defaultValue={user.full_name}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">البريد الإلكتروني</label>
              <input
                type="email"
                name="email"
                defaultValue={user.email ?? ""}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div className="pt-4 border-t">
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                💾 حفظ التغييرات
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">تغيير كلمة المرور</h2>
          <form action="/api/settings/password" method="POST" className="space-y-4">
            <div>
              <label className="block text-gray-700 font-semibold mb-2">كلمة المرور الحالية</label>
              <input
                type="password"
                name="current_password"
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
            </div>
            <div>
              <label className="block text-gray-700 font-semibold mb-2">كلمة المرور الجديدة</label>
              <input
                type="password"
                name="new_password"
                minLength={8}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
              />
              <p className="text-xs text-gray-500 mt-1">يجب أن تكون 8 أحرف على الأقل</p>
            </div>
            <div className="pt-4 border-t">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-semibold transition"
              >
                🔒 تحديث كلمة المرور
              </button>
            </div>
          </form>
        </div>

        <div className="bg-gradient-to-r from-blue-500 to-purple-600 rounded-xl shadow-lg p-6 text-white">
          <h2 className="text-xl font-bold mb-4">معلومات النظام</h2>
          <div className="space-y-2 text-sm">
            <p>
              📅 تاريخ التسجيل:{" "}
              {new Date(user.created_at).toLocaleDateString("ar-SA")}
            </p>
            <p>
              🕐 آخر تحديث:{" "}
              {new Date(user.updated_at).toLocaleString("ar-SA")}
            </p>
            <p>💻 نظام إدارة السوبر ماركت - Next.js / Vercel</p>
          </div>
        </div>
      </div>
    </>
  );
}
