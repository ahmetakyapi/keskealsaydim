/** @type {import('tailwindcss').Config} */
export default {
  darkMode: ["class"],
  // A tap must not leave a hover behind.
  future: { hoverOnlyWhenSupported: true },
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
      padding: "2rem",
      screens: {
        "2xl": "1400px",
      },
    },
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        // The edge of a field, and the chosen part of a segmented control.
        field: "hsl(var(--field))",
        thumb: "hsl(var(--thumb))",
        ring: "hsl(var(--ring))",
        scrim: "hsl(var(--scrim))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        // Filled controls; see --action in index.css.
        action: {
          DEFAULT: "hsl(var(--action))",
          hover: "hsl(var(--action-hover))",
          foreground: "hsl(var(--action-foreground))",
        },
        "path-b": "hsl(var(--path-b) / <alpha-value>)",
        // The two paths and the ground between them; see index.css.
        "line-a": "hsl(var(--line-a))",
        "line-b": "hsl(var(--line-b))",
        "gap-a": "hsl(var(--gap-a))",
        "gap-b": "hsl(var(--gap-b))",
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        // Elevated app chrome (sidebar, header, table headers).
        surface: {
          DEFAULT: "hsl(var(--surface))",
          raised: "hsl(var(--surface-raised))",
          overlay: "hsl(var(--surface-overlay))",
        },
        // Market direction. Token-driven so both themes stay legible —
        // the old fixed hexes failed contrast on a white background.
        success: {
          DEFAULT: "hsl(var(--success))",
          foreground: "hsl(var(--success-foreground))",
        },
        danger: {
          DEFAULT: "hsl(var(--danger))",
          foreground: "hsl(var(--danger-foreground))",
        },
        warning: {
          DEFAULT: "hsl(var(--warning))",
          foreground: "hsl(var(--warning-foreground))",
        },
      },
      // Controls 12, menus and toasts 16, cards 20, dialogs and sheets 28.
      borderRadius: {
        sm: "0.5rem",
        md: "0.625rem",
        lg: "0.75rem",
        xl: "1rem",
        "2xl": "1.25rem",
        "3xl": "1.75rem",
      },
      boxShadow: {
        float: "var(--shadow-float)",
        modal: "var(--shadow-modal)",
      },
      // What lies over what. No bare numbers in components.
      zIndex: {
        bar: "30",
        search: "40",
        scrim: "50",
        modal: "51",
        menu: "60",
        toast: "70",
        skip: "80",
        top: "90",
      },
      fontFamily: {
        sans: ["'Google Sans'", "system-ui", "-apple-system", "sans-serif"],
      },
      // One step up from Tailwind's defaults: 13px is the floor for a label and
      // 15px is running text. Large sizes tighten as they grow.
      fontSize: {
        xs: ["0.8125rem", { lineHeight: "1.125rem" }],
        sm: ["0.9375rem", { lineHeight: "1.375rem" }],
        base: ["1rem", { lineHeight: "1.5rem" }],
        lg: ["1.125rem", { lineHeight: "1.625rem", letterSpacing: "-0.01em" }],
        xl: ["1.3125rem", { lineHeight: "1.75rem", letterSpacing: "-0.014em" }],
        "2xl": ["1.625rem", { lineHeight: "2rem", letterSpacing: "-0.02em" }],
        "3xl": ["2rem", { lineHeight: "2.375rem", letterSpacing: "-0.024em" }],
        "4xl": ["2.5rem", { lineHeight: "2.75rem", letterSpacing: "-0.028em" }],
      },
      transitionTimingFunction: {
        // Tailwind's `transition-*` utilities read DEFAULT, so every
        // transition picks up the house curve without restating it.
        DEFAULT: "var(--ease-brand)",
        brand: "var(--ease-brand)",
        glide: "var(--ease-glide)",
        sheet: "var(--ease-sheet)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "fade-in": {
          from: { opacity: "0", transform: "translateY(4px)" },
          to: { opacity: "1", transform: "translateY(0)" },
        },
        shimmer: {
          "100%": { transform: "translateX(100%)" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s var(--ease-brand)",
        "accordion-up": "accordion-up 0.2s var(--ease-brand)",
        "fade-in": "fade-in 0.24s var(--ease-brand)",
        shimmer: "shimmer 2s infinite",
      },
      backgroundImage: {
        "gradient-radial": "radial-gradient(var(--tw-gradient-stops))",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
