import type { Metadata, Viewport } from "next";
import { Providers } from "@/components/providers";
import { SiteShell } from "@/components/site-shell";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "CampusBook · Pacific American School", template: "%s · CampusBook" },
  description: "Find a PAS room and request a time. PAS classroom prototype — bookings are for testing only.",
  applicationName: "CampusBook",
  manifest: "/manifest.json",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "CampusBook" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/apple-touch-icon.png" },
  robots: { index: false, follow: false },
};

export const viewport: Viewport = {
  width: "device-width", initialScale: 1, themeColor: "#122e3b", colorScheme: "light",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      {/* Grammarly can inject body attributes before React hydrates. */}
      <body suppressHydrationWarning>
        <Providers>
          <SiteShell>
            <div className="container pt-5">
              <div className="prototype-notice">
                <span className="prototype-tag">Classroom prototype</span>
                <p>PAS classroom prototype — bookings are for testing only.</p>
              </div>
            </div>
            {children}
          </SiteShell>
        </Providers>
      </body>
    </html>
  );
}
