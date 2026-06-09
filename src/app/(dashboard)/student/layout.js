import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function StudentLayout({ children }) {
  const session = await getSession();

  if (!session.user) {
    redirect("/auth/login");
  }

  if (session.user.role !== "student") {
    redirect("/issuer/dashboard");
  }

  return children;
}
