"use client";

import { useAuth } from "@/context/AuthContext";
import Login from "@/components/Login";
import FamilyMemberSelector from "@/components/FamilyMemberSelector";
import Dashboard from "@/components/Dashboard";

export default function Home() {
  const { authenticated, currentPerson, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-4xl animate-pulse">🏡</div>
      </div>
    );
  }

  if (!authenticated) return <Login />;
  if (!currentPerson) return <FamilyMemberSelector />;
  return <Dashboard />;
}
