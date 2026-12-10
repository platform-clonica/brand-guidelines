'use client';
import { useContext, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
/* Desde publicApi, NO desde api: este componente lo monta el visor público, y api.ts arrastra el
   SDK de Supabase entero. Ver la cabecera de lib/decks/publicApi.ts. */
import { signDeck } from '@/lib/decks/publicApi';
import type { DeckSignature } from '@/lib/decks/types';
import { SIGN_STRINGS, type DeckLang } from '@/lib/deck/lang';
import { DeckLangContext } from './viewer';

/* Client-facing signature pad on the Acceptance page (viewer route only). Draws on a canvas,
   captures name/email, and POSTs to /api/sign. Once signed, the deck shows the immutable
   signed state to anyone who reopens the link. Its UI copy follows the deck's language
   (DeckLangContext, deduced from the markdown — lib/deck/lang.ts), so an English deck prints an
   English pad. */
export function SignatureCapture({ deckId, initial }: { deckId: string; initial: DeckSignature | null }) {
  const [signed, setSigned] = useState<DeckSignature | null>(initial);
  const t = SIGN_STRINGS[useContext(DeckLangContext)];
  if (signed) return <SignedState sig={signed} t={t} />;
  return <Pad deckId={deckId} onSigned={setSigned} t={t} />;
}

type T = (typeof SIGN_STRINGS)[DeckLang];

function SignedState({ sig, t }: { sig: DeckSignature; t: T }) {
  const when = new Date(sig.signed_at).toLocaleString(t.dateLocale, {
    day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
  });
  return (
    <div className="signpad signed">
      <div className="lab">{t.signedLabel}</div>
      <div className="signbox done">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={sig.signature_png} alt={t.sigAlt(sig.signer_name)} />
      </div>
      <div className="meta">
        <strong>{sig.signer_name}</strong>
        <span>{sig.signer_email}</span>
        <span>{when}</span>
      </div>
    </div>
  );
}

function Pad({ deckId, onSigned, t }: { deckId: string; onSigned: (s: DeckSignature) => void; t: T }) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const [hasInk, setHasInk] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const ctx = () => canvasRef.current?.getContext('2d') ?? null;
  // Map a pointer event to canvas-space, absorbing both the deck's CSS scale and the 2× backing.
  const pos = (e: ReactPointerEvent) => {
    const c = canvasRef.current!;
    const r = c.getBoundingClientRect();
    return { x: ((e.clientX - r.left) / r.width) * c.width, y: ((e.clientY - r.top) / r.height) * c.height };
  };

  const start = (e: ReactPointerEvent) => {
    const g = ctx(); if (!g) return;
    drawing.current = true;
    (e.target as Element).setPointerCapture?.(e.pointerId);
    const p = pos(e);
    g.beginPath(); g.moveTo(p.x, p.y);
    g.lineWidth = 2.4; g.lineCap = 'round'; g.lineJoin = 'round'; g.strokeStyle = '#1C1A17';
  };
  const move = (e: ReactPointerEvent) => {
    if (!drawing.current) return;
    const g = ctx(); if (!g) return;
    const p = pos(e);
    g.lineTo(p.x, p.y); g.stroke();
    if (!hasInk) setHasInk(true);
  };
  const end = () => { drawing.current = false; };

  const clear = () => {
    const c = canvasRef.current, g = ctx();
    if (c && g) g.clearRect(0, 0, c.width, c.height);
    setHasInk(false);
  };

  const submit = async () => {
    setError(null);
    if (!name.trim()) return setError(t.errName);
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim())) return setError(t.errEmail);
    if (!hasInk || !canvasRef.current) return setError(t.errInk);
    setBusy(true);
    try {
      const rec = await signDeck(deckId, {
        signer_name: name.trim(),
        signer_email: email.trim(),
        signature_png: canvasRef.current.toDataURL('image/png'),
      });
      onSigned(rec);
    } catch (e) {
      setError(e instanceof Error ? e.message : t.errSave);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="signpad">
      <div className="lab">{t.label}</div>
      <div className="signbox">
        <canvas
          ref={canvasRef}
          width={720}
          height={240}
          onPointerDown={start}
          onPointerMove={move}
          onPointerUp={end}
          onPointerLeave={end}
        />
        {!hasInk && <span className="hint">{t.hint}</span>}
        {hasInk && <button type="button" className="clear" onClick={clear}>{t.clear}</button>}
      </div>
      <div className="fields">
        <input value={name} onChange={(e) => setName(e.target.value)} placeholder={t.name} aria-label={t.name} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder={t.email} aria-label={t.email} inputMode="email" />
      </div>
      {error && <div className="err">{error}</div>}
      <button type="button" className="firmar" onClick={submit} disabled={busy}>
        {busy ? t.busy : t.submit}
      </button>
    </div>
  );
}
