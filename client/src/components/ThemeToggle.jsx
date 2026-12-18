import { Moon, Sun } from "lucide-react";
import { useTheme } from "../context/theme.js";

export default function ThemeToggle({ className = "" }) {
  const { theme, toggleTheme } = useTheme();
  const nextTheme = theme === "dark" ? "light" : "dark";
  const Icon = theme === "dark" ? Sun : Moon;

  return (
    <button
      aria-label={`Switch to ${nextTheme} mode`}
      aria-pressed={theme === "dark"}
      className={`grid size-10 shrink-0 place-items-center rounded-xl border border-sweety-border bg-white text-sweety-primary transition-colors hover:bg-sweety-soft ${className}`}
      onClick={toggleTheme}
      title={`Switch to ${nextTheme} mode`}
      type="button"
    >
      <Icon aria-hidden="true" size={18} />
    </button>
  );
}
