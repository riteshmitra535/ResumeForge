import { useEffect, useRef, useState } from 'react';

const PAGE_W = 794; // A4 at 96 dpi
const PAGE_H = 1123;

// Shows children on a real-size A4 page, scaled down with CSS to fit the column.
export default function PagePreview({ children }) {
  const wrapRef = useRef(null);
  const pageRef = useRef(null);
  const [scale, setScale] = useState(0.7);
  const [contentH, setContentH] = useState(PAGE_H);

  useEffect(() => {
    const wrap = wrapRef.current;
    const page = pageRef.current;
    if (!wrap || !page) return undefined;

    const measure = () => {
      // The column is display:none on small screens while the Edit tab is open
      if (wrap.clientWidth > 0) setScale(Math.min(1, wrap.clientWidth / PAGE_W));
      setContentH(Math.max(PAGE_H, page.offsetHeight));
    };

    const observer = new ResizeObserver(measure);
    observer.observe(wrap);
    observer.observe(page);
    return () => observer.disconnect();
  }, []);

  const pages = Math.max(1, Math.ceil((contentH - 2) / PAGE_H));

  return (
    <div ref={wrapRef} className="w-full">
      <div
        aria-label="Resume preview"
        className="relative overflow-hidden rounded-lg bg-white shadow-card ring-1 ring-slate-200"
        style={{ height: contentH * scale }}
      >
        <div
          ref={pageRef}
          className="relative bg-white"
          style={{
            width: PAGE_W,
            minHeight: PAGE_H,
            transform: `scale(${scale})`,
            transformOrigin: 'top left',
          }}
        >
          {children}

          {/* Dashed guides where an A4 page would end */}
          {Array.from({ length: pages - 1 }, (_, i) => (
            <div
              key={i}
              className="pointer-events-none absolute inset-x-0 border-t border-dashed border-rose-300"
              style={{ top: (i + 1) * PAGE_H }}
            >
              <span className="absolute right-3 top-1 text-[11px] text-rose-400">
                Page {i + 2}
              </span>
            </div>
          ))}
        </div>
      </div>

      <p className="mt-2 text-center text-xs text-slate-400">
        {pages} page{pages > 1 ? 's' : ''} · A4 · dashed line = approximate page break
      </p>
    </div>
  );
}