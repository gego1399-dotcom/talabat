import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth/session";

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();

  if (!user) redirect("/auth");
  if (!user.roles.some(role => role === "ADMIN" || role === "SUPER_ADMIN")) {
    redirect("/");
  }

  return children;
}
