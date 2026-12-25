// The limits of the lightness of a colour that bk-model-viewer draws. A black or a white part is only a shape without
// edges: its faces need room to be lighter and darker than the colour.

/** The lowest lightness (OKLab L) that the viewer draws: the grey of black is #404040. */
export const MIN_LIGHTNESS = 0.37;
/** The highest lightness (OKLab L) that the viewer draws: the grey of white is #e4e4e4. */
export const MAX_LIGHTNESS = 0.92;

type Rgb = [number, number, number];

/** Linear sRGB of an OKLab colour (Björn Ottosson). */
function linear(L: number, a: number, b: number): Rgb {
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
}

/**
 * Limits the lightness of a colour in linear sRGB (0 to 1), as three stores colours. It keeps the hue: it sets the
 * OKLab L to the limit and keeps a and b. A colour outside sRGB then loses chroma until it fits. A colour between the
 * limits stays exactly as it is.
 */
export function limitLightness(r: number, g: number, b: number): Rgb {
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  if (L >= MIN_LIGHTNESS && L <= MAX_LIGHTNESS) return [r, g, b];
  const to = L < MIN_LIGHTNESS ? MIN_LIGHTNESS : MAX_LIGHTNESS;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  let out = linear(to, A, B);
  // The greatest share of the chroma that sRGB can show (a grey always fits).
  if (out.some((c) => c < 0 || c > 1)) {
    let fits = 0, over = 1;
    for (let i = 0; i < 12; i++) {
      const k = (fits + over) / 2;
      if (linear(to, A * k, B * k).some((c) => c < 0 || c > 1)) over = k;
      else fits = k;
    }
    out = linear(to, A * fits, B * fits);
  }
  return out.map((c) => Math.min(1, Math.max(0, c))) as Rgb;
}
