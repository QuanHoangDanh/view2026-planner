// Usage:
//   PLANNER_PASSWORD='...' [FIREBASE_CONFIG='<firebaseConfig snippet from the Firebase console>'] \
//     node scripts/encrypt-data.mjs <program.json> assets/data.enc.json <secrets.json>
//
// secrets.json lives outside the repo. It holds the stable stateKey (encrypts the user's
// selections/notes, so it must survive password changes) and the Firebase web config.
// It is created on first run; FIREBASE_CONFIG, when given, is stored into it.
import { webcrypto as crypto } from 'node:crypto';
import { existsSync } from 'node:fs';
import { readFile, writeFile } from 'node:fs/promises';

const [, , input, output, secretsPath] = process.argv;
const password = process.env.PLANNER_PASSWORD;
if (!password || !input || !output || !secretsPath) {
  console.error("Usage: PLANNER_PASSWORD='...' [FIREBASE_CONFIG='...'] node scripts/encrypt-data.mjs <program.json> <out.enc.json> <secrets.json>");
  process.exit(1);
}

const b64 = (u8) => Buffer.from(u8).toString('base64');

// Accepts either JSON or the JS object literal the Firebase console shows.
function parseFirebaseConfig(text) {
  const config = {};
  for (const [, k, v] of text.matchAll(/["']?(\w+)["']?\s*:\s*["']([^"']+)["']/g)) config[k] = v;
  if (!config.apiKey || !config.projectId) throw new Error('FIREBASE_CONFIG needs at least apiKey and projectId');
  return config;
}

const secrets = existsSync(secretsPath) ? JSON.parse(await readFile(secretsPath, 'utf8')) : {};
secrets.stateKey ||= b64(crypto.getRandomValues(new Uint8Array(32)));
if (process.env.FIREBASE_CONFIG) secrets.firebase = parseFirebaseConfig(process.env.FIREBASE_CONFIG);
delete secrets.sync;
await writeFile(secretsPath, JSON.stringify(secrets, null, 2), { mode: 0o600 });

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

const program = JSON.parse(await readFile(input, 'utf8'));
program.sync = { stateKey: secrets.stateKey, firebase: secrets.firebase || null };
const plain = JSON.stringify(program);
const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, enc.encode(plain)));

await writeFile(output, JSON.stringify({ v: 1, kdf: 'PBKDF2-SHA256', iter: ITERATIONS, salt: b64(salt), iv: b64(iv), ct: b64(ct) }));
console.log(`Encrypted ${plain.length} chars -> ${output} (firebase: ${secrets.firebase ? secrets.firebase.projectId : 'none'})`);
