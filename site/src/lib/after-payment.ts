/**
 * The pages a customer comes back to once a payment has gone through. Which
 * payment link returns to which page is set on the link, in Stripe, so the
 * five keep their WordPress addresses. Wording from the WordPress pages
 * (backup of 3 December 2026).
 *
 * WordPress drew the steps in a timeline widget and numbered them by hand:
 * the network page jumped from 2 to 4 and the security page had two step 2s.
 * Here they are numbered by their place in the list. The live pages no longer
 * show them (checked 10 December 2026: the heading sits over an empty box and
 * the widget's plugin is gone), so this wording comes from the page data.
 *
 * These are plain pages, as they were in WordPress: nothing here can tell
 * whether a payment was made, so they never state an amount or an order.
 */
export interface AppLinks {
  name: string;
  ios: string;
  android: string;
}

export interface PaymentStep {
  title: string;
  text: string[];
  /** Short points under the text. */
  list?: string[];
  /** Apps to have ready before the visit. `intro` says who needs the app. */
  apps?: { intro?: string; app: AppLinks }[];
}

export interface AfterPayment {
  title: string;
  /** The heading over the steps. */
  process: string;
  steps: PaymentStep[];
  /** How the coordinators introduce themselves; the Starlink pages name Starlink. */
  coordinators: string;
}

/**
 * The chat reopens with this written, so the bookings team sees why the
 * customer is back. The same words on every page, as WordPress had them: the
 * team knows the message, and it reached them about four times a month in 2026.
 */
export const PAID_MESSAGE = "I have just paid the deposit";

const STARLINK_APP: AppLinks = {
  name: "Starlink app",
  ios: "https://apps.apple.com/gb/app/starlink/id1537177988",
  android: "https://play.google.com/store/apps/details?id=com.starlink.mobile&hl=en_GB",
};
const DECO_APP: AppLinks = {
  name: "Deco app",
  ios: "https://apps.apple.com/gb/app/tp-link-deco/id1186159417",
  android: "https://play.google.com/store/apps/details?id=com.tplink.tpm5&hl=en_GB",
};

const ALWAYS = "Remember, we are always available for tech support should you need it.";
const ANYTIME = "You can contact us anytime, we will always respond.";

const DATE: PaymentStep = {
  title: "Date Confirmation",
  text: ["We’ll contact you shortly to confirm your installation date and let you know which of our engineers will be attending your property."],
};
const UPDATES: PaymentStep = {
  title: "Live Updates",
  text: [
    "We’ll keep you in the loop about arrival times. Please make sure you are available on the day of install but please allow for a 3 hour arrival window.",
    ANYTIME,
  ],
};
const APPS: PaymentStep = {
  title: "Download Apps",
  text: ["For the smoothest install, please download the following apps. Your engineer will look after everything else."],
  apps: [{ app: STARLINK_APP }, { intro: "If you’re having WiFi extenders or boosters, please download the app below:", app: DECO_APP }],
};
const DONE: PaymentStep = {
  title: "Install Complete",
  text: ["We’ll have you up and running in no time!", ALWAYS],
};

const STARLINK_TEAM =
  "With years of hands-on experience managing Starlink installs across the UK, we are here to make sure your setup goes smoothly from start to finish.";
const TEAM = "With years of hands-on experience managing installs across the UK, we are here to make sure your setup goes smoothly from start to finish.";

const STARLINK_INSTALL: Omit<AfterPayment, "title"> = {
  process: "Our install process",
  steps: [
    DATE,
    APPS,
    UPDATES,
    { title: "Install Complete", text: ["Congratulations, you are now set up with high speed internet from space.", ALWAYS] },
  ],
  coordinators: STARLINK_TEAM,
};

export const AFTER_PAYMENT = {
  "starlink-booking-payment": { title: "Payment Received.", ...STARLINK_INSTALL },
  "starlink-install-booking": { title: "Deposit Received.", ...STARLINK_INSTALL },
  "starlink-survey-booking": {
    title: "Survey Payment Received.",
    process: "Our survey process",
    steps: [
      {
        title: "Date Confirmation",
        text: ["We’ll contact you shortly to confirm your survey date and let you know which of our engineers will be attending your property."],
      },
      {
        title: "Live Updates",
        text: [
          "We’ll keep you in the loop about arrival times. Please make sure you are available on the day of survey but please also allow for a 3 hour arrival window.",
          ANYTIME,
        ],
      },
      {
        title: "Survey Starts",
        text: ["A Starlink installation survey ensures the best setup for reliable connectivity."],
        list: ["Site inspection", "Obstruction check", "Signal testing", "Mounting options", "Additional equipment"],
      },
      {
        title: "Survey Complete",
        text: [
          "If we’re confident Starlink will perform well at your property, we’ll provide a detailed installation specification along with a clear breakdown of costs. Once you’re happy to proceed, we’ll schedule your installation at the earliest available date.",
        ],
      },
    ],
    coordinators: STARLINK_TEAM,
  },
  "networking-booking-payment": {
    title: "Payment Received.",
    process: "Our install process",
    steps: [DATE, UPDATES, DONE],
    coordinators: TEAM,
  },
  "security-booking-payment": {
    title: "Payment Received.",
    process: "Our install process",
    steps: [
      DATE,
      UPDATES,
      {
        title: "Your Responsibilities",
        text: ["You are responsible for making sure there is power and internet available where you would like the security system set up."],
      },
      DONE,
    ],
    coordinators: TEAM,
  },
} satisfies Record<string, AfterPayment>;

export type AfterPaymentSlug = keyof typeof AFTER_PAYMENT;
