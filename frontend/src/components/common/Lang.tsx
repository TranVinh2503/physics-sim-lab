'use client';
import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { setEngineLang, type Lang, type Bi as BiT } from '@bpl/shared/engine/core';
import { enableTracking, track } from '@/lib/browser';

const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: 'both', setLang: () => {} });
export const useLang = () => useContext(Ctx);
/** Chuỗi đơn ngữ cho chỗ không chứa được hai ngôn ngữ (placeholder, title). */
export const useT = () => { const { lang } = useLang(); return (o: BiT) => (lang === 'vi' ? o.vi : lang === 'en' ? o.en : `${o.vi} / ${o.en}`); };

export function LangProvider({ children, student }: { children: React.ReactNode; student: boolean }) {
  const [lang, setLangState] = useState<Lang>('both');
  useEffect(() => {
    let l: Lang = 'both';
    try { l = (JSON.parse(localStorage.getItem('bpl.lang') || '"both"') as Lang) || 'both'; } catch {}
    setLangState(l);
    setEngineLang(l);
    document.documentElement.dataset.lang = l;
    if (student) enableTracking();
  }, [student]);
  const setLang = useCallback((l: Lang) => {
    track('lang_switch', undefined, { from: document.documentElement.dataset.lang, to: l });
    setLangState(l);
    setEngineLang(l);
    document.documentElement.dataset.lang = l;
    try { localStorage.setItem('bpl.lang', JSON.stringify(l)); } catch {}
  }, []);
  return <Ctx.Provider value={{ lang, setLang }}>{children}</Ctx.Provider>;
}

export function LangSwitch() {
  const { lang, setLang } = useLang();
  const modes: [Lang, string, string][] = [['vi', 'VI', 'Tiếng Việt'], ['both', 'VI + EN', 'Song ngữ / Bilingual'], ['en', 'EN', 'English']];
  return (
    <div className="lang-switch" role="group" aria-label="Ngôn ngữ / Language" id="langSwitch">
      {modes.map(([m, txt, t]) => (
        <button key={m} type="button" title={t} aria-pressed={lang === m} onClick={() => setLang(m)}>{txt}</button>
      ))}
    </div>
  );
}
