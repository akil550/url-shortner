"use client";

import { FormEvent, useState } from "react";

type CreatedLink = { shortUrl: string; shortCode: string; expiresAt: string | null; managementToken: string };

function LinkIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon"><path d="M10.6 13.4a4.2 4.2 0 0 0 5.94.01l2-2a4.2 4.2 0 0 0-5.94-5.94l-1.14 1.14"/><path d="M13.4 10.6a4.2 4.2 0 0 0-5.94-.01l-2 2a4.2 4.2 0 0 0 5.94 5.94l1.14-1.14"/></svg>; }
function CopyIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="button-icon"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>; }
function ArrowIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="button-icon"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>; }

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [expiry, setExpiry] = useState("never");
  const [result, setResult] = useState<CreatedLink | null>(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setResult(null); setCopied(false);
    try {
      const response = await fetch("/api/v1/links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, expiry }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create link");
      setResult(data); setUrl("");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create link"); }
    finally { setLoading(false); }
  }

  async function copyLink() {
    if (!result) return;
    await navigator.clipboard.writeText(result.shortUrl); setCopied(true); window.setTimeout(() => setCopied(false), 1800);
  }

  function openLink() { if (result) window.open(result.shortUrl, "_blank", "noopener,noreferrer"); }

  return <main className="shell">
    <nav className="nav"><div className="brand"><span className="brand-mark"><LinkIcon /></span><span>shortly</span></div><span className="nav-status"><i /> Fast, simple, private</span></nav>
    <section className="hero">
      <div className="hero-copy"><div className="eyebrow"><span className="eyebrow-line" /> URL SHORTENER</div><h1>Long links.<br /><em>Short story.</em></h1><p className="hero-text">Transform any URL into a clean, memorable link that is ready to share anywhere.</p><div className="hero-proof"><span className="avatars"><b>J</b><b>S</b><b>A</b></span><span>Trusted by makers<br /><strong>around the web</strong></span></div></div>
      <div className="orb-stage" aria-hidden="true"><div className="orb-halo" /><div className="orb"><div className="orb-shine" /><div className="orb-ring ring-one" /><div className="orb-ring ring-two" /><div className="orb-core" /></div><span className="orbit-dot dot-one" /><span className="orbit-dot dot-two" /><span className="orbit-dot dot-three" /></div>
    </section>
    <section className="workspace panel">
      <div className="panel-heading"><div><span className="step">01</span><h2>Create your short link</h2></div><span className="secure-badge">● No account required</span></div>
      <form onSubmit={submit}>
        <label htmlFor="url">Paste your long URL</label><div className="url-input-wrap"><LinkIcon /><input id="url" type="url" required placeholder="https://your-long-link.com/article" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div className="form-row"><div className="expiry-field"><label htmlFor="expiry">Expiration</label><select id="expiry" value={expiry} onChange={(e) => setExpiry(e.target.value)}><option value="never">Never expires</option><option value="1h">In 1 hour</option><option value="1d">In 1 day</option><option value="7d">In 7 days</option><option value="30d">In 30 days</option></select></div><button className="create-button" disabled={loading}>{loading ? <><span className="spinner" /> Creating…</> : <>Shorten URL <ArrowIcon /></>}</button></div>
      </form>
      {error && <p className="error">{error}</p>}
      {result && <div className="result-card"><div className="result-top"><div><span className="result-label">YOUR SHORT LINK</span><a className="short-link" href={result.shortUrl} target="_blank" rel="noreferrer">{result.shortUrl}</a></div><span className="success-check">✓</span></div><div className="result-actions"><button className="action-button primary-action" onClick={copyLink}><CopyIcon />{copied ? "Copied!" : "Copy link"}</button><button className="action-button secondary-action" onClick={openLink}><ArrowIcon />Open link</button></div><div className="result-meta">Code: {result.shortCode}<span />{result.expiresAt ? `Expires ${new Date(result.expiresAt).toLocaleString()}` : "Never expires"}</div><details className="token-details"><summary>Show private management token</summary><code>{result.managementToken}</code><small>Keep this private. It is required to view stats or delete the link.</small></details></div>}
    </section>
    <footer><span>© 2026 shortly</span><span>Built for sharing</span></footer>
  </main>;
}
