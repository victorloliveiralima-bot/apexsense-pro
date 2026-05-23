import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { ParticlesBackground } from "@/components/vl/ParticlesBackground";
import { Login } from "@/components/vl/Login";
import { Panel } from "@/components/vl/Panel";

export const Route = createFileRoute("/")({
  component: Index,
});

function Index() {
  const [auth, setAuth] = useState(false);
  return (
    <main className="relative flex min-h-screen items-center justify-center px-4 py-10">
      <ParticlesBackground />
      {auth ? <Panel /> : <Login onSuccess={() => setAuth(true)} />}
    </main>
  );
}
