const DEMO_STORAGE_KEY = "lostFound.demoItems.v1";
const LOCAL_HOSTS = new Set(["localhost", "127.0.0.1", "[::1]"]);

const seedItems = [
  {
    id: "demo-keys",
    type: "lost",
    category: "keys",
    location: "Library, 2nd floor",
    description: "Black car keys with a silver fob and a small blue keychain. I think I left them near the study tables after group work.",
    contact: "maya.chen@campus.edu",
    imageURL: "assets/images/keys.svg",
    timestamp: Date.now() - 1000 * 60 * 42
  },
  {
    id: "demo-wallet",
    type: "lost",
    category: "wallet",
    location: "Cafeteria, north entrance",
    description: "Brown leather wallet with a coffee stain on the flap. Student ID and a library card are inside.",
    contact: "jordan.lee@campus.edu",
    imageURL: "assets/images/wallet.svg",
    timestamp: Date.now() - 1000 * 60 * 135
  },
  {
    id: "demo-earbuds",
    type: "lost",
    category: "smart-device",
    location: "Student union, bus stop",
    description: "White wireless earbuds with one charging case. The left bud has a tiny scratch near the hinge.",
    contact: "sam.patel@campus.edu",
    imageURL: "assets/images/earbuds.svg",
    timestamp: Date.now() - 1000 * 60 * 310
  },
  {
    id: "demo-earbuds-case",
    type: "found",
    category: "smart-device",
    location: "Library, 1st floor",
    description: "White wireless earbuds case found on the windowsill. One bud is inside; the other is not. Please contact the library desk.",
    contact: "library@campus.edu",
    imageURL: "assets/images/earbuds-case.svg",
    timestamp: Date.now() - 1000 * 60 * 95
  },
  {
    id: "demo-phone",
    type: "found",
    category: "smart-device",
    location: "Gym, locker room",
    description: "Blue phone in a clear case. The screen is intact and the lock screen shows a green plant wallpaper.",
    contact: "gymfront@campus.edu",
    imageURL: "assets/images/phone.svg",
    timestamp: Date.now() - 1000 * 60 * 480
  },
  {
    id: "demo-id-card",
    type: "found",
    category: "id-card",
    location: "Admin building, front desk",
    description: "Student ID card with a red stripe. It was tucked under a chair near the information desk.",
    contact: "studentops@campus.edu",
    imageURL: "assets/images/id-card.svg",
    timestamp: Date.now() - 1000 * 60 * 720
  },
  {
    id: "demo-bag",
    type: "lost",
    category: "bag",
    location: "Courtyard, near the fountain",
    description: "Black canvas tote bag with a stitched leaf logo. A notebook and a water bottle were inside.",
    contact: "aria.khan@campus.edu",
    imageURL: "assets/images/bag.svg",
    timestamp: Date.now() - 1000 * 60 * 900
  },
  {
    id: "demo-book",
    type: "found",
    category: "book",
    location: "Library, 3rd floor",
    description: "Statistics textbook with a blue cover and a gold star on the spine. Dropped between shelf 12 and 13.",
    contact: "library@campus.edu",
    imageURL: "assets/images/book.svg",
    timestamp: Date.now() - 1000 * 60 * 1200
  },
  {
    id: "demo-animal",
    type: "lost",
    category: "animal",
    location: "North dorm, courtyard",
    description: "Orange tabby cat with a white bell and a small notch in one ear. Usually answers to Mochi.",
    contact: "residence@campus.edu",
    imageURL: "assets/images/animal.svg",
    timestamp: Date.now() - 1000 * 60 * 1500
  }
];

function readStored() {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(DEMO_STORAGE_KEY) || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStored(items) {
  try {
    window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Demo submissions still work in-memory for the current session.
  }
}

export function isDemoMode() {
  return false;
}

export function getDemoItems() {
  const stored = readStored();
  return [...stored, ...seedItems].sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

export function getDemoItem(id) {
  return getDemoItems().find((item) => item.id === id) || null;
}

export function addDemoItem(input) {
  const item = {
    id: `demo-user-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    type: input.type === "found" ? "found" : "lost",
    category: input.category || "other",
    location: input.location || "Location not set",
    description: input.description || "No description provided.",
    contact: input.contact || "",
    imageURL: input.imageURL || "assets/images/keys.svg",
    timestamp: Date.now()
  };

  const stored = readStored();
  stored.unshift(item);
  writeStored(stored.slice(0, 40));
  return item;
}

export function getDemoSimilar(item, limit = 4) {
  const oppositeType = item.type === "lost" ? "found" : "lost";
  const candidateType = item.type === "found" ? "lost" : "found";

  return getDemoItems()
    .filter((candidate) => candidate.id !== item.id && candidate.type === candidateType)
    .map((candidate) => {
      let score = 0;
      if (candidate.category === item.category) score += 6;
      if (candidate.location === item.location) score += 4;

      const left = `${item.description || ""} ${item.category || ""}`.toLowerCase();
      const right = `${candidate.description || ""} ${candidate.category || ""}`.toLowerCase();
      for (const word of left.match(/[a-z0-9]{4,}/g) || []) {
        if (right.includes(word)) score += 1;
      }

      return { item: candidate, score };
    })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => (
      b.score - a.score ||
      (b.item.timestamp || 0) - (a.item.timestamp || 0)
    ))
    .slice(0, limit)
    .map((entry) => entry.item);
}

export function getCategoryImage(category) {
  const images = {
    "smart-device": "assets/images/earbuds.svg",
    phone: "assets/images/phone.svg",
    wallet: "assets/images/wallet.svg",
    keys: "assets/images/keys.svg",
    "id-card": "assets/images/id-card.svg",
    bag: "assets/images/bag.svg",
    book: "assets/images/book.svg",
    animal: "assets/images/animal.svg",
    other: "assets/images/keys.svg"
  };

  return images[category] || "assets/images/keys.svg";
}

export function demoImageFor(category) {
  return getCategoryImage(category);
}