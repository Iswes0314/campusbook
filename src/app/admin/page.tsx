import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { BookingDashboard } from "@/components/booking-dashboard";
import { createClient } from "@/utils/supabase/server";
import { redirect } from "next/navigation";
import { Notice } from "@/components/ui";

// Deliberately absent from public navigation. SQL permissions enforce access.
export const metadata: Metadata = { title: "Teacher workspace" };
export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const supabase = await createClient();
  const { data, error } = await supabase.auth.getUser();
  if (error && error.name !== "AuthSessionMissingError") {
    return <div className="container narrow-page"><Notice>Your session could not be verified. Reconnect and reload this page.</Notice></div>;
  }
  if (!data.user) redirect("/login?next=/admin");
  const permission = await supabase.rpc("is_teacher");
  if (permission.error) {
    return <div className="container narrow-page"><Notice>Teacher access could not be verified. Reconnect and reload this page.</Notice></div>;
  }
  if (permission.data !== true) {
    return <div className="container narrow-page"><Notice>This page is for teachers. Ask the project administrator to assign teacher access to your account.</Notice></div>;
  }
  return <div className="container dashboard-page"><AuthGuard teacherOnly><BookingDashboard teacher /></AuthGuard></div>;
}
