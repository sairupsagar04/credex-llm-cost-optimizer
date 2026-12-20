/** USD formatting shared by the form, results page and OG image. */
export const usd = (n: number): string =>
  n.toLocaleString("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: Math.abs(n) < 100 ? 2 : 0,
  });

export const pct = (fraction: number): string =>
  `${(fraction * 100).toFixed(fraction * 100 < 10 ? 1 : 0)}%`;
