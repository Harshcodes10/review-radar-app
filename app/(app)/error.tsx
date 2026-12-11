'use client';
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="pane hot" style={{ padding: 24 }} role="alert">
      <div className="lbl red">Something went wrong</div>
      <div style={{ fontSize: 18, fontWeight: 700, marginTop: 8 }}>Could not load data from the sheet.</div>
      <p className="muted" style={{ fontSize: 14, lineHeight: 1.6 }}>Check that the service account still has access to the sheet and that the environment variables are set. {error.digest && <span className="mono faint">Ref {error.digest}</span>}</p>
      <button className="btn" onClick={reset}>Try again</button>
    </div>
  );
}
