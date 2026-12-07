import { redirect } from "next/navigation";
import { getActiveSession } from "@/lib/auth";
import { ROLE_HOME } from "@/lib/constants";

export default async function DashboardIndex() {
  const session = await getActiveSession();
  if (!session) redirect("/login");
  redirect(ROLE_HOME[session.role]);
}
