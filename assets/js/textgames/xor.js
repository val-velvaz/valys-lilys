// xor.js — helpers for the one-time pad (post 20). Texts are turned into bytes with
// TextEncoder; keys come from crypto.getRandomValues (never Math.random: see the post).

export const encode = (text) => new TextEncoder().encode(String(text));
export const decode = (bytes) => new TextDecoder().decode(bytes);

export function randomBytes(n) {
  const out = new Uint8Array(n);
  crypto.getRandomValues(out);
  return out;
}

// a ⊕ b, byte by byte (the result is as long as the shorter one)
export function xor(a, b) {
  const n = Math.min(a.length, b.length);
  const out = new Uint8Array(n);
  for (let i = 0; i < n; i++) out[i] = a[i] ^ b[i];
  return out;
}

export const toBits = (byte) => byte.toString(2).padStart(8, '0');
export const toHex = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');

// "4A 6F" or "4a6f" → bytes (null if it isn't hex)
export function fromHex(text) {
  const clean = String(text).replace(/\s+/g, '');
  if (!clean || clean.length % 2 || /[^0-9a-f]/i.test(clean)) return null;
  return new Uint8Array(clean.match(/../g).map((h) => parseInt(h, 16)));
}

// Bytes shown as text, with a dot for anything that isn't a letter, digit, space or punctuation
export const readable = (bytes) => [...bytes].map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : '·')).join('');

// Does it look like text from our messages? (uppercase letters, spaces and a little punctuation)
export const looksLikeText = (bytes) => bytes.length > 0 && [...bytes].every((b) => (b >= 65 && b <= 90) || b === 32 || b === 46 || b === 44);
