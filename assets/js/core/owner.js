// The secret that lets the person who posted an item mark it returned.
// Kept on their device and in their private "manage" link (item.html?id=…#key=…).
const KEY = "lostFound.myPosts.v1";

export function newToken() {
  const bytes = crypto.getRandomValues(new Uint8Array(18));
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function read() {
  try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; }
}

export function rememberPost(id, token) {
  const all = read();
  all[id] = { token, t: Date.now() };
  try { localStorage.setItem(KEY, JSON.stringify(all)); } catch { /* private mode */ }
}

export function tokenFor(id) {
  const fromLink = new URLSearchParams(location.hash.slice(1)).get("key");
  if (fromLink && /^[a-f0-9]{24,64}$/.test(fromLink)) {
    rememberPost(id, fromLink);
    return fromLink;
  }
  return read()[id]?.token || null;
}

export function manageLink(id, token) {
  return `${location.origin}${location.pathname.replace(/[^/]*$/, "")}item.html?id=${encodeURIComponent(id)}#key=${token}`;
}
