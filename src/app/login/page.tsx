import { Suspense } from "react";
import type { Metadata } from "next";
import { AuthPanel } from "@/components/auth-panel";
import { Loading } from "@/components/ui";

export const metadata: Metadata = { title: "Log in" };
export default function LoginPage() { return <Suspense fallback={<Loading />}><AuthPanel /></Suspense>; }
