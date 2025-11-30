import { useState, useEffect } from "react";

/**
 * Custom hook quản lý theme (light / dark / system)
 * @returns [theme, setTheme] - theme hiện tại và setter để thay đổi theme
 */
export function useTheme() {
  // Lấy theme từ localStorage, mặc định "system"
  const [theme, setTheme] = useState(localStorage.getItem("theme") || "system");

  useEffect(() => {
    const root = document.documentElement;

    // Hàm áp dụng theme cho document
    const applyTheme = (t) => {
      if (t === "dark") {
        root.classList.add("dark");
        root.setAttribute("data-theme", "dark");
      } else {
        root.classList.remove("dark");
        root.setAttribute("data-theme", "light");
      }
    };

    if (theme === "system") {
      // Kiểm tra hệ thống (OS) đang ở chế độ dark hay light
      const sysTheme = window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light";
      applyTheme(sysTheme);
    } else {
      applyTheme(theme);
    }

    // Lưu theme hiện tại vào localStorage
    localStorage.setItem("theme", theme);
  }, [theme]);

  return [theme, setTheme];
}
