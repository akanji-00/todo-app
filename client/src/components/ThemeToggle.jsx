import { SunIcon, MoonIcon } from "./icons";

export default function ThemeToggle({ theme = "light", onToggle = () => {} }) {
  const next = theme === "light" ? "dark" : "light";
  return (
    <button className="icon-button" onClick={onToggle} aria-label={`Switch to ${next} mode`}>
      {theme === "light" ? <MoonIcon /> : <SunIcon />}
    </button>
  );
}