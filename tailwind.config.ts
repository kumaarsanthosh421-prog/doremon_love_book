import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}", "./lib/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        cream: "#f4fbff",
        bubble: {
          50: "#eaf7ff",
          100: "#cdeaff",
          300: "#7cc9f5",
          500: "#1aa0e8",
          600: "#0b86cc",
          700: "#0a6aa3",
        },
        bell: { 400: "#ffd23f", 500: "#f5b800" },
        heart: { 500: "#ee2a3d", 600: "#d01a2d" },
        ink: "#17334a",
      },
      fontFamily: {
        serif: ['ui-rounded', '"Hiragino Maru Gothic ProN"', '"Trebuchet MS"', "system-ui", "sans-serif"],
      },
      keyframes: {
        floaty: {
          "0%,100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-14px)" },
        },
      },
      animation: { floaty: "floaty 6s ease-in-out infinite" },
    },
  },
  plugins: [],
};
export default config;
