import type { StripeElementStyle } from "@stripe/stripe-js";

const baseStyle = {
  fontFamily: '"SN Pro", ui-sans-serif, system-ui, sans-serif',
  fontSize: "16px",
  lineHeight: "20px",
};

export const LIGHT_CARD_ELEMENT_STYLE: StripeElementStyle = {
  base: {
    ...baseStyle,
    color: "#171717",
    "::placeholder": { color: "#6b6c73" },
  },
  invalid: { color: "#e7000b" },
};

export const DARK_CARD_ELEMENT_STYLE: StripeElementStyle = {
  base: {
    ...baseStyle,
    color: "#ffffff",
    "::placeholder": { color: "#9b9b9d" },
  },
  invalid: { color: "#ff6467" },
};
