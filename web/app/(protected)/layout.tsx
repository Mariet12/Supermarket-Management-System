import { requireUser } from "@/lib/auth";
import { AppShell } from "@/components/AppShell";

/** صفحات تستخدم قاعدة البيانات والجلسات — لا تُجمَّد أثناء البناء */
export const dynamic = "force-dynamic";

export default async function ProtectedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await requireUser();
  return (
    <AppShell fullName={session.fullName ?? session.username ?? "مستخدم"}>
      {children}
    </AppShell>
  );
}
