"use client";
import type { Session } from "@supabase/supabase-js";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase-browser";

export function Account() {
  const sb = supabaseBrowser();
  const [session, setSession] = useState<Session | null>(null);
  const [email, setEmail] = useState("");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!sb) return;
    sb.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = sb.auth.onAuthStateChange((_e, s) => setSession(s));
    return () => data.subscription.unsubscribe();
  }, [sb]);

  return (
    <section className="panel" style={{ padding: 28 }} aria-labelledby="account">
      <h2 id="account" style={{ fontSize: "1.75rem" }}>Account</h2>
      {!sb ? (
        <p className="small muted" style={{ marginTop: 12 }}>
          Aanmelden is nog niet ingeschakeld: er is nog geen Supabase-project gekoppeld. Alles wat je bewaart, blijft tot dan op dit toestel.
        </p>
      ) : session ? (
        <div style={{ marginTop: 12, display: "grid", gap: 12 }}>
          <p className="small">Aangemeld als <b>{session.user.email}</b>.</p>
          <button className="btn btn-secondary" style={{ width: "max-content" }} onClick={() => sb.auth.signOut()}>Afmelden</button>
        </div>
      ) : (
        <form
          style={{ marginTop: 12, display: "grid", gap: 12, maxWidth: 420 }}
          onSubmit={async (e) => {
            e.preventDefault();
            setBusy(true);
            setMsg(null);
            const { error } = await sb.auth.signInWithOtp({ email, options: { emailRedirectTo: `${window.location.origin}/mijn` } });
            setBusy(false);
            setMsg(error ? { ok: false, text: `Aanmelden lukte niet: ${error.message}` } : { ok: true, text: "Kijk in je mailbox voor de aanmeldlink." });
          }}
        >
          <p className="small muted">Meld je aan met een link per e-mail, zonder wachtwoord.</p>
          <label className="field">
            <span>E-mailadres</span>
            <input className="input" type="email" required autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </label>
          <button className="btn btn-primary" type="submit" disabled={busy} style={{ width: "max-content" }}>{busy ? "Bezig…" : "Stuur aanmeldlink"}</button>
          {msg && <p className="small" role="status" style={{ color: msg.ok ? "var(--st-verified)" : "var(--st-risk)" }}>{msg.text}</p>}
        </form>
      )}
    </section>
  );
}
