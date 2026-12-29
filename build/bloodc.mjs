// bloodc — a compiler from Blood to WebAssembly.
// It reads blood/*.blood, writes core.wat (readable text form) and core.wasm.
// Usage: node build/bloodc.mjs

import { readFile, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { createRequire } from 'node:module';

// wabt ships a CommonJS build, so load it through require.
const require = createRequire(import.meta.url);
const wabtInit = require('wabt');

const here = dirname(fileURLToPath(import.meta.url));
const root = join(here, '..');
const source = await readFile(join(root, 'blood', 'core.blood'), 'utf8');

const arity = { BOIL: 2, FREEZE: 2, CLOT: 2, CUT: 2 };
const words = {
  BOIL: 'i32.add',
  FREEZE: 'i32.sub',
  CLOT: 'i32.mul',
  CUT: 'i32.rem_u',
  GRAFT: 'local.tee $scratch',
  SPILL: 'drop',
};

const funcs = [];
let current = null;

const lines = source.split('\n');
for (let n = 0; n < lines.length; n++) {
  const raw = lines[n].split('#')[0].trim();
  if (!raw) continue;
  const tokens = raw.split(/\s+/);
  const head = tokens[0].toUpperCase();

  if (head === 'HEART') {
    const name = tokens[1];
    const params = Number(tokens[2] ?? 0);
    if (!name) fail(n, 'HEART needs a name');
    if (!Number.isInteger(params) || params < 0 || params > 8) fail(n, 'HEART needs 0..8 params');
    if (current) fail(n, 'HEART inside a function');
    current = { name, params, body: [], line: n + 1 };
    continue;
  }

  if (head === 'REST') {
    if (!current) fail(n, 'REST without HEART');
    if (current.body.length === 0) fail(n, 'empty HEART');
    funcs.push(current);
    current = null;
    continue;
  }

  if (!current) fail(n, `word ${head} outside a function`);

  if (/^-?\d+$/.test(tokens[0])) {
    const v = Number(tokens[0]);
    if (!Number.isInteger(v) || v < -2147483648 || v > 4294967295) fail(n, `number out of range: ${tokens[0]}`);
    current.body.push(`i32.const ${v >>> 0}`);
    continue;
  }

  switch (head) {
    case 'PULSE': {
      const v = Number(tokens[1]);
      if (!Number.isInteger(v)) fail(n, 'PULSE needs a whole number');
      current.body.push(`i32.const ${v >>> 0}`);
      break;
    }
    case 'DRAIN': {
      const i = Number(tokens[1]);
      if (!(i >= 0 && i < current.params)) fail(n, `DRAIN ${tokens[1]} is not a parameter of ${current.name}`);
      current.body.push(`local.get ${i}`);
      break;
    }
    case 'VEIN': {
      const i = Number(tokens[1]);
      if (!(i >= 0 && i < current.params)) fail(n, `VEIN ${tokens[1]} is not a parameter of ${current.name}`);
      current.body.push(`local.set ${i}`);
      break;
    }
    case 'BOUND': {
      const lo = Number(tokens[1]);
      const hi = Number(tokens[2]);
      if (!Number.isInteger(lo) || !Number.isInteger(hi) || lo > hi) fail(n, 'BOUND needs lo and hi, lo <= hi');
      // Keep the value between lo and hi with a scratch local and two tests.
      current.body.push(
        'local.set $scratch',
        'local.get $scratch',
        `i32.const ${lo >>> 0}`,
        'i32.lt_s',
        'if (result i32)',
        `  i32.const ${lo >>> 0}`,
        'else',
        '  local.get $scratch',
        `  i32.const ${hi >>> 0}`,
        '  i32.gt_s',
        '  if (result i32)',
        `    i32.const ${hi >>> 0}`,
        '  else',
        '    local.get $scratch',
        '  end',
        'end',
      );
      break;
    }
    case 'GRAFT':
      // Copies the top value through a scratch local.
      current.body.push('local.tee $scratch');
      break;
    case 'SPILL':
      current.body.push('drop');
      break;
    default:
      if (words[head]) current.body.push(words[head]);
      else fail(n, `unknown word: ${tokens[0]}`);
  }
}

if (current) fail(null, `HEART ${current.name} was never closed with REST`);
if (funcs.length === 0) fail(null, 'no HEART found');

function fail(line, msg) {
  const where = line === null ? '' : `line ${line}: `;
  console.error(`bloodc: ${where}${msg}`);
  process.exit(1);
}

const out = ['(module', '  (memory (export "memory") 1)'];
for (const f of funcs) {
  const params = Array.from({ length: f.params }, (_, i) => `(param $p${i} i32)`).join(' ');
  out.push(`  (func $${f.name} (export "${f.name}")${params ? ' ' + params : ''} (result i32)`);
  out.push('    (local $scratch i32)');
  for (const ins of f.body) out.push(`    ${ins}`);
  out.push('  )');
}
out.push(')');
const wat = out.join('\n') + '\n';

await writeFile(join(root, 'core.wat'), wat);

const wabt = await wabtInit();
const mod = wabt.parseWat('core.wat', wat, {});
mod.resolveNames?.();
const { buffer } = mod.toBinary({ write_debug_names: true });
mod.destroy?.();
await writeFile(join(root, 'core.wasm'), Buffer.from(buffer));

console.log(`bloodc: ${funcs.length} HEART(s), ${buffer.length} bytes -> core.wasm`);
