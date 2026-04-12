import Link from "next/link";

export function AppShell({
  fullName,
  children,
}: {
  fullName: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <nav className="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
        <div className="container mx-auto px-4">
          <div className="flex items-center justify-between py-4 flex-wrap gap-4">
            <div className="flex items-center gap-8 flex-wrap">
              <Link href="/dashboard" className="text-2xl font-bold">
                🛒 سوبر ماركت
              </Link>
              <div className="hidden md:flex gap-6">
                <Link href="/dashboard" className="hover:text-blue-200 transition">
                  لوحة التحكم
                </Link>
                <Link href="/products" className="hover:text-blue-200 transition">
                  المنتجات
                </Link>
                <Link href="/invoices/new" className="hover:text-blue-200 transition">
                  فاتورة جديدة
                </Link>
                <Link href="/invoices" className="hover:text-blue-200 transition">
                  الفواتير
                </Link>
                <Link href="/settings" className="hover:text-blue-200 transition">
                  الإعدادات
                </Link>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm">مرحباً، {fullName}</span>
              <form action="/api/auth/logout" method="POST">
                <button
                  type="submit"
                  className="bg-red-500 hover:bg-red-600 px-4 py-2 rounded transition"
                >
                  تسجيل خروج
                </button>
              </form>
            </div>
          </div>
        </div>
      </nav>
      <main className="container mx-auto px-4 py-8">{children}</main>
      <footer className="bg-gray-800 text-white mt-12 py-6">
        <div className="container mx-auto px-4 text-center">
          <p>© 2026 نظام إدارة السوبر ماركت. جميع الحقوق محفوظة.</p>
        </div>
      </footer>
    </>
  );
}
