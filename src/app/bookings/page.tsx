import type { Metadata } from "next";
import { AuthGuard } from "@/components/auth-guard";
import { BookingDashboard } from "@/components/booking-dashboard";

export const metadata: Metadata = { title: "My bookings" };

export default function BookingsPage() {
  return (
    <div className="container dashboard-page">
      <AuthGuard>
        <BookingDashboard />
      </AuthGuard>
    </div>
  );
}
