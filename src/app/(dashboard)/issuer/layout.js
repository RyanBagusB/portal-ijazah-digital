import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";

export default async function IssuerLayout({ children }) {
  const session = await getSession();

  if (!session.user) {
    redirect("/auth/issuer/login");
  }

  if (session.user.role !== "issuer") {
    redirect("/student/dashboard");
  }

  return children;
}
