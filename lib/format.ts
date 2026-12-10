export function formatMoney(cents: number, currency: string) {
  try {
    return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(cents / 100);
  } catch {
    return `${currency} ${(cents / 100).toFixed(2)}`;
  }
}

/** Cloudinary pictures can be resized on the fly; other addresses are returned unchanged. */
export function thumb(url: string | null | undefined, width: number): string {
  if (!url) return "";
  return url.includes("res.cloudinary.com") && url.includes("/upload/") ? url.replace("/upload/", `/upload/c_limit,w_${width},h_${width},q_auto,f_auto/`) : url;
}
export function fit(url: string | null | undefined, width: number): string {
  if (!url) return "";
  return url.includes("res.cloudinary.com") && url.includes("/upload/") ? url.replace("/upload/", `/upload/c_limit,w_${width},q_auto,f_auto/`) : url;
}
