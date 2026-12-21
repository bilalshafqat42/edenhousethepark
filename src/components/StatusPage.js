import { LOGO_PATH } from "@/components/Loader/logo-path";

/*
 * The opening of the thank-you and 404 pages: the Eden House logo drawn in
 * with the loader's "light wipe" (once), then each child rises in turn.
 * CSS only, so it starts with the first paint; with reduced motion the
 * global rule switches the animations off and everything simply shows.
 */
export function StatusLogo({ label = "Eden House The Park" }) {
  return (
    <div className="status__logo" role="img" aria-label={label}>
      <svg className="status__logo-base" viewBox="0 0 140 100" aria-hidden="true"><path d={LOGO_PATH} /></svg>
      <svg className="status__logo-ink" viewBox="0 0 140 100" aria-hidden="true"><path d={LOGO_PATH} /></svg>
      <span className="status__logo-light" aria-hidden="true" />
    </div>
  );
}

// Each child rises after the one before it.
export function StatusRise({ children, step = 0, as: Tag = "div", className = "" }) {
  return (
    <Tag className={`status__rise ${className}`.trim()} style={{ "--step": step }}>
      {children}
    </Tag>
  );
}
