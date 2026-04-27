
"use client"

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function RootRedirect() {
  const router = useRouter();
  useEffect(() => {
    // This handles accidental navigation to the group root while authenticated
    router.replace("/dashboard");
  }, [router]);

  return null;
}
