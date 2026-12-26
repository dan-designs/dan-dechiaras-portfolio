import type { LucideIcon } from 'lucide-react';

/** An on/off setting with a line of help, matching the A11Y X-Ray's switch */
export function SettingSwitch({ id, icon: Icon, label, help, on, onChange }: { id: string; icon: LucideIcon; label: string; help: string; on: boolean; onChange: (on: boolean) => void }) {
  return (
    <div>
      <button
        type="button"
        role="switch"
        aria-checked={on}
        aria-describedby={id}
        onClick={() => onChange(!on)}
        className={`flex w-full items-center gap-3 group focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-accent/50 rounded-full px-4 py-3 transition-all duration-300 border relative ${on ? 'bg-accent/10 border-accent text-accent shadow-[0_0_15px_color-mix(in_srgb,var(--color-accent)_30%,transparent)]' : 'bg-hover border-line-strong text-ink hover:border-faint hover:bg-chip'}`}
      >
        <Icon size={16} className={on ? 'text-accent' : 'text-muted group-hover:text-ink'} aria-hidden="true" />
        <span className="flex-1 text-left label-base cursor-pointer font-bold tracking-widest">{label}</span>
        <span
          className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors ${on ? 'bg-accent group-hover:bg-accent-dark' : 'bg-faint group-hover:bg-muted'}`}
          aria-hidden="true"
        >
          <span className={`inline-block h-3 w-3 transform rounded-full bg-canvas transition-transform ${on ? 'translate-x-5' : 'translate-x-1'}`} />
        </span>
      </button>
      <p id={id} className="body-sm text-muted mt-3">{help}</p>
    </div>
  );
}
