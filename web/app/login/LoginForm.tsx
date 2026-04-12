"use client";

import { useState } from "react";

export function LoginForm({ nextPath }: { nextPath: string }) {
  const [pending, setPending] = useState(false);

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setPending(true);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const username = String(fd.get("username") ?? "");
    const password = String(fd.get("password") ?? "");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password, next: nextPath }),
      });
      const data = (await res.json()) as { ok?: boolean; redirect?: string };
      if (data.ok && data.redirect) {
        window.location.href = data.redirect;
        return;
      }
      window.location.href = "/login?error=1";
    } catch {
      window.location.href = "/login?error=1";
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-6">
      <div>
        <label className="block text-gray-700 font-semibold mb-2">اسم المستخدم</label>
        <input
          type="text"
          name="username"
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          placeholder="أدخل اسم المستخدم"
        />
      </div>
      <div>
        <label className="block text-gray-700 font-semibold mb-2">كلمة المرور</label>
        <input
          type="password"
          name="password"
          required
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none transition"
          placeholder="أدخل كلمة المرور"
        />
      </div>
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-gradient-to-r from-blue-500 to-blue-700 text-white font-bold py-3 rounded-lg hover:from-blue-600 hover:to-blue-800 transition duration-300 shadow-lg disabled:opacity-60"
      >
        {pending ? "جاري الدخول…" : "تسجيل الدخول"}
      </button>
    </form>
  );
}
