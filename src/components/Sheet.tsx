import { useEffect, useId, type ReactNode } from 'react';
import { X } from 'lucide-react';

/**
 * Shared overlay shell: right-hand drawer on desktop, bottom sheet on mobile.
 * Used for node details and the eligibility checker so both feel the same.
 */
export default function Sheet({
  icon,
  title,
  subtitle,
  closeLabel,
  onClose,
  footer,
  children,
}: {
  icon: ReactNode;
  title: ReactNode;
  subtitle?: ReactNode;
  closeLabel: string;
  onClose: () => void;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const titleId = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    // Keep the page behind the sheet from scrolling on phones.
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="fixed inset-0 z-40" role="dialog" aria-modal="true" aria-labelledby={titleId}>
      <div className="anim-fade absolute inset-0 bg-black/20 backdrop-blur-[2px] dark:bg-black/60" onClick={onClose} />
      <aside className="anim-sheet absolute inset-x-0 bottom-0 flex max-h-[88dvh] flex-col rounded-t-3xl bg-white shadow-2xl md:inset-y-0 md:left-auto md:right-0 md:max-h-none md:w-[min(560px,92vw)] lg:w-[600px] md:rounded-none md:rounded-l-3xl">
        <div className="mx-auto mt-2.5 h-1 w-10 rounded-full bg-zinc-200 md:hidden" aria-hidden="true" />
        <header className="flex items-start gap-3 px-5 pb-3 pt-4 md:px-6 md:pt-6">
          {icon}
          <div className="min-w-0 flex-1">
            <h2 id={titleId} className="text-xl font-bold leading-tight tracking-tight text-zinc-900">
              {title}
            </h2>
            {subtitle && <div className="mt-1.5">{subtitle}</div>}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="grid size-9 shrink-0 place-items-center rounded-full text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
          >
            <X size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 pb-6 md:px-6">{children}</div>
        {footer && (
          <footer
            className="border-t border-zinc-100 px-5 py-4 md:px-6"
            style={{ paddingBottom: 'max(1rem, env(safe-area-inset-bottom))' }}
          >
            {footer}
          </footer>
        )}
      </aside>
    </div>
  );
}
