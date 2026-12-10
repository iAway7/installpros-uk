/**
 * The pages a WordPress quote form (Paperform) sends people to once it is
 * filled in: step 2 of 4, where they send photos so the quote can be worked
 * out without a visit. Wording from the WordPress pages (backup of 3 December
 * 2026); the email subjects are the ones its "Send Images via Email" buttons
 * used.
 *
 * Which form lands where is set in Paperform, not here. On 10 December 2026:
 * most forms go to /thank-you/, the boat and the vehicle forms to
 * /thank-you-marine/, the simulator form to /thank-you-game-simulators/, and
 * nothing to /thank-you-security/. The forms on the funnel never come here:
 * they end on the funnel's own thank-you pages.
 */
export interface ThankYou {
  title: string;
  /** The request, with the middle part in bold as WordPress had it. */
  text: [before: string, strong: string, after: string];
  /** The second step's name in the list of four. */
  step: string;
  /** The first WhatsApp message, written for them. */
  message: string;
  subject: string;
}

const PROPERTY: Pick<ThankYou, "title" | "text" | "step"> = {
  title: "Next: Show Us the Exterior of Your Property",
  text: [
    "We’ll be in touch right away to discuss the perfect setup for your property. To give us a head start, please send a few photos of the ",
    "exterior",
    " of your property via WhatsApp or email.",
  ],
  step: "Send images of your property",
};

export const THANK_YOU = {
  "thank-you": {
    ...PROPERTY,
    message: "Hi Install Pros, I’ve just requested a quote. Here are photos of my property:",
    subject: "Property Images for Starlink Installation",
  },
  "thank-you-marine": {
    title: "Next: Show Us Your Boat",
    text: [
      "We’ll be in touch right away to discuss the perfect setup for your boat. To give us a head start, please send a few photos of the ",
      "exterior and interior",
      " of your boat via WhatsApp or email.",
    ],
    step: "Send us photos of your boat",
    // The vehicle form lands here too, so the message does not say what the photos show.
    message: "Hi Install Pros, I’ve just requested a Starlink quote. Here are my photos:",
    subject: "Boat Images for Starlink Installation",
  },
  "thank-you-security": {
    ...PROPERTY,
    message: "Hi Install Pros, I’ve just requested a security quote. Here are photos of my property:",
    subject: "Property Images for Security Quote",
  },
  "thank-you-game-simulators": {
    title: "Next: Show Us Your Space",
    text: [
      "We’ll be in touch shortly to discuss the ideal setup. To help us get started, please send a few photos of the ",
      "space’s interior",
      ". We’ll also need the dimensions. If you need a custom setup, just message us using WhatsApp or email below.",
    ],
    step: "Send us photos of your space",
    message: "Hi Install Pros, I’ve just requested a gaming simulator quote. Here are photos of my space and its dimensions:",
    subject: "Images for Gaming Simulators",
  },
} satisfies Record<string, ThankYou>;

export type ThankYouSlug = keyof typeof THANK_YOU;
