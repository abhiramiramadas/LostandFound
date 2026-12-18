import { db, ITEMS_COLLECTION } from "./firebase.js";

export async function getItems(type) {
  const snapshot = await db.collection(ITEMS_COLLECTION)
    .where("type", "==", type)
    .get();

  return snapshot.docs
    .map((doc) => ({ id: doc.id, ...doc.data() }))
    .sort((a, b) => (b.timestamp || 0) - (a.timestamp || 0));
}

export async function getItem(id) {
  const doc = await db.collection(ITEMS_COLLECTION).doc(id).get();
  return doc.exists ? { id: doc.id, ...doc.data() } : null;
}

function normalize(value) {
  return String(value ?? "").toLowerCase().replace(/\s+/g, " ").trim();
}

function tokenizeDescription(description) {
  const stopWords = new Set((
    "a an the and or but for with without to of in on at by from it this that these those my his her their " +
    "some any all can would could should is are was were be been being item items thing things"
  ).split(" "));

  return String(description ?? "")
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2 && !stopWords.has(word));
}

export async function getSimilarItems(item, limit = 6) {
  const oppositeType = item.type === "lost" ? "found" : "lost";
  const snapshot = await db.collection(ITEMS_COLLECTION)
    .where("type", "==", oppositeType)
    .get();

  const candidateWords = tokenizeDescription(item.description);
  const currentLocation = normalize(item.location);

  return snapshot.docs
    .filter((doc) => doc.id !== item.id && doc.data().status !== "resolved")
    .map((doc) => {
      const candidate = { id: doc.id, ...doc.data() };
      let score = 0;

      if (candidate.category === item.category) score += 6;
      if (normalize(candidate.location) === currentLocation) score += 4;

      const candidateDescription = normalize(candidate.description);
      for (const word of new Set(candidateWords)) {
        if (candidateDescription.includes(word)) score += 1;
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
export async function markReturned(id, token) {
  await db.collection(ITEMS_COLLECTION).doc(id).update({
    status: "resolved",
    resolvedAt: Date.now(),
    closeToken: token
  });
}
