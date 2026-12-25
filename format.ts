// "YYYY-MM-DD" -> local Date (avoids timezone shifts)
function parse(d: string) {
  const [y, m, day] = d.split("-").map(Number);
  return new Date(y, m - 1, day);
}

export function fmtDate(d: string | null) {
  if (!d) return "";
  return parse(d).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" });
}

export function daysSince(d: string | null) {
  if (!d) return null;
  const diff = Date.now() - parse(d).getTime();
  const days = Math.floor(diff / 86_400_000);
  return days >= 0 ? days : null;
}

// Safe localStorage helpers (can throw in private mode / blocked storage)
export const ls = {
  get(key: string): string | null {
    try {
      return localStorage.getItem(key);
    } catch {
      return null;
    }
  },
  set(key: string, value: string) {
    try {
      localStorage.setItem(key, value);
    } catch {}
  },
  remove(key: string) {
    try {
      localStorage.removeItem(key);
    } catch {}
  },
};
