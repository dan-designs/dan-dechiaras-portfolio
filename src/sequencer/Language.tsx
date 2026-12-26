import { useEffect, useState } from 'react';
import { LANGUAGES, getInitialLanguage } from '../App';

/**
 * The site's language choice, in the Lab. The list and the googtrans cookie
 * belong to Classic's language system in App.tsx, which stays as it is; this
 * sets the same cookie at the same levels and reloads, as Classic does.
 */
function setLanguageCookie(code: string) {
  const domain = window.location.hostname;
  const parts = domain.split('.');
  const levels = ['', ...parts.flatMap((_, i) => { const d = parts.slice(i).join('.'); return [`domain=${d};`, `domain=.${d};`]; })];
  for (const path of ['/', '/en', '/fr', '/es', '/ja']) {
    for (const level of levels) {
      for (const flags of ['', ' SameSite=None; Secure']) {
        document.cookie = `googtrans=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=${path}; ${level}${flags}`;
      }
    }
  }
  try {
    localStorage.removeItem('googtrans');
    sessionStorage.removeItem('googtrans');
  } catch { /* storage is off */ }
  if (code === 'en') return;
  for (const level of ['', `domain=${domain};`, `domain=.${domain};`]) {
    for (const flags of ['', ' SameSite=None; Secure']) document.cookie = `googtrans=/en/${code}; path=/; ${level}${flags}`;
  }
}

/** Google Translate loads only once a language other than English is chosen */
function loadTranslate() {
  if (document.getElementById('google-translate-script')) return;
  const w = window as any;
  w.googleTranslateElementInit = () => {
    new w.google.translate.TranslateElement({ pageLanguage: 'en', includedLanguages: 'en,fr,es,ja', autoDisplay: false }, 'google_translate_element');
  };
  const script = document.createElement('script');
  script.id = 'google-translate-script';
  script.src = '//translate.google.com/translate_a/element.js?cb=googleTranslateElementInit';
  script.async = true;
  document.body.appendChild(script);
}

export function LanguageKeys() {
  const [language, setLanguage] = useState('English');
  useEffect(() => {
    const saved = getInitialLanguage();
    setLanguage(saved);
    if (saved !== 'English') loadTranslate();
  }, []);
  return (
    <div className="seq-filters seq-language notranslate" role="group" aria-label="Select Language">
      {LANGUAGES.map(l => (
        <button key={l.code} type="button" lang={l.code} aria-pressed={language === l.name} onClick={() => { setLanguageCookie(l.code); window.location.reload(); }}>
          {l.name}
        </button>
      ))}
      <div id="google_translate_element" aria-hidden="true" style={{ display: 'none' }} />
    </div>
  );
}
