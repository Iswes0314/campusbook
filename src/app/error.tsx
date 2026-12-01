"use client";

import { Notice } from "@/components/ui";
export default function ErrorPage({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <div className="container narrow-page space-y-5"><h1>Something went wrong.</h1><Notice>We could not load this page. Any booking change must be verified in My bookings.</Notice><button className="button button-primary" onClick={reset}>Try again</button></div>;
}
