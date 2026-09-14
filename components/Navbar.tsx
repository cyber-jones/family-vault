"use client";

import { useState } from "react";
import { useAuth } from "@/context/AuthContext";
import { avatarStyle } from "@/lib/ui-utils";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { currentPerson, familyMembers, selectPerson, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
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
          <div className="relative">
            <button
              onClick={() => setMenuOpen((o) => !o)}
              className="flex items-center gap-2 pl-2 pr-3 py-1.5 rounded-2xl card hover:bg-warm-50 dark:hover:bg-slate-800"
            >
              <div className={`w-7 h-7 rounded-full ${style.bg} ${style.text} flex items-center justify-center font-display font-semibold text-xs`}>
                {currentPerson?.charAt(0).toUpperCase()}
              </div>
              <span className="text-sm font-medium">{currentPerson}</span>
              <span className="text-xs text-slate-400">▾</span>
            </button>

            {menuOpen && (
              <>
                <div className="fixed inset-0 z-10" onClick={() => setMenuOpen(false)} />
                <div className="absolute right-0 mt-2 w-52 card p-1.5 z-20 shadow-lg animate-fadeIn">
                  <p className="text-xs text-slate-400 px-2.5 pt-1.5 pb-1">Switch profile</p>
                  {familyMembers.map((name) => {
                    const s = avatarStyle(name);
                    return (
                      <button
                        key={name}
                        onClick={() => {
                          selectPerson(name);
                          setMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-2 text-left px-2.5 py-2 rounded-xl text-sm hover:bg-warm-50 dark:hover:bg-slate-800 ${
                          name === currentPerson ? "font-semibold text-warm-600 dark:text-warm-400" : ""
                        }`}
                      >
                        <span className={`w-5 h-5 rounded-full ${s.bg} ${s.text} flex items-center justify-center text-[10px] font-bold`}>
                          {name.charAt(0).toUpperCase()}
                        </span>
                        {name}
                      </button>
                    );
                  })}
                  <div className="h-px bg-warm-100 dark:bg-slate-800 my-1.5" />
                  <button
                    onClick={logout}
                    className="w-full text-left px-2.5 py-2 rounded-xl text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40"
                  >
                    Log out
                  </button>
                </div>
              </>
            )}
          </div>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
