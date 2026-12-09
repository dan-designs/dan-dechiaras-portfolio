import { Sparkles } from 'lucide-react';
import { askAI, type AskRequest } from './askEvents';

/**
 * An inline "Try it" block for content pages: each button opens Ask AI with its
 * question already sent, so a visitor can test what the page describes.
 */
export function TryAsk({ title = 'Try it', note, prompts }: { title?: string; note?: string; prompts: AskRequest[] }) {
  return (
    <aside className="border border-accent/40 bg-accent/5 rounded-xl p-4 md:p-5 not-prose">
      <p className="flex items-center gap-2 label-sm font-mono text-accent">
        <Sparkles size={14} fill="currentColor" aria-hidden="true" />
        {title}
      </p>
      {note && <p className="body-sm text-[#d4d4d4] mt-2">{note}</p>}
      <ul className="flex flex-col gap-2 mt-3">
        {prompts.map(prompt => (
          <li key={prompt.label}>
            <button
              type="button"
              onClick={() => askAI(prompt)}
              className="w-full text-left body-sm text-[#f5f5f5] bg-[#0C0D00] border border-[#262626] rounded-lg px-3.5 py-2.5 hover:border-accent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
            >
              {prompt.label}
            </button>
          </li>
        ))}
      </ul>
    </aside>
  );
}
