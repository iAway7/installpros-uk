/**
 * The page someone was on before this one, within this visit. Links between
 * pages are client-side navigations, which never change document.referrer, so
 * the header records each path as it changes. A full page load starts over,
 * and then document.referrer is right again.
 */
let previous = "";
let current = "";

export function notePath(path: string) {
  if (path === current) return;
  previous = current;
  current = path;
}

export function previousPath() {
  return previous;
}
