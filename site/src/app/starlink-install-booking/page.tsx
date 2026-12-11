import type { Metadata } from "next";
import { PaymentReceived } from "@/components/payment-received";
import { AFTER_PAYMENT } from "@/lib/after-payment";

const page = AFTER_PAYMENT["starlink-install-booking"];

/* Reached from a payment link, never from a search: this stays out of the
   index after the domain moves too, when the site-wide noindex is lifted. */
export const metadata: Metadata = {
  title: { absolute: "Deposit Received | Install Pros®" },
  robots: { index: false, follow: false },
};

export default function StarlinkInstallBookingPage() {
  return <PaymentReceived page={page} />;
}
