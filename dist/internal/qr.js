/**
 * A QR code encoder (ISO/IEC 18004), byte mode, versions 1 to 40, all four error correction levels. No dependency.
 * `encodeQr(text)` returns the module matrix; `qrPath()` draws it as one SVG path.
 *
 * Steps: UTF-8 bytes → data codewords (mode, count, data, terminator, padding) → Reed-Solomon blocks over GF(256)
 * → interleave → place in the matrix around the function patterns (finders, timing, alignment, format, version) →
 * pick the mask with the lowest penalty.
 */
const ECC_INDEX = { L: 0, M: 1, Q: 2, H: 3 };
/** The two bits of the format information for each level. */
const ECC_FORMAT_BITS = { L: 1, M: 0, Q: 3, H: 2 };
/** Error correction codewords per block, by level (L, M, Q, H) and version (index 0 is unused). */
const ECC_CODEWORDS_PER_BLOCK = [
    [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
    [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
    [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
];
/** Number of error correction blocks, by level and version. */
const NUM_BLOCKS = [
    [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
    [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
    [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
    [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81],
];
/** Number of modules that can hold data (all but the function patterns). */
function rawDataModules(version) {
    let n = (16 * version + 128) * version + 64;
    if (version >= 2) {
        const align = Math.floor(version / 7) + 2;
        n -= (25 * align - 10) * align - 55;
        if (version >= 7)
            n -= 36;
    }
    return n;
}
function dataCodewords(version, ecc) {
    const e = ECC_INDEX[ecc];
    return Math.floor(rawDataModules(version) / 8) - ECC_CODEWORDS_PER_BLOCK[e][version] * NUM_BLOCKS[e][version];
}
/** The text as UTF-8 bytes. */
const utf8 = (text) => [...new TextEncoder().encode(text)];
/* ---- Reed-Solomon over GF(2^8), polynomial 0x11D ---------------------------------------------------------------- */
const EXP = new Uint8Array(512);
const LOG = new Uint8Array(256);
{
    let x = 1;
    for (let i = 0; i < 255; i++) {
        EXP[i] = x;
        LOG[x] = i;
        x <<= 1;
        if (x & 0x100)
            x ^= 0x11d;
    }
    for (let i = 255; i < 512; i++)
        EXP[i] = EXP[i - 255];
}
const mul = (a, b) => (a && b ? EXP[LOG[a] + LOG[b]] : 0);
/** The generator polynomial of the given degree, without its leading 1. */
function generator(degree) {
    const g = new Array(degree).fill(0);
    g[degree - 1] = 1;
    let root = 1;
    for (let i = 0; i < degree; i++) {
        for (let j = 0; j < degree; j++) {
            g[j] = mul(g[j], root);
            if (j + 1 < degree)
                g[j] ^= g[j + 1];
        }
        root = mul(root, 2);
    }
    return g;
}
/** The error correction codewords of one block. */
function remainder(data, divisor) {
    const out = new Array(divisor.length).fill(0);
    for (const b of data) {
        const factor = b ^ out.shift();
        out.push(0);
        divisor.forEach((c, i) => (out[i] ^= mul(c, factor)));
    }
    return out;
}
/* ---- the matrix ------------------------------------------------------------------------------------------------- */
const bit = (value, i) => ((value >>> i) & 1) !== 0;
function alignmentPositions(version, size) {
    if (version === 1)
        return [];
    const n = Math.floor(version / 7) + 2;
    const step = version === 32 ? 26 : Math.ceil((version * 4 + 4) / (n * 2 - 2)) * 2;
    const out = [6];
    for (let pos = size - 7; out.length < n; pos -= step)
        out.splice(1, 0, pos);
    return out;
}
const MASKS = [
    (x, y) => (x + y) % 2 === 0,
    (_x, y) => y % 2 === 0,
    (x) => x % 3 === 0,
    (x, y) => (x + y) % 3 === 0,
    (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0,
    (x, y) => ((x * y) % 2) + ((x * y) % 3) === 0,
    (x, y) => ((((x * y) % 2) + ((x * y) % 3)) % 2) === 0,
    (x, y) => ((((x + y) % 2) + ((x * y) % 3)) % 2) === 0,
];
/** The matrix with the function patterns drawn (format bits are drawn per mask). */
function frame(version) {
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const fixed = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (x, y, dark) => {
        modules[y][x] = dark;
        fixed[y][x] = true;
    };
    for (let i = 0; i < size; i++) {
        set(6, i, i % 2 === 0);
        set(i, 6, i % 2 === 0);
    }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]]) {
        for (let dy = -4; dy <= 4; dy++) {
            for (let dx = -4; dx <= 4; dx++) {
                const x = cx + dx, y = cy + dy;
                if (x >= 0 && x < size && y >= 0 && y < size)
                    set(x, y, Math.max(Math.abs(dx), Math.abs(dy)) !== 2 && Math.max(Math.abs(dx), Math.abs(dy)) !== 4);
            }
        }
    }
    const pos = alignmentPositions(version, size);
    pos.forEach((cy, i) => pos.forEach((cx, j) => {
        if ((i === 0 && j === 0) || (i === 0 && j === pos.length - 1) || (i === pos.length - 1 && j === 0))
            return;
        for (let dy = -2; dy <= 2; dy++)
            for (let dx = -2; dx <= 2; dx++)
                set(cx + dx, cy + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
    }));
    // Reserve the format areas (drawn per mask) and draw the version information.
    drawFormat(set, size, "L", 0);
    if (version >= 7) {
        let rem = version;
        for (let i = 0; i < 12; i++)
            rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25);
        const bits = (version << 12) | rem;
        for (let i = 0; i < 18; i++) {
            const dark = bit(bits, i), a = size - 11 + (i % 3), b = Math.floor(i / 3);
            set(a, b, dark);
            set(b, a, dark);
        }
    }
    return { size, modules, fixed };
}
function drawFormat(set, size, ecc, mask) {
    const data = (ECC_FORMAT_BITS[ecc] << 3) | mask;
    let rem = data;
    for (let i = 0; i < 10; i++)
        rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    const bits = ((data << 10) | rem) ^ 0x5412;
    for (let i = 0; i <= 5; i++)
        set(8, i, bit(bits, i));
    set(8, 7, bit(bits, 6));
    set(8, 8, bit(bits, 7));
    set(7, 8, bit(bits, 8));
    for (let i = 9; i < 15; i++)
        set(14 - i, 8, bit(bits, i));
    for (let i = 0; i < 8; i++)
        set(size - 1 - i, 8, bit(bits, i));
    for (let i = 8; i < 15; i++)
        set(8, size - 15 + i, bit(bits, i));
    set(8, size - 8, true); // the one module that is always dark
}
/** The data bits of the text: mode, count, bytes, terminator, padding. */
function dataBits(bytes, version, capacity) {
    const bits = [];
    const push = (value, length) => { for (let i = length - 1; i >= 0; i--)
        bits.push((value >>> i) & 1); };
    push(0b0100, 4); // byte mode
    push(bytes.length, version < 10 ? 8 : 16);
    for (const b of bytes)
        push(b, 8);
    push(0, Math.min(4, capacity * 8 - bits.length));
    push(0, (8 - (bits.length % 8)) % 8);
    const out = [];
    for (let i = 0; i < bits.length; i += 8)
        out.push(parseInt(bits.slice(i, i + 8).join(""), 2));
    for (let pad = 0xec; out.length < capacity; pad ^= 0xec ^ 0x11)
        out.push(pad);
    return out;
}
/** Splits the data into blocks, adds the error correction of each and interleaves them. */
function interleave(data, version, ecc) {
    const e = ECC_INDEX[ecc];
    const blocks = NUM_BLOCKS[e][version], eccLen = ECC_CODEWORDS_PER_BLOCK[e][version];
    const raw = Math.floor(rawDataModules(version) / 8);
    const short = blocks - (raw % blocks), shortLen = Math.floor(raw / blocks);
    const divisor = generator(eccLen);
    const list = [];
    for (let i = 0, k = 0; i < blocks; i++) {
        const part = data.slice(k, k + shortLen - eccLen + (i < short ? 0 : 1));
        k += part.length;
        const check = remainder(part, divisor);
        if (i < short)
            part.push(0); // placeholder, skipped when interleaving
        list.push(part.concat(check));
    }
    const out = [];
    for (let i = 0; i < list[0].length; i++)
        list.forEach((block, j) => { if (i !== shortLen - eccLen || j >= short)
            out.push(block[i]); });
    return out;
}
/** The penalty of a finished matrix (ISO 18004, 7.8.3): runs, 2×2 blocks, finder-like patterns, balance. */
function penalty(m) {
    const size = m.length;
    let score = 0;
    const lines = (get) => {
        for (let a = 0; a < size; a++) {
            let run = 1;
            for (let b = 1; b < size; b++) {
                if (get(a, b) === get(a, b - 1))
                    run++;
                else {
                    if (run >= 5)
                        score += run - 2;
                    run = 1;
                }
            }
            if (run >= 5)
                score += run - 2;
            // 1:1:3:1:1 with four light modules on either side.
            for (let b = 0; b + 11 <= size; b++) {
                const w = Array.from({ length: 11 }, (_, i) => get(a, b + i));
                const f = [true, false, true, true, true, false, true];
                const core = f.every((v, i) => w[i + 4] === v);
                if (core && !w[0] && !w[1] && !w[2] && !w[3])
                    score += 40;
                const core2 = f.every((v, i) => w[i] === v);
                if (core2 && !w[7] && !w[8] && !w[9] && !w[10])
                    score += 40;
            }
        }
    };
    lines((y, x) => m[y][x]);
    lines((x, y) => m[y][x]);
    for (let y = 0; y < size - 1; y++)
        for (let x = 0; x < size - 1; x++)
            if (m[y][x] === m[y][x + 1] && m[y][x] === m[y + 1][x] && m[y][x] === m[y + 1][x + 1])
                score += 3;
    let dark = 0;
    for (const row of m)
        for (const v of row)
            if (v)
                dark++;
    score += (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1) * 10;
    return score;
}
/**
 * Encodes text. `ecc` is the level (default `M`: about 15 % of the code can be damaged). `mask` forces one of the 8
 * mask patterns (for tests); by default the function picks the best one. Throws a `RangeError` when the text is too long for
 * version 40 at that level.
 */
export function encodeQr(text, ecc = "M", mask) {
    const bytes = utf8(text);
    let version = 1;
    for (;; version++) {
        if (version > 40)
            throw new RangeError("The text is too long for a QR code");
        const capacity = dataCodewords(version, ecc);
        const needed = Math.ceil((4 + (version < 10 ? 8 : 16) + bytes.length * 8) / 8);
        if (needed <= capacity)
            break;
    }
    const codewords = interleave(dataBits(bytes, version, dataCodewords(version, ecc)), version, ecc);
    const { size, modules, fixed } = frame(version);
    // Zigzag in pairs of columns from the lower right, skipping the vertical timing pattern.
    let i = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
        if (right === 6)
            right = 5;
        for (let vert = 0; vert < size; vert++) {
            for (let j = 0; j < 2; j++) {
                const x = right - j;
                const y = ((right + 1) & 2) === 0 ? size - 1 - vert : vert;
                if (!fixed[y][x] && i < codewords.length * 8) {
                    modules[y][x] = bit(codewords[i >>> 3], 7 - (i & 7));
                    i++;
                }
            }
        }
    }
    const apply = (m) => {
        const out = modules.map((row, y) => row.map((v, x) => (fixed[y][x] ? v : v !== MASKS[m](x, y))));
        drawFormat((x, y, dark) => { out[y][x] = dark; }, size, ecc, m);
        return out;
    };
    if (mask !== undefined)
        return { size, version, mask, modules: apply(mask) };
    let best = 0, bestScore = Infinity, bestModules = [];
    for (let m = 0; m < 8; m++) {
        const out = apply(m);
        const score = penalty(out);
        if (score < bestScore) {
            best = m;
            bestScore = score;
            bestModules = out;
        }
    }
    return { size, version, mask: best, modules: bestModules };
}
/** The dark modules as one SVG path (`M x y h w v1 h-w z` per horizontal run), `offset` modules from the edge (the quiet zone). */
export function qrPath(code, offset = 0) {
    const parts = [];
    code.modules.forEach((row, y) => {
        for (let x = 0; x < row.length; x++) {
            if (!row[x])
                continue;
            let end = x;
            while (end + 1 < row.length && row[end + 1])
                end++;
            parts.push(`M${x + offset} ${y + offset}h${end - x + 1}v1h-${end - x + 1}z`);
            x = end;
        }
    });
    return parts.join("");
}
//# sourceMappingURL=qr.js.map