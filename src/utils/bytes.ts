/** Byte helpers that do not rely on TextEncoder/TextDecoder/btoa (not all present in Hermes). */

export function utf8Encode(str: string): Uint8Array {
  const out: number[] = [];
  for (let i = 0; i < str.length; i++) {
    let c = str.charCodeAt(i);
    if (c >= 0xd800 && c <= 0xdbff && i + 1 < str.length) {
      const d = str.charCodeAt(i + 1);
      if (d >= 0xdc00 && d <= 0xdfff) {
        c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00);
        i++;
      }
    }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return Uint8Array.from(out);
}

export function utf8Decode(bytes: Uint8Array): string {
  let s = '';
  const chunk: number[] = [];
  const flush = () => {
    s += String.fromCharCode(...chunk);
    chunk.length = 0;
  };
  for (let i = 0; i < bytes.length; ) {
    const b = bytes[i++];
    let c: number;
    if (b < 0x80) c = b;
    else if (b < 0xe0) c = ((b & 31) << 6) | (bytes[i++] & 63);
    else if (b < 0xf0) c = ((b & 15) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    else c = ((b & 7) << 18) | ((bytes[i++] & 63) << 12) | ((bytes[i++] & 63) << 6) | (bytes[i++] & 63);
    if (c >= 0x10000) {
      c -= 0x10000;
      chunk.push(0xd800 + (c >> 10), 0xdc00 + (c & 1023));
    } else chunk.push(c);
    if (chunk.length > 4096) flush();
  }
  flush();
  return s;
}

const B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';

const B64_CODE = Array.from(B64, (c) => c.charCodeAt(0));
/** Character code → 6-bit value (255: not base64). */
const B64_VALUE = new Uint8Array(128).fill(255);
B64_CODE.forEach((code, i) => (B64_VALUE[code] = i));

// Both run over the whole family's data on every save, on phones without a JIT:
// tables and blocks instead of a search or a new string per character.
export function toBase64(bytes: Uint8Array): string {
  const blocks: string[] = [];
  let codes: number[] = [];
  const whole = bytes.length - (bytes.length % 3);
  for (let i = 0; i < whole; i += 3) {
    const n = (bytes[i] << 16) | (bytes[i + 1] << 8) | bytes[i + 2];
    codes.push(B64_CODE[n >> 18], B64_CODE[(n >> 12) & 63], B64_CODE[(n >> 6) & 63], B64_CODE[n & 63]);
    if (codes.length >= 4096) {
      blocks.push(String.fromCharCode(...codes));
      codes = [];
    }
  }
  blocks.push(String.fromCharCode(...codes));
  const rest = bytes.length - whole;
  if (rest) {
    const n = (bytes[whole] << 16) | ((bytes[whole + 1] ?? 0) << 8);
    blocks.push(B64[n >> 18] + B64[(n >> 12) & 63] + (rest === 2 ? B64[(n >> 6) & 63] : '=') + '=');
  }
  return blocks.join('');
}

export function fromBase64(str: string): Uint8Array {
  let end = str.length;
  while (end > 0 && str[end - 1] === '=') end--;
  const out = new Uint8Array(Math.floor((end * 3) / 4));
  let bits = 0;
  let value = 0;
  let o = 0;
  for (let i = 0; i < end; i++) {
    const code = str.charCodeAt(i);
    const v = code < 128 ? B64_VALUE[code] : 255;
    if (v === 255) throw new Error('invalid base64');
    value = ((value << 6) | v) & 0xffff;
    bits += 6;
    if (bits >= 8) {
      bits -= 8;
      out[o++] = (value >> bits) & 255;
    }
  }
  return out;
}

export const toHex = (b: Uint8Array) => Array.from(b, (x) => x.toString(16).padStart(2, '0')).join('');
export const fromHex = (h: string) => Uint8Array.from(h.match(/../g) ?? [], (x) => parseInt(x, 16));
