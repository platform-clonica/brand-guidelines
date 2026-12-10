import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { detectDeckLang } from '../lang.ts';
import { TEMPLATES } from '../templates.ts';

const fixture = (name: string) => readFileSync(new URL(`./fixtures/saved/${name}.md`, import.meta.url), 'utf8');

test('a Catalan deck is detected as ca', () => {
  assert.equal(detectDeckLang(fixture('catala')), 'ca');
});

test('the Spanish starter template is detected as es', () => {
  for (const md of Object.values(TEMPLATES)) assert.equal(detectDeckLang(md), 'es');
});

test('an English deck is detected as en', () => {
  const md = `[ly: portada]\n# Collaboration proposal\n> cliente: Naturgy\n\n---\n\n[ly: contexto]\nCONTEXT\nNaturgy has the opportunity to set a **new digital standard** that unifies its online experience and brings coherence, scalability and alignment with the brand.\n\n---\n\n[ly: clientes]\n\n---\n\n[ly: aceptacion]\nnombre: Ana Pérez`;
  assert.equal(detectDeckLang(md), 'en');
});

test('no text → Spanish fallback', () => {
  assert.equal(detectDeckLang('[ly: clientes]\n\n---\n\n[ly: equipo]'), 'es');
});
