import "server-only";
import { redirect } from "next/navigation";
import { getMe, type SessionUser } from "./server-api";

/** For admin Server Components. Sends visitors who are not admins to the login page. */
export async function requireAdminPage(next: string): Promise<SessionUser> {
  const me = await getMe();
  if (!me) redirect(`/login?next=${encodeURIComponent(next)}`);
  if (me.role !== "admin") redirect("/dashboard");
  return me;
}
