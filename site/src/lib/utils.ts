import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge classifies `text-*` by looking the suffix up in its own table.
 * Our type scale lives in tailwind.config as custom fontSize keys, which that
 * table has never heard of — so it guessed "colour", and dropped `text-label`
 * whenever a colour class sat beside it in the same call. The class vanished and
 * the element silently inherited its parent's size.
 *
 * Registering the scale here is what makes `cn("text-label", "text-primary-foreground")`
 * keep both. Anything added to `fontSize` in tailwind.config has to be added
 * here too, or it will disappear the same way.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      "font-size": [{ text: ["micro", "label", "caption", "body-sm", "body", "entry", "lead", "title", "button", "heading", "metric"] }],
      h: [{ h: ["control-sm", "control-aux", "control", "control-lg"] }],
      w: [{ w: ["control-sm", "control-aux", "control", "control-lg"] }],
      "min-w": [{ "min-w": ["control-aux"] }],
      rounded: [{ rounded: ["xs"] }],
      duration: [{ duration: ["quick", "card", "panel"] }],
      "shadow": [{ shadow: ["raised", "popover", "overlay"] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
