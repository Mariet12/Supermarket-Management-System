import { redirect } from "next/navigation";
import { getSession } from "./session";

export async function requireUser() {
  const session = await getSession();
  if (!session.userId) redirect("/login");
  return session;
}
