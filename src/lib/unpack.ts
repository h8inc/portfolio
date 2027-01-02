/** Files stay small in memory. Unpacked, all the pictures of a film would fill a phone. */
export type Packed = Map<string, Blob>;

declare global {
  interface Window {
    /** Files that index.html already asked for, before the page's code was here */
    early?: Record<string, Promise<Blob | null>>;
  }
}

async function get(url: string) {
  const early = await window.early?.[url];
  if (early) return early;
  const answer = await fetch(url);
  if (!answer.ok) throw new Error(`${answer.status} ${url}`);
  return answer.blob();
}

/** A picture, unpacked and ready to draw */
export async function unpack(url: string, packed: Packed) {
  const file = packed.get(url) ?? (await get(url));
  packed.set(url, file);
  return createImageBitmap(file);
}
