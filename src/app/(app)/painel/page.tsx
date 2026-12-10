import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";

export const metadata: Metadata = { title: "Painel" };

export default async function DashboardPage() {
  const user = await requireUser();
  return <h1 className="text-2xl font-bold">Olá, {user.name}!</h1>;
}
