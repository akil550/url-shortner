"use client";

import { FormEvent, useEffect, useState } from "react";

type CreatedLink = { shortUrl: string; shortCode: string; expiresAt: string | null; managementToken: string };
type RecentLink = { shortUrl: string; shortCode: string; destinationUrl: string; createdAt: string; expiresAt: string | null };

function LinkIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon"><path d="M10.6 13.4a4.2 4.2 0 0 0 5.94.01l2-2a4.2 4.2 0 0 0-5.94-5.94l-1.14 1.14"/><path d="M13.4 10.6a4.2 4.2 0 0 0-5.94-.01l-2 2a4.2 4.2 0 0 0 5.94 5.94l1.14-1.14"/></svg>; }
function CopyIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="button-icon"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>; }
function ArrowIcon() { return <svg aria-hidden="true" viewBox="0 0 24 24" className="button-icon"><path d="M5 12h13"/><path d="m13 6 6 6-6 6"/></svg>; }

const RECENT_KEY = "shortly-recent-links";

export default function HomePage() {
  const [url, setUrl] = useState("");
  const [expiry, setExpiry] = useState("never");
  const [result, setResult] = useState<CreatedLink | null>(null);
  const [recentLinks, setRecentLinks] = useState<RecentLink[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState("");

  useEffect(() => {
    try { setRecentLinks(JSON.parse(localStorage.getItem(RECENT_KEY) || "[]")); } catch { setRecentLinks([]); }
  }, []);

  function saveRecentLink(link: RecentLink) {
    const next = [link, ...recentLinks.filter((item) => item.shortCode !== link.shortCode)].slice(0, 8);
    setRecentLinks(next); localStorage.setItem(RECENT_KEY, JSON.stringify(next));
  }

  async function submit(event: FormEvent) {
    event.preventDefault(); setLoading(true); setError(""); setResult(null); setCopied("");
    try {
      const response = await fetch("/api/v1/links", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ url, expiry }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not create link");
      setResult(data); setUrl("");
      saveRecentLink({ shortUrl: data.shortUrl, shortCode: data.shortCode, destinationUrl: url, createdAt: new Date().toISOString(), expiresAt: data.expiresAt });
    } catch (err) { setError(err instanceof Error ? err.message : "Could not create link"); }
    finally { setLoading(false); }
  }

  async function copyLink(shortUrl: string) {
    await navigator.clipboard.writeText(shortUrl); setCopied(shortUrl); window.setTimeout(() => setCopied(""), 1800);
  }

  function clearRecent() { setRecentLinks([]); localStorage.removeItem(RECENT_KEY); }

  return <main className="shell">
    <nav className="nav"><a className="brand" href="/"><span className="brand-mark"><LinkIcon /></span><span>shortly</span></a><span className="nav-note">Simple links, neatly kept</span></nav>
    <section className="intro"><span className="eyebrow">URL SHORTENER</span><h1>Share links<br /><em>without the clutter.</em></h1><p>Paste a long URL, get a tidy short link, and find your recent links whenever you need them.</p></section>
    <section className="workspace panel">
      <div className="panel-heading"><div><span className="step">01</span><h2>Create a short link</h2></div><span className="secure-badge">No account required</span></div>
      <form onSubmit={submit}>
        <label htmlFor="url">Long URL</label><div className="url-input-wrap"><LinkIcon /><input id="url" type="url" required placeholder="https://example.com/your-long-link" value={url} onChange={(e) => setUrl(e.target.value)} /></div>
        <div className="form-row"><div className="expiry-field"><label htmlFor="expiry">Link expiration</label><select id="expiry" value={expiry} onChange={(e) => setExpiry(e.target.value)}><option value="never">Never expires</option><option value="1h">In 1 hour</option><option value="1d">In 1 day</option><option value="7d">In 7 days</option><option value="30d">In 30 days</option></select></div><button className="create-button" disabled={loading}>{loading ? <><span className="spinner" /> Creating…</> : <>Shorten URL <ArrowIcon /></>}</button></div>
      </form>
      {error && <p className="error">{error}</p>}
      {result && <div className="result-card"><div className="result-label">YOUR NEW LINK</div><div className="result-line"><a className="short-link" href={result.shortUrl} target="_blank" rel="noreferrer">{result.shortUrl}</a><span className="success-check">✓</span></div><div className="result-actions"><button className="action-button primary-action" onClick={() => copyLink(result.shortUrl)}><CopyIcon />{copied === result.shortUrl ? "Copied!" : "Copy link"}</button><a className="action-button secondary-action" href={result.shortUrl} target="_blank" rel="noreferrer"><ArrowIcon />Open link</a></div><div className="result-meta">Code: {result.shortCode}<span />{result.expiresAt ? `Expires ${new Date(result.expiresAt).toLocaleString()}` : "Never expires"}</div><details className="token-details"><summary>Show private management token</summary><code>{result.managementToken}</code><small>Keep this private. It is required to view stats or delete the link.</small></details></div>}
    </section>
    <section className="recent-section"><div className="section-heading"><div><span className="step">02</span><h2>Recent links</h2></div>{recentLinks.length > 0 && <button className="clear-button" onClick={clearRecent}>Clear history</button>}</div>{recentLinks.length === 0 ? <div className="empty-state"><span className="empty-icon">↗</span><p>Your recent links will appear here after you create them.</p></div> : <div className="recent-list">{recentLinks.map((link) => <article className="recent-item" key={link.shortCode}><div className="recent-info"><a href={link.shortUrl} target="_blank" rel="noreferrer" className="recent-short">{link.shortUrl}</a><span className="recent-destination" title={link.destinationUrl}>{link.destinationUrl}</span><span className="recent-date">Created {new Date(link.createdAt).toLocaleString()}</span></div><div className="recent-actions"><button className="mini-button" onClick={() => copyLink(link.shortUrl)}>{copied === link.shortUrl ? "Copied" : "Copy"}</button><a className="mini-button open-mini" href={link.shortUrl} target="_blank" rel="noreferrer">Open</a></div></article>)}</div>}</section>
    <footer><span>© 2026 shortly</span><span>Recent links are saved only in this browser</span></footer>
  </main>;
}
