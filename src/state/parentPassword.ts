import type {PlayerState} from '../types/game';

export const DEFAULT_PARENT_PASSWORD = '091264';
export const DEFAULT_PARENT_PASSWORD_HINT = 'кидается сметаной';
export const PARENT_PASSWORD_MIN_LENGTH = 4;

const SHA256_PREFIX = 'sha256:';

const K = new Uint32Array([
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]);

function rotr(value: number, shift: number): number {
  return (value >>> shift) | (value << (32 - shift));
}

/** Synchronous UTF-8 SHA-256 hex digest (safe in Node, HTTP dev, and iOS Safari) */
export function sha256Hex(input: string): string {
  const bytes = new TextEncoder().encode(input);
  const bitLen = bytes.length * 8;
  const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
  const padded = new Uint8Array(paddedLen);
  padded.set(bytes);
  padded[bytes.length] = 0x80;

  const view = new DataView(padded.buffer);
  const hi = Math.floor(bitLen / 0x100000000);
  const lo = bitLen >>> 0;
  view.setUint32(paddedLen - 8, hi, false);
  view.setUint32(paddedLen - 4, lo, false);

  const hash = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a,
    0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ]);

  const w = new Uint32Array(64);

  for (let offset = 0; offset < paddedLen; offset += 64) {
    for (let i = 0; i < 16; i += 1) {
      w[i] = view.getUint32(offset + i * 4, false);
    }
    for (let i = 16; i < 64; i += 1) {
      const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
      const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }

    let [a, b, c, d, e, f, g, h] = hash;

    for (let i = 0; i < 64; i += 1) {
      const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + K[i] + w[i]) >>> 0;
      const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) >>> 0;

      h = g;
      g = f;
      f = e;
      e = (d + temp1) >>> 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) >>> 0;
    }

    hash[0] = (hash[0] + a) >>> 0;
    hash[1] = (hash[1] + b) >>> 0;
    hash[2] = (hash[2] + c) >>> 0;
    hash[3] = (hash[3] + d) >>> 0;
    hash[4] = (hash[4] + e) >>> 0;
    hash[5] = (hash[5] + f) >>> 0;
    hash[6] = (hash[6] + g) >>> 0;
    hash[7] = (hash[7] + h) >>> 0;
  }

  return Array.from(hash)
    .map((word) => word.toString(16).padStart(8, '0'))
    .join('');
}

export function hashParentPassword(raw: string): string {
  return `${SHA256_PREFIX}${sha256Hex(raw)}`;
}

export function isNumericPasswordString(raw: string): boolean {
  return /^\d+$/.test(raw);
}

export function getEffectiveParentPasswordHint(
  state: Pick<PlayerState, 'parentPasswordHint'>
): string {
  if (typeof state.parentPasswordHint === 'string') {
    return state.parentPasswordHint;
  }
  return DEFAULT_PARENT_PASSWORD_HINT;
}

export function isParentPasswordNumeric(
  state: Pick<PlayerState, 'parentPassword' | 'parentPasswordNumeric'>
): boolean {
  if (typeof state.parentPasswordNumeric === 'boolean') {
    return state.parentPasswordNumeric;
  }
  const stored = state.parentPassword;
  if (!stored || !stored.trim()) {
    return true;
  }
  if (stored.startsWith(SHA256_PREFIX)) {
    return stored === hashParentPassword(DEFAULT_PARENT_PASSWORD);
  }
  return isNumericPasswordString(stored.trim());
}

export function verifyParentPassword(
  candidate: string,
  state: Pick<PlayerState, 'parentPassword'>
): boolean {
  const normalized = candidate.trim();
  if (!normalized) return false;
  const stored = typeof state.parentPassword === 'string' ? state.parentPassword.trim() : '';
  if (!stored) {
    return normalized === DEFAULT_PARENT_PASSWORD;
  }
  if (stored.startsWith(SHA256_PREFIX)) {
    return hashParentPassword(normalized) === stored;
  }
  return normalized === stored;
}

export function normalizeParentPasswordFields(
  raw: Partial<Pick<PlayerState, 'parentPassword' | 'parentPasswordHint' | 'parentPasswordNumeric'>>
): Pick<PlayerState, 'parentPassword' | 'parentPasswordHint' | 'parentPasswordNumeric'> {
  const rawPwd = typeof raw.parentPassword === 'string' ? raw.parentPassword.trim() : '';
  const hasStoredPwd = rawPwd.length > 0;
  const parentPassword = hasStoredPwd
    ? rawPwd.startsWith(SHA256_PREFIX)
      ? rawPwd
      : hashParentPassword(rawPwd)
    : hashParentPassword(DEFAULT_PARENT_PASSWORD);

  const parentPasswordNumeric =
    typeof raw.parentPasswordNumeric === 'boolean'
      ? raw.parentPasswordNumeric
      : hasStoredPwd && !rawPwd.startsWith(SHA256_PREFIX)
      ? isNumericPasswordString(rawPwd)
      : parentPassword === hashParentPassword(DEFAULT_PARENT_PASSWORD);

  const parentPasswordHint =
    typeof raw.parentPasswordHint === 'string'
      ? raw.parentPasswordHint
      : DEFAULT_PARENT_PASSWORD_HINT;

  return {
    parentPassword,
    parentPasswordHint,
    parentPasswordNumeric,
  };
}

export function validateParentPasswordChange(
  newPassword: string,
  confirmPassword: string,
  newHint: string
):
  | {ok: true; trimmedPassword: string; trimmedHint: string; isNumeric: boolean}
  | {ok: false; error: string} {
  const trimmedPassword = newPassword.trim();
  const trimmedConfirm = confirmPassword.trim();
  const trimmedHint = newHint.trim();

  if (trimmedPassword.length < PARENT_PASSWORD_MIN_LENGTH) {
    return {
      ok: false,
      error: `Пароль должен содержать минимум ${PARENT_PASSWORD_MIN_LENGTH} символа.`,
    };
  }
  if (trimmedPassword !== trimmedConfirm) {
    return {
      ok: false,
      error: 'Пароли не совпадают.',
    };
  }
  if (
    trimmedHint.length > 0 &&
    trimmedHint.toLowerCase().includes(trimmedPassword.toLowerCase())
  ) {
    return {
      ok: false,
      error: 'Подсказка не должна содержать сам пароль.',
    };
  }

  return {
    ok: true,
    trimmedPassword,
    trimmedHint,
    isNumeric: isNumericPasswordString(trimmedPassword),
  };
}

export function applyParentPasswordChange(
  state: PlayerState,
  newPassword: string,
  confirmPassword: string,
  newHint: string
): {ok: true; nextState: PlayerState} | {ok: false; error: string} {
  const validation = validateParentPasswordChange(newPassword, confirmPassword, newHint);
  if (!validation.ok) return validation;

  return {
    ok: true,
    nextState: {
      ...state,
      parentPassword: hashParentPassword(validation.trimmedPassword),
      parentPasswordHint: validation.trimmedHint,
      parentPasswordNumeric: validation.isNumeric,
    },
  };
}
