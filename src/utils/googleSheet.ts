const SPREADSHEET_ID = '1qGjGea8cKHfza8-TKSY7KCivIjKYZiRngCgSWeMZ2OA';
const SHEET_GID = '0';
const TARGET_CELL = 'D8';

interface GvizCell {
  v?: string | number | boolean | null;
  f?: string;
}

interface GvizResponse {
  status?: string;
  table?: {
    rows?: Array<{
      c?: Array<GvizCell | null>;
    }>;
  };
}

/**
 * Fetches the live value of a specific cell from '시트1' (gid=0) of the Google Spreadsheet
 * using Google Visualization JSONP so it works directly in the browser without CORS issues
 * and bypasses caching on every page load/refresh.
 */
export function fetchGoogleSheetCell(
  cell: string = TARGET_CELL,
  gid: string = SHEET_GID,
  spreadsheetId: string = SPREADSHEET_ID
): Promise<string | null> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || typeof document === 'undefined') {
      resolve(null);
      return;
    }

    const callbackName = `__gsheetCb_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
    const script = document.createElement('script');
    let settled = false;

    const cleanup = () => {
      try {
        delete (window as unknown as Record<string, unknown>)[callbackName];
      } catch {
        (window as unknown as Record<string, unknown>)[callbackName] = undefined;
      }
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
    };

    const timer = window.setTimeout(() => {
      if (settled) return;
      settled = true;
      cleanup();
      resolve(null);
    }, 8000);

    (window as unknown as Record<string, unknown>)[callbackName] = (data: GvizResponse) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();

      try {
        const cellObj = data?.table?.rows?.[0]?.c?.[0];
        if (!cellObj) {
          resolve(null);
          return;
        }
        const rawValue =
          typeof cellObj.f === 'string' && cellObj.f.trim() !== ''
            ? cellObj.f
            : cellObj.v !== null && cellObj.v !== undefined
              ? String(cellObj.v)
              : '';
        const trimmed = rawValue.trim();
        resolve(trimmed.length > 0 ? trimmed : null);
      } catch {
        resolve(null);
      }
    };

    script.onerror = () => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      cleanup();
      resolve(null);
    };

    const params = new URLSearchParams({
      tqx: `out:json;responseHandler:${callbackName}`,
      gid,
      range: cell,
      _t: String(Date.now()),
    });

    script.src = `https://docs.google.com/spreadsheets/d/${spreadsheetId}/gviz/tq?${params.toString()}`;
    script.async = true;
    document.head.appendChild(script);
  });
}
