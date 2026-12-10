import { useContext } from 'react';
import type { ReactNode } from 'react';
import type { Slide } from '@/lib/deck/types';
import type { DeckLang } from '@/lib/deck/lang';
import { Chrome } from '../Chrome';
import { inline } from '../inline';
import { DeckLangContext } from '../viewer';

/* Canonical copy, in the deck's language (DeckLangContext): an empty block never reaches the
   translator, so the fallback has to come translated already. English is British (organisations),
   as in lib/tokens.ts. */
const DEFAULT_TITLE: Record<DeckLang, ReactNode> = {
  es: <>Ayudamos a las organizaciones en momentos de <span className="emph">/ transformación /</span> a decidir con criterio.</>,
  ca: <>Ajudem les organitzacions en moments de <span className="emph">/ transformació /</span> a decidir amb criteri.</>,
  en: <>We help organisations in moments of <span className="emph">/ transformation /</span> to decide with judgement.</>,
};
const DEFAULT_SUB: Record<DeckLang, string> = {
  es: 'Convertimos la estrategia en soluciones que perduran.',
  ca: 'Convertim l’estratègia en solucions que perduren.',
  en: 'We turn strategy into solutions that last.',
};

/* Brand page (ref p.10): centred serif manifesto. Content is editable from the markdown.
   The canonical copy is an all-or-nothing fallback: it only fills an EMPTY block; once the
   user writes anything, we render exactly what they wrote (no default leaking into the gaps). */
export function Manifesto({ slide, page }: { slide: Extract<Slide, { kind: 'manifesto' }>; page: number }) {
  const lang = useContext(DeckLangContext);
  const empty = !slide.title && !slide.subtitle;
  const subtitle = slide.subtitle ?? (empty ? DEFAULT_SUB[lang] : null);
  return (
    <div className="frame theme-light manifesto">
      <Chrome page={page} />
      <div className="wrap">
        <h2>{slide.title ? inline(slide.title) : empty ? DEFAULT_TITLE[lang] : null}</h2>
        {subtitle && <p className="sub">{inline(subtitle)}</p>}
      </div>
    </div>
  );
}
