// Usage: PLANNER_PASSWORD='...' node scripts/encrypt-data.mjs <program.json> assets/data.enc.json
import { webcrypto as crypto } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';

const [, , input, output] = process.argv;
const password = process.env.PLANNER_PASSWORD;
if (!password || !input || !output) {
  console.error("Usage: PLANNER_PASSWORD='...' node scripts/encrypt-data.mjs <program.json> <out.enc.json>");
  process.exit(1);
}

// Must stay in sync with deriveKey() in assets/app.js.
const ITERATIONS = 600000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const iv = crypto.getRandomValues(new Uint8Array(12));
const enc = new TextEncoder();

const baseKey = await crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey']);
const key = await crypto.subtle.deriveKey(
  { name: 'PBKDF2', salt, iterations: ITERATIONS, hash: 'SHA-256' },
  baseKey,
  { name: 'AES-GCM', length: 256 },
  false,
  ['encrypt'],
);

const plain = JSON.stringify(JSON.parse(await readFile(input, 'utf8')));
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain)));
const b64 = (u8) => Buffer.from(u8).toString('base64');

await writeFile(output, JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iter: ITERATIONS, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log(`Encrypted ${plain.length} bytes -> ${output}`);
