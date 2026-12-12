import type { Config } from "tailwindcss";

import base from "@sagas/tailwind-config/web";

export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  presets: [base],
  theme: {
    extend: {
      fontFamily: {
        sans: ["system-ui", "-apple-system", "sans-serif"],
        serif: ["Georgia", '"Times New Roman"', "serif"],
      },
    },
  },
} satisfies Config;
