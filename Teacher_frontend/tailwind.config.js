/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  darkMode: ["class", '[data-theme="dark"]'], // Cấu hình Dark mode chuẩn
  theme: {
    extend: {
      colors: {
        primary: "#3b82f6", // Màu xanh thương hiệu
      },
    },
  },
  plugins: [],
};
