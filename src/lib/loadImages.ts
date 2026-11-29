const FONT_TIMEOUT_MS = 3000;
const FONT_SPECS = ['300 1em "Geist"', '400 1em "Geist"', '500 1em "Geist"'];

interface FileState {
  loaded: number;
  total: number;
  hasHeader: boolean;
  done: boolean;
}

export interface LoadResult {
  urls: Record<string, string>;
  cleanup: () => void;
}

function loadFontWithTimeout(spec: string): Promise<void> {
  if (!("fonts" in document)) return Promise.resolve();
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      resolve();
    };
    const timer = window.setTimeout(finish, FONT_TIMEOUT_MS);
    document.fonts.load(spec).then(finish, finish);
  });
}

async function fetchImageWithProgress(
  url: string,
  state: FileState,
  onTick: () => void,
  signal: AbortSignal
): Promise<string> {
  try {
    const res = await fetch(url, { signal });
    if (!res.ok) {
      throw new Error(`HTTP ${res.status} loading ${url}`);
    }

    const contentLength = Number(res.headers.get("content-length")) || 0;
    state.total = contentLength;
    state.hasHeader = true;
    onTick();

    const chunks: Uint8Array<ArrayBuffer>[] = [];
    if (res.body) {
      const reader = res.body.getReader();
      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        if (value) {
          const copy = new Uint8Array(value.byteLength);
          copy.set(value);
          chunks.push(copy);
          state.loaded += value.byteLength;
          onTick();
        }
      }
    } else {
      const buf = await res.arrayBuffer();
      const copy = new Uint8Array(buf);
      chunks.push(copy);
      state.loaded = copy.byteLength;
      onTick();
    }

    const mime = res.headers.get("content-type") || "image/jpeg";
    const blob = new Blob(chunks, { type: mime });
    const objectUrl = URL.createObjectURL(blob);

    if (signal.aborted) {
      URL.revokeObjectURL(objectUrl);
      return url;
    }

    const img = new Image();
    img.src = objectUrl;
    try {
      await img.decode();
    } catch (decodeErr) {
      console.error(`Failed to decode ${url}:`, decodeErr);
    }

    state.done = true;
    onTick();
    return objectUrl;
  } catch (err) {
    if (!signal.aborted) {
      console.error(`Failed to load ${url}:`, err);
    }
    state.hasHeader = true;
    state.done = true;
    onTick();
    return url;
  }
}

export async function loadImagesAndFonts(
  urls: string[],
  onProgress: (progress: number) => void,
  signal: AbortSignal
): Promise<LoadResult> {
  const states: FileState[] = urls.map(() => ({
    loaded: 0,
    total: 0,
    hasHeader: false,
    done: false,
  }));

  let maxProgress = 0;

  const report = () => {
    if (signal.aborted) return;
    const allHaveHeaders = states.every((s) => s.hasHeader);
    const allHaveLength = allHaveHeaders && states.every((s) => s.total > 0);
    let raw = 0;
    if (allHaveLength) {
      const totalBytes = states.reduce((acc, s) => acc + s.total, 0);
      const loadedBytes = states.reduce(
        (acc, s) => acc + (s.done ? s.total : Math.min(s.loaded, s.total)),
        0
      );
      raw = totalBytes > 0 ? loadedBytes / totalBytes : 0;
    } else {
      const finished = states.filter((s) => s.done).length;
      raw = urls.length > 0 ? finished / urls.length : 1;
    }
    maxProgress = Math.max(maxProgress, Math.min(1, raw));
    onProgress(maxProgress);
  };

  const objectUrls: string[] = [];
  const urlEntries = await Promise.all([
    ...urls.map(async (u, idx) => {
      const resolved = await fetchImageWithProgress(u, states[idx], report, signal);
      if (resolved.startsWith("blob:")) {
        objectUrls.push(resolved);
      }
      return [u, resolved] as const;
    }),
    ...FONT_SPECS.map((spec) => loadFontWithTimeout(spec).then(() => null)),
  ]);

  const map: Record<string, string> = {};
  for (const entry of urlEntries) {
    if (entry) {
      map[entry[0]] = entry[1];
    }
  }

  return {
    urls: map,
    cleanup: () => {
      for (const objUrl of objectUrls) {
        URL.revokeObjectURL(objUrl);
      }
    },
  };
}
