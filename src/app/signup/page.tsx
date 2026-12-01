import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth-panel";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Sign up" };
export default function SignupPage() { return <Suspense fallback={<Loading />}><AuthPanel initialMode="signup" /></Suspense>; }
