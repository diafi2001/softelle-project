const enc = new TextEncoder()

const FALLBACK_ITERATIONS = 5000

function toHex(buffer) {
  return Array.from(new Uint8Array(buffer))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
}

function rotr(x, n) {
  return ((x >>> n) | (x << (32 - n))) >>> 0
}

const SHA256_K = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
]

function sha256Block(h, block) {
  const w = new Uint32Array(64)
  for (let i = 0; i < 16; i++) {
    w[i] =
      ((block[i * 4] << 24) |
        (block[i * 4 + 1] << 16) |
        (block[i * 4 + 2] << 8) |
        block[i * 4 + 3]) >>>
      0
  }
  for (let i = 16; i < 64; i++) {
    const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3)
    const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10)
    w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0
  }
  let a = h[0]
  let b = h[1]
  let c = h[2]
  let d = h[3]
  let e = h[4]
  let f = h[5]
  let g = h[6]
  let hh = h[7]
  for (let i = 0; i < 64; i++) {
    const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25)
    const ch = (e & f) ^ (~e & g)
    const temp1 = (hh + S1 + ch + SHA256_K[i] + w[i]) >>> 0
    const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22)
    const maj = (a & b) ^ (a & c) ^ (b & c)
    const temp2 = (S0 + maj) >>> 0
    hh = g
    g = f
    f = e
    e = (d + temp1) >>> 0
    d = c
    c = b
    b = a
    a = (temp1 + temp2) >>> 0
  }
  h[0] = (h[0] + a) >>> 0
  h[1] = (h[1] + b) >>> 0
  h[2] = (h[2] + c) >>> 0
  h[3] = (h[3] + d) >>> 0
  h[4] = (h[4] + e) >>> 0
  h[5] = (h[5] + f) >>> 0
  h[6] = (h[6] + g) >>> 0
  h[7] = (h[7] + hh) >>> 0
}

function sha256(bytes) {
  const msg = new Uint8Array(bytes)
  const bitLen = msg.length * 8
  const withOne = new Uint8Array(msg.length + 1)
  withOne.set(msg)
  withOne[msg.length] = 0x80
  let paddedLen = withOne.length
  while (paddedLen % 64 !== 56) paddedLen++
  const padded = new Uint8Array(paddedLen + 8)
  padded.set(withOne)
  const hi = Math.floor(bitLen / 0x100000000) >>> 0
  const lo = bitLen >>> 0
  padded[paddedLen] = (hi >>> 24) & 0xff
  padded[paddedLen + 1] = (hi >>> 16) & 0xff
  padded[paddedLen + 2] = (hi >>> 8) & 0xff
  padded[paddedLen + 3] = hi & 0xff
  padded[paddedLen + 4] = (lo >>> 24) & 0xff
  padded[paddedLen + 5] = (lo >>> 16) & 0xff
  padded[paddedLen + 6] = (lo >>> 8) & 0xff
  padded[paddedLen + 7] = lo & 0xff

  const h = new Uint32Array([
    0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19,
  ])
  for (let off = 0; off < padded.length; off += 64) {
    sha256Block(h, padded.subarray(off, off + 64))
  }
  const out = new Uint8Array(32)
  for (let i = 0; i < 8; i++) {
    out[i * 4] = (h[i] >>> 24) & 0xff
    out[i * 4 + 1] = (h[i] >>> 16) & 0xff
    out[i * 4 + 2] = (h[i] >>> 8) & 0xff
    out[i * 4 + 3] = h[i] & 0xff
  }
  return out
}

function hmacSha256(key, msg) {
  let k = key
  if (k.length > 64) k = sha256(k)
  const ipad = new Uint8Array(64)
  const opad = new Uint8Array(64)
  for (let i = 0; i < 64; i++) {
    ipad[i] = (k[i] ?? 0) ^ 0x36
    opad[i] = (k[i] ?? 0) ^ 0x5c
  }
  const inner = new Uint8Array(64 + msg.length)
  inner.set(ipad)
  inner.set(msg, 64)
  const innerHash = sha256(inner)
  const outer = new Uint8Array(64 + innerHash.length)
  outer.set(opad)
  outer.set(innerHash, 64)
  return sha256(outer)
}

function intToBytes(value) {
  const b = new Uint8Array(4)
  b[0] = (value >>> 24) & 0xff
  b[1] = (value >>> 16) & 0xff
  b[2] = (value >>> 8) & 0xff
  b[3] = value & 0xff
  return b
}

async function pbkdf2Js(password, salt, iterations) {
  const p = enc.encode(password)
  const s = typeof salt === 'string' ? enc.encode(salt) : new Uint8Array(salt)
  const block = new Uint8Array(s.length + 4)
  block.set(s)
  block.set(intToBytes(1), s.length)
  let u = hmacSha256(p, block)
  const t = new Uint8Array(u.length)
  for (let i = 0; i < u.length; i++) t[i] = u[i]
  for (let i = 1; i < iterations; i++) {
    u = hmacSha256(p, u)
    for (let j = 0; j < u.length; j++) t[j] ^= u[j]
  }
  return toHex(t)
}

export function generateSalt(bytes = 16) {
  const arr = new Uint8Array(bytes)
  crypto.getRandomValues(arr)
  return toHex(arr.buffer)
}

export function generateToken(bytes = 32) {
  const arr = new Uint8Array(bytes)
  crypto.getRandomValues(arr)
  return toHex(arr.buffer)
}

export async function pbkdf2(password, salt, iterations = 150000) {
  if (typeof crypto !== 'undefined' && crypto.subtle?.importKey) {
    try {
      const keyMaterial = await crypto.subtle.importKey(
        'raw',
        enc.encode(password),
        'PBKDF2',
        false,
        ['deriveBits'],
      )
      const bits = await crypto.subtle.deriveBits(
        {
          name: 'PBKDF2',
          salt: enc.encode(salt),
          iterations,
          hash: 'SHA-256',
        },
        keyMaterial,
        256,
      )
      return toHex(bits)
    } catch {
      // fall through to the pure JS implementation below
    }
  }
  return pbkdf2Js(password, salt, Math.min(iterations, FALLBACK_ITERATIONS))
}

export async function hashPassword(password, salt) {
  return pbkdf2(password, salt)
}

export async function verifyPassword(password, salt, expectedHash) {
  const hash = await pbkdf2(password, salt)
  if (hash.length !== expectedHash.length) return false
  let diff = 0
  for (let i = 0; i < hash.length; i++) {
    diff |= hash.charCodeAt(i) ^ expectedHash.charCodeAt(i)
  }
  return diff === 0
}
