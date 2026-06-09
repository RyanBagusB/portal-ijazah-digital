import { redirect } from "next/navigation";
import { getSession } from "@/lib/session";
import AuthLayoutClient from "./AuthLayoutClient";

export default async function AuthLayout({ children }) {
  const session = await getSession();

  if (session.user?.role === "student") {
    redirect("/student/dashboard");
  }

  if (session.user?.role === "issuer") {
    redirect("/issuer/dashboard");
  }

  return <AuthLayoutClient>{children}</AuthLayoutClient>;
}
