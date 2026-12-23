"use client";
// ============================================================
// Google login button (Google Identity Services)
// ============================================================
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { api, safeNext, saveAuth } from "@/lib/api";
import { Button } from "@/components/ui/button";

// Google login (Google Identity Services). Renders the real button only when
// NEXT_PUBLIC_GOOGLE_CLIENT_ID is set; otherwise a disabled placeholder keeps
// the layout complete and explains what is missing.
export default function GoogleButton({ next, onError }) {
  const ref = useRef(null);
  const router = useRouter();
  const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID;
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (!clientId) return;
    let cancelled = false;
    const init = () => {
      if (cancelled || !window.google || !ref.current) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          try {
            const data = await api("/auth/google", {
              method: "POST", body: JSON.stringify({ credential }),
            });
            saveAuth(data.token, data.user);
            router.push(safeNext(next));
          } catch (err) { onError?.(err.message); }
        },
      });
      ref.current.innerHTML = "";
      window.google.accounts.id.renderButton(ref.current, {
        theme: "filled_black", size: "large", width: 320, text: "continue_with",
      });
    };
    if (window.google) { init(); return () => { cancelled = true; }; }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.onload = init;
    script.onerror = () => !cancelled && setFailed(true);
    document.body.appendChild(script);
    return () => { cancelled = true; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clientId, next]);

  if (!clientId || failed) {
    return (
      <Button variant="outline" type="button" disabled className="w-full"
              title="Set NEXT_PUBLIC_GOOGLE_CLIENT_ID to enable Google login">
        Continue with Google{failed ? " (failed to load)" : " (not configured yet)"}
      </Button>
    );
  }
  return <div ref={ref} className="flex justify-center [&>div]:max-w-full" />;
}
