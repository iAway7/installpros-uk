import type { Metadata } from "next";
import { PhotoRequest } from "@/components/photo-request";
import { THANK_YOU } from "@/lib/thank-you";

/* Reached from a form, never from a search: this stays out of the index after
   the domain moves too, when the site-wide noindex in the layout is lifted. */
export const metadata: Metadata = {
  title: { absolute: "Thank You | Install Pros®" },
  robots: { index: false, follow: false },
};

export default function ThankYouPage() {
  return <PhotoRequest page={THANK_YOU["thank-you-game-simulators"]} />;
}
