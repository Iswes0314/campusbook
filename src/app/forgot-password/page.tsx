import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth-panel";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Forgot password" };
export default function ForgotPasswordPage() { return <Suspense fallback={<Loading />}><AuthPanel initialMode="reset" /></Suspense>; }
