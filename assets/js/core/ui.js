export function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  }[character]));
}

export function truncate(value, length = 110) {
  const text = String(value ?? "").trim();
  if (text.length <= length) return text;
  return `${text.slice(0, length).trimEnd()}…`;
}

export const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "animal", label: "Animal" },
  { id: "wallet", label: "Wallet" },
  { id: "smart-device", label: "Smart Device" },
  { id: "keys", label: "Keys" },
  { id: "id-card", label: "ID Card" },
  { id: "bag", label: "Bag" },
  { id: "book", label: "Book" },
  { id: "other", label: "Other" }
];

export const PRIMARY_CATEGORIES = ["animal", "wallet", "smart-device"];
export const MORE_CATEGORIES = ["keys", "id-card", "bag", "book", "other"];

const categoryAliases = {
  phone: "smart-device",
  smartphone: "smart-device",
  electronics: "smart-device",
  pet: "animal",
  pets: "animal",
  idcard: "id-card",
  identity: "id-card",
  id: "id-card",
  smartdevice: "smart-device",
  others: "other",
  miscellaneous: "other"
};

export function normalizeCategory(category) {
  const value = String(category ?? "")
    .toLowerCase()
    .trim()
    .replace(/[\s_]+/g, "-");

  return categoryAliases[value] || value || "other";
}

export function categoryLabel(category) {
  const normalized = normalizeCategory(category);
  if (normalized === "all") return "All";

  const known = CATEGORIES.find((option) => option.id === normalized);
  if (known) return known.label;

  return normalized
    .split(/[- ]/)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");
}

function toMillis(timestamp) {
  if (!timestamp) return 0;
  if (typeof timestamp === "number") return timestamp;
  if (typeof timestamp.toMillis === "function") return timestamp.toMillis();

  const date = new Date(timestamp);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}

export function formatRelative(timestamp) {
  const value = toMillis(timestamp);
  if (!value) return "Recently";

  const seconds = Math.floor((Date.now() - value) / 1000);
  if (seconds < 45) return "Just now";

  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;

  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;

  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;

  const weeks = Math.floor(days / 7);
  if (weeks < 5) return `${weeks}w ago`;

  const months = Math.floor(days / 30);
  if (months < 12) return `${months}mo ago`;

  return `${Math.floor(months / 12)}y ago`;
}

export function formatFullDate(timestamp) {
  const value = toMillis(timestamp);
  if (!value) return "Date not set";

  return new Intl.DateTimeFormat("en", {
    day: "numeric",
    month: "short",
    year: "numeric"
  }).format(new Date(value));
}

const svg = (paths, options = {}) => `<svg width="${options.width || 20}" height="${options.height || 20}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${options.stroke || 1.9}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;

export const icons = {
  search: svg('<circle cx="11" cy="11" r="7"></circle><path d="m20 20-3.5-3.5"></path>', { width: 19 }),
  pin: svg('<path d="M12 21s7-5.5 7-11a7 7 0 1 0-14 0c0 5.5 7 11 7 11Z"></path><circle cx="12" cy="10" r="2.5"></circle>', { width: 15 }),
  copy: svg('<rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>', { width: 15 }),
  check: svg('<path d="m5 12 4.5 4.5L19 7"></path>', { width: 15, stroke: 2.2 }),
  inbox: svg('<path d="M3 18h18"></path><path d="M5 18V7a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v11"></path><path d="M3 12h18"></path>'),
  alert: svg('<path d="M12 9v4"></path><path d="M12 17h.01"></path><path d="M10.3 3.9 2.4 17.4a2 2 0 0 0 1.7 3h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z"></path>'),
  image: svg('<rect x="3" y="5" width="18" height="14" rx="3"></rect><circle cx="8.5" cy="10" r="1.5"></circle><path d="m21 15-4.5-4.5L9 18"></path>'),
  filter: svg('<path d="M4 6h16"></path><path d="M7 12h10"></path><path d="M10 18h4"></path>', { stroke: 2.2 }),
  bell: svg('<path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8"></path><path d="M13.7 21a2 2 0 0 1-3.4 0"></path>', { stroke: 1.9 }),
  profile: svg('<circle cx="12" cy="8" r="4"></circle><path d="M4 21c0-4.4 3.6-7 8-7s8 2.6 8 7"></path>', { stroke: 1.9 }),
  plus: svg('<path d="M12 5v14"></path><path d="M5 12h14"></path>', { stroke: 2.2 }),
  arrow: svg('<path d="m5 12 14-14"></path><path d="M19 12H5"></path><path d="m12 19 7-7-7-7"></path>', { stroke: 2 }),
  close: svg('<path d="m6 6 12 12"></path><path d="M18 6 6 18"></path>', { stroke: 2.2 }),
  gift: svg('<rect x="4" y="9" width="16" height="12" rx="3"></rect><path d="M12 9v12"></path><path d="M12 9c-4 0-6-2-6-5 3 0 6 2 6 5Zm0 0c4 0 6-2 6-5-3 0-6 2-6 5Z"></path>', { stroke: 1.8 }),
  sparkle: svg('<path d="m12 3 1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3Z"></path><path d="M19 16l.9 2.1L22 19l-2.1.9L19 22l-.9-2.1L16 19l2.1-.9L19 16Z"></path>', { stroke: 1.8 }),
  clock: svg('<circle cx="12" cy="12" r="9"></circle><path d="M12 7v5l3 2"></path>'),
  shield: svg('<path d="M12 3 5 6v6c0 4.4 3 7.8 7 9 4-1.2 7-4.6 7-9V6Z"></path><path d="m9 12 2 2 4-4"></path>'),
  home: svg('<path d="M4 11 12 4l8 7"></path><path d="M6 10v10h12V10"></path>', { stroke: 2 }),
  share: svg('<circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><path d="m8.6 13.5 6.8 4"></path><path d="m15.4 6.5-6.8 4"></path>', { width: 15 }),
  menu: svg('<path d="M4 7h16"></path><path d="M4 12h16"></path><path d="M4 17h16"></path>', { stroke: 2.2 })
};