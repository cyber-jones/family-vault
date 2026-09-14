"use client";

import { useAuth } from "@/context/AuthContext";
import { avatarStyle } from "@/lib/ui-utils";
import ThemeToggle from "./ThemeToggle";

export default function FamilyMemberSelector() {
  const { familyMembers, selectPerson, logout } = useAuth();

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-md text-center animate-fadeIn">
        <div className="text-4xl mb-3">👋</div>
        <h1 className="text-3xl font-display font-bold mb-1">Hey there!</h1>
        <p className="text-slate-500 dark:text-slate-400 text-sm mb-8">
          Tap your name to see your photos and files
        </p>

        <div className="grid grid-cols-2 gap-3.5">
          {familyMembers.map((name) => {
            const style = avatarStyle(name);
            return (
              <button
                key={name}
                onClick={() => selectPerson(name)}
                className="card p-6 flex flex-col items-center gap-3 hover:-translate-y-0.5 hover:shadow-warm transition-all duration-150"
              >
                <div
                  className={`w-14 h-14 rounded-full ${style.bg} ${style.text} flex items-center justify-center font-display font-bold text-xl ring-4 ${style.ring}`}
                >
                  {name.charAt(0).toUpperCase()}
                </div>
                <span className="font-semibold">{name}</span>
              </button>
            );
          })}
        </div>

        {familyMembers.length === 0 && (
          <p className="text-sm text-slate-500 card p-6">
            No family members configured yet. Set{" "}
            <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
              FAMILY_MEMBERS
            </code>{" "}
            in your <code className="text-xs bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">.env.local</code> file.
          </p>
        )}

        <button onClick={logout} className="btn-ghost mt-8 text-sm mx-auto">
          Not you? Log out
        </button>
      </div>
    </div>
  );
}
