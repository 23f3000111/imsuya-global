/**
 * Each page comes in with a short fade. It is CSS, so the page is never hidden
 * waiting for a script: if one fails to load, everything is still there.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="page-in">{children}</div>;
}
