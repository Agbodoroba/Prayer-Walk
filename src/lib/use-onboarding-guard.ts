"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAppState } from "./store";

/** Returns true once state is hydrated and the user has finished onboarding. */
export function useOnboardingGuard() {
  const router = useRouter();
  const hydrated = useAppState((s) => s.hydrated);
  const onboarded = useAppState((s) => s.prefs.onboarded);

  useEffect(() => {
    if (hydrated && !onboarded) router.replace("/onboarding");
  }, [hydrated, onboarded, router]);

  return hydrated && onboarded;
}
