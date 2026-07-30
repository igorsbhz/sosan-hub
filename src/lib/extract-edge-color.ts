// Samples the four corners of an (already-uploaded, same-origin) image to
// guess the flat color a logo sits on, so the letterbox space around a
// width-fit "Imagem expandida" background can match it instead of clashing.
// Runs in the browser only (canvas + Image), called right after upload.
export function extractEdgeColor(url: string): Promise<string | null> {
  return new Promise((resolve) => {
    const img = new window.Image();
    img.onload = () => {
      try {
        const w = img.naturalWidth;
        const h = img.naturalHeight;
        if (!w || !h) return resolve(null);

        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d");
        if (!ctx) return resolve(null);
        ctx.drawImage(img, 0, 0);

        const inset = Math.max(1, Math.round(Math.min(w, h) * 0.02));
        const corners: Array<[number, number]> = [
          [inset, inset],
          [w - inset - 1, inset],
          [inset, h - inset - 1],
          [w - inset - 1, h - inset - 1],
        ];

        let r = 0;
        let g = 0;
        let b = 0;
        let count = 0;
        for (const [x, y] of corners) {
          const [pr, pg, pb, pa] = ctx.getImageData(x, y, 1, 1).data;
          if (pa > 200) {
            r += pr;
            g += pg;
            b += pb;
            count++;
          }
        }

        if (count === 0) return resolve(null);
        const toHex = (v: number) => Math.round(v / count).toString(16).padStart(2, "0");
        resolve(`#${toHex(r)}${toHex(g)}${toHex(b)}`);
      } catch {
        resolve(null);
      }
    };
    img.onerror = () => resolve(null);
    img.src = url;
  });
}
