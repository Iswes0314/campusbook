import type { Metadata } from "next";
import { AuthCallback } from "@/components/auth-callback";

export const metadata: Metadata = { title: "Verify email" };
export default function CallbackPage() { return <AuthCallback />; }
