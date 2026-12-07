"use client";

import { useState, FormEvent } from "react";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "./ThemeToggle";

export default function Login() {
  const { familyMembers, login } = useAuth();
  const [person, setPerson] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      await login(person, password);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Login failed");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10">
      <div className="absolute top-5 right-5">
        <ThemeToggle />
      </div>

      <div className="w-full max-w-sm">
        <div className="flex flex-col items-center mb-8 animate-fadeIn">
          <div className="w-20 h-20 rounded-4xl bg-gradient-to-br from-warm-400 to-warm-600 flex items-center justify-center text-4xl shadow-warm">
            🏡
          </div>
          <h1 className="mt-5 text-3xl font-display font-bold text-center">Welcome home</h1>
          <p className="text-slate-500 dark:text-slate-400 text-sm mt-2 text-center max-w-[26ch]">
            Your family&apos;s private space for photos and files, all in one place.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="card p-6 space-y-4 animate-fadeIn">
          <div>
            <label htmlFor="family-member" className="text-sm font-semibold mb-1.5 block">
              Your name
            </label>
            <select
              id="family-member"
              autoFocus
              className="input"
              value={person}
              onChange={(e) => setPerson(e.target.value)}
              required
            >
              <option value="">Choose your name</option>
              {familyMembers.map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="family-password" className="text-sm font-semibold mb-1.5 block">
              Your password
            </label>
            <input
              id="family-password"
              type="password"
              className="input"
              autoComplete="current-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          {familyMembers.length === 0 && (
            <p className="text-sm text-slate-500">
              No family members are configured. Set <code>FAMILY_MEMBERS</code> in your environment.
            </p>
          )}

          {error && (
            <p className="text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/40 rounded-xl px-3 py-2.5 flex items-center gap-2">
              <span>⚠️</span> {error}
            </p>
          )}

          <button type="submit" className="btn-primary w-full text-base" disabled={submitting || !person || !password}>
            {submitting ? "Signing in…" : "Sign in"}
          </button>
        </form>

        <p className="text-center text-xs text-slate-400 mt-6">
          Made with ❤️ for the family
        </p>
      </div>
    </div>
  );
}
