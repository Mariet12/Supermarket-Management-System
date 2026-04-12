import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import { LoginForm } from "./LoginForm";

export const dynamic = "force-dynamic";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: { next?: string; error?: string };
}) {
  const session = await getSession();
  if (session.userId) redirect("/dashboard");
  const params = searchParams;

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-500 to-purple-600">
      <div className="bg-white rounded-2xl shadow-2xl p-8 w-full max-w-md">
        <div className="text-center mb-8">
          <div className="text-6xl mb-4">🛒</div>
          <h1 className="text-3xl font-bold text-gray-800 mb-2">
            نظام إدارة السوبر ماركت
          </h1>
          <p className="text-gray-600">قم بتسجيل الدخول للمتابعة</p>
        </div>
        {params.error === "1" && (
          <div className="alert p-4 rounded-lg mb-4 bg-red-100 text-red-800">
            اسم المستخدم أو كلمة المرور غير صحيحة
          </div>
        )}
        <LoginForm nextPath={params.next ?? "/dashboard"} />
        <div className="mt-6 p-4 bg-blue-50 rounded-lg">
          <p className="text-sm text-gray-700 text-center">
            <strong>بيانات تجريبية:</strong>
            <br />
            اسم المستخدم:{" "}
            <code className="bg-white px-2 py-1 rounded">admin</code>
            <br />
            كلمة المرور:{" "}
            <code className="bg-white px-2 py-1 rounded">admin123</code>
          </p>
        </div>
      </div>
    </div>
  );
}
