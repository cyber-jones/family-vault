"use client";

import { useAuth } from "@/context/AuthContext";
import { avatarStyle } from "@/lib/ui-utils";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { currentPerson, logout } = useAuth();
  const style = avatarStyle(currentPerson || "");

  return (
    <header className="sticky top-0 z-40 backdrop-blur bg-cream/85 dark:bg-slate-950/85 border-b border-warm-100 dark:border-slate-800">
      <div className="max-w-4xl mx-auto px-4 h-16 flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-br from-warm-400 to-warm-600 flex items-center justify-center text-lg shadow-sm">
            🏡
          </div>
          <span className="font-display font-bold hidden sm:block">Family Vault</span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-2xl card">
            <div className={`w-7 h-7 rounded-full ${style.bg} ${style.text} flex items-center justify-center font-display font-semibold text-xs`}>
              {currentPerson?.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm font-medium">{currentPerson}</span>
          </div>

          <button onClick={logout} className="btn-ghost text-sm">
            Log out
          </button>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
