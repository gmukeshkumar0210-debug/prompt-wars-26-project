import { Compass } from "lucide-react";
import { Link } from "wouter";
import { Logo } from "@/components/Logo";

export function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center px-6 text-center">
      <Logo />
      <div className="mt-10 grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br from-indigo-500/25 to-pink-500/20 text-indigo-300">
        <Compass className="h-7 w-7" />
      </div>
      <h1 className="mt-5 text-3xl font-black tracking-tight">This page wandered off</h1>
      <p className="mt-2 max-w-sm text-sm muted">
        The link you followed doesn't exist. Your subscriptions are safe — let's get you back.
      </p>
      <div className="mt-6 flex gap-2">
        <Link href="/app" className="btn-primary">
          Go to dashboard
        </Link>
        <Link href="/" className="btn-ghost">
          Home
        </Link>
      </div>
    </div>
  );
}
