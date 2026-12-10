/* Idioma de un deck, deducido de su propio texto.

   El deck no guarda su idioma: el traductor reescribe el markdown y ya está. Pero hay textos que
   NO viven en el markdown porque son interfaz, no contenido — el bloque de firma digital de la
   página de aceptación («Firma del cliente», «Nombre y apellidos», «Firmar»…). Esos textos tienen
   que salir en el idioma del deck, también en el PDF, así que se deduce aquí.

   Método: contar palabras funcionales (artículos, preposiciones, conjunciones) propias de cada
   idioma. Solo hay tres candidatos (los del traductor: es/ca/en) y un deck tiene cientos de
   palabras, así que la señal es muy clara. Se ignoran las palabras compartidas entre castellano y
   catalán (el, la, que, en, una…) porque no discriminan. Sin señal, o empate → castellano. */

export type DeckLang = 'es' | 'ca' | 'en';

const MARKERS: Record<DeckLang, ReadonlySet<string>> = {
  es: new Set(['y', 'los', 'las', 'para', 'con', 'por', 'es', 'más', 'como', 'este', 'esta', 'sus', 'nuestro', 'nuestra', 'hoy', 'también', 'pero', 'cuando', 'donde', 'hacia', 'muy']),
  ca: new Set(['i', 'els', 'les', 'amb', 'per', 'és', 'dels', 'als', 'més', 'com', 'aquest', 'aquesta', 'seva', 'seu', 'nostre', 'nostra', 'avui', 'també', 'però', 'quan', 'on', 'cap', 'molt']),
  en: new Set(['the', 'and', 'of', 'to', 'with', 'for', 'is', 'are', 'our', 'we', 'your', 'this', 'that', 'it', 'its', 'from', 'by', 'today', 'also', 'but', 'when', 'where', 'very']),
};

export function detectDeckLang(md: string): DeckLang {
  const score: Record<DeckLang, number> = { es: 0, ca: 0, en: 0 };
  const text = md
    .split('\n')
    .filter((l) => !l.trimStart().startsWith('[ly:')) // marcadores de layout: no son idioma
    .join(' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ') // imágenes
    .replace(/https?:\/\/\S+/g, ' ')
    .toLowerCase();
  for (const w of text.match(/[\p{L}·']+/gu) ?? []) {
    for (const lang of ['es', 'ca', 'en'] as const) if (MARKERS[lang].has(w)) score[lang]++;
  }
  const best = (['ca', 'en'] as const).reduce<DeckLang>((acc, l) => (score[l] > score[acc] ? l : acc), 'es');
  return best;
}

/* Textos de interfaz del bloque de firma digital (SignatureCapture). */
export const SIGN_STRINGS: Record<DeckLang, {
  label: string; signedLabel: string; hint: string; clear: string;
  name: string; email: string; submit: string; busy: string;
  errName: string; errEmail: string; errInk: string; errSave: string;
  sigAlt: (name: string) => string; dateLocale: string;
}> = {
  es: {
    label: 'Firma del cliente', signedLabel: 'Firmado por el cliente', hint: 'Dibuja tu firma aquí', clear: 'Borrar',
    name: 'Nombre y apellidos', email: 'Email', submit: 'Firmar', busy: 'Registrando…',
    errName: 'Indica tu nombre.', errEmail: 'Indica un email válido.', errInk: 'Dibuja tu firma.',
    errSave: 'No se pudo registrar la firma.', sigAlt: (n) => `Firma de ${n}`, dateLocale: 'es-ES',
  },
  ca: {
    label: 'Signatura del client', signedLabel: 'Signat pel client', hint: 'Dibuixa la teva signatura aquí', clear: 'Esborrar',
    name: 'Nom i cognoms', email: 'Email', submit: 'Signar', busy: 'Registrant…',
    errName: 'Indica el teu nom.', errEmail: 'Indica un email vàlid.', errInk: 'Dibuixa la teva signatura.',
    errSave: 'No s’ha pogut registrar la signatura.', sigAlt: (n) => `Signatura de ${n}`, dateLocale: 'ca-ES',
  },
  en: {
    label: 'Client signature', signedLabel: 'Signed by the client', hint: 'Draw your signature here', clear: 'Clear',
    name: 'Full name', email: 'Email', submit: 'Sign', busy: 'Signing…',
    errName: 'Enter your name.', errEmail: 'Enter a valid email.', errInk: 'Draw your signature.',
    errSave: 'The signature could not be recorded.', sigAlt: (n) => `Signature of ${n}`, dateLocale: 'en-GB',
  },
};
