import { useContext } from 'react';
import type { Slide, RichNode } from '@/lib/deck/types';
import type { DeckLang } from '@/lib/deck/lang';
import { Chrome } from '../Chrome';
import { inline } from '../inline';
import { DeckLangContext } from '../viewer';

/* Canonical copy, in the deck's language (DeckLangContext): an empty block never reaches the
   translator, so the fallback has to come translated already. English is British (centre,
   rigour), as in lib/tokens.ts. */
const DEFAULT_PARAS: Record<DeckLang, string[]> = {
  es: [
    '**En el centro no pasa nada nuevo**. Es previsible, cómodo y, hoy, la forma más rápida de volverse irrelevante.',
    'Por eso decidimos operar en los márgenes: en lo ambiguo, lo incierto. Ahí están las verdades humanas. Y ahí decidimos quedarnos.',
    'Trabajamos desde ese **espacio liminal**, entre lo que es y lo que está por venir. Lo hacemos cuestionando lo evidente y desplazando el foco, con criterio y perspectiva humana.',
    '**No encajamos en etiquetas ni vestimos de ellas.**',
    'Somos un **compañero**: cercano, implicado y enfocado en lo que realmente importa. Trabajamos con rigor, naturalidad y criterio.',
  ],
  ca: [
    '**Al centre no hi passa res de nou**. És previsible, còmode i, avui, la manera més ràpida de tornar-se irrellevant.',
    'Per això vam decidir operar als marges: en allò ambigu, en allò incert. Allà hi ha les veritats humanes. I allà vam decidir quedar-nos.',
    'Treballem des d’aquest **espai liminal**, entre el que és i el que està per venir. Ho fem qüestionant allò evident i desplaçant el focus, amb criteri i perspectiva humana.',
    '**No encaixem en etiquetes ni ens en vestim.**',
    'Som un **partner**: proper, implicat i enfocat en allò que realment importa. Treballem amb rigor, naturalitat i criteri.',
  ],
  en: [
    '**Nothing new happens at the centre**. It is predictable, comfortable and, today, the fastest way to become irrelevant.',
    'That is why we chose to work at the margins: in the ambiguous, the uncertain. That is where human truths are. And that is where we chose to stay.',
    'We work from that **liminal space**, between what is and what is yet to come. We do it by questioning the obvious and shifting the focus, with judgement and a human perspective.',
    '**We don’t fit into labels, and we don’t wear them either.**',
    'We are a **partner**: close, committed and focused on what really matters. We work with rigour, ease and judgement.',
  ],
};
const DEFAULT_IMG_ALT: Record<DeckLang, string> = { es: 'Equipo Interactius', ca: 'Equip Interactius', en: 'Interactius team' };
const DEFAULT_IMG = '/presentaciones/team.png';

/* Brand page (ref p.11): the tribe — free-form voice copy left, portrait right. The text column
   renders an ordered rich flow (paragraphs, lists, quotes, sub-headings, eyebrows) so every
   markdown formatting element is supported, with inline **negrita** / énfasis everywhere.
   Falls back to the canonical copy when the block is empty. */
export function Team({ slide, page }: { slide: Extract<Slide, { kind: 'team' }>; page: number }) {
  const lang = useContext(DeckLangContext);
  const flow: RichNode[] = slide.content?.length
    ? slide.content
    : DEFAULT_PARAS[lang].map((text) => ({ t: 'p', text }));
  return (
    <div className="frame theme-light team">
      <Chrome page={page} />
      <div className="txt">
        {flow.map((node, i) => {
          switch (node.t) {
            case 'p':
              return <p key={i}>{inline(node.text)}</p>;
            case 'caps':
              return <div key={i} className="eyebrow">{inline(node.text)}</div>;
            case 'h':
              return <h3 key={i} className="th">{inline(node.text)}</h3>;
            case 'quote':
              return <blockquote key={i} className="quote">{inline(node.text)}</blockquote>;
            case 'ul':
              return (
                <ul key={i} className="list">
                  {node.items.map((it, k) => (
                    <li key={k}>
                      <span className="dia">◆</span>
                      <span className="body">{inline(it)}</span>
                    </li>
                  ))}
                </ul>
              );
          }
        })}
      </div>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="grid" src={slide.image?.src ?? DEFAULT_IMG} alt={slide.image?.alt ?? DEFAULT_IMG_ALT[lang]} />
    </div>
  );
}
