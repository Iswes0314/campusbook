import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { ResetPasswordForm } from "@/components/reset-password-form";

export const metadata: Metadata = { title: "Reset password" };
export default function ResetPasswordPage() { return <div className="container narrow-page"><AuthGuard><ResetPasswordForm /></AuthGuard></div>; }
