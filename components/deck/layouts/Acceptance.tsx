'use client';
import { useContext } from 'react';
import type { Slide } from '@/lib/deck/types';
import { Chrome } from '../Chrome';
import { inline } from '../inline';
import { SignContext, DeckLangContext } from '../viewer';
import type { DeckLang } from '@/lib/deck/lang';
import { SignatureCapture } from '../SignatureCapture';

/* Fallbacks for fields missing from the markdown. They never reach the translator, so they come in
   the deck's language (DeckLangContext). Only the role is translated in the signer block: name,
   company, NIF and address are proper nouns / identifiers. */
const DEFAULT_TITLE: Record<DeckLang, string> = {
  es: 'Aprobación del presupuesto',
  ca: 'Aprovació del pressupost',
  en: 'Budget approval',
};
const DEFAULT_ROLE: Record<DeckLang, string> = {
  es: 'co-CEO / Administrador',
  ca: 'co-CEO / Administrador',
  en: 'co-CEO / Director',
};
const defaultWho = (lang: DeckLang) =>
  `CARLOS RUIZ RE\n${DEFAULT_ROLE[lang]}\nHappy User Experiences S.L.\nB65914848\nPau Claris 100, 2ª Planta 08009\nBarcelona`;
const DEFAULT_NOTE: Record<DeckLang, string> = {
  es: 'La firma de esta página acuerda la aceptación total de la propuesta presentada en este documento.',
  ca: 'La signatura d’aquesta pàgina acorda l’acceptació total de la proposta presentada en aquest document.',
  en: 'Signing this page constitutes full acceptance of the proposal presented in this document.',
};
const DEFAULT_SIG_ALT: Record<DeckLang, string> = { es: 'Firma', ca: 'Signatura', en: 'Signature' };
const DEFAULT_SIG = '/presentaciones/sign.png';

/* Brand page (ref p.43): budget approval / signature. Title, signer block, note, CTA and
   signature image are editable from the markdown; missing fields fall back to defaults. */
export function Acceptance({ slide, page }: { slide: Extract<Slide, { kind: 'acceptance' }>; page: number }) {
  const lang = useContext(DeckLangContext);
  const s = slide.signer;
  const who = s
    ? [s.name, s.role, s.company, s.nif, s.address].filter(Boolean).join('\n')
    : defaultWho(lang);
  // On the saved-deck viewer route the client can sign digitally; everywhere else (editor
  // preview, base64 share) we keep the static paper-signature lines.
  const sign = useContext(SignContext);
  return (
    <div className="frame theme-light accept">
      <div className="whitehalf" />
      <Chrome page={page} />
      <div className="title">{inline(slide.title ?? DEFAULT_TITLE[lang])}</div>

      <div className="sign">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img className="sig" src={slide.signatureImage?.src ?? DEFAULT_SIG} alt={slide.signatureImage?.alt ?? DEFAULT_SIG_ALT[lang]} />
        <div className="who">{who}</div>
      </div>

      {sign ? (
        <SignatureCapture deckId={sign.deckId} initial={sign.initial} />
      ) : (
        <div className="lines" aria-hidden>
          <span />
          <span />
          <span />
        </div>
      )}

      <div className="note">{inline(slide.note ?? DEFAULT_NOTE[lang])}</div>
    </div>
  );
}
