"use client";

import { authClient } from "@/lib/auth-client";

export default function GoogleButton({ callbackURL = "/dashboard" }) {
  if (process.env.NEXT_PUBLIC_GOOGLE_ENABLED !== "true") return null;
  return (
    <>
      <div className="my-5 flex items-center gap-3 text-xs text-mute"><span className="h-px flex-1 bg-line" />or<span className="h-px flex-1 bg-line" /></div>
      <button type="button" className="btn btn-outline w-full" onClick={() => authClient.signIn.social({ provider: "google", callbackURL })}>
        Continue with Google
      </button>
    </>
  );
}
