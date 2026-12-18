import { getItem, getSimilarItems, markReturned } from "../core/items.js";
import { manageLink, tokenFor } from "../core/owner.js";
import { emptyState, itemCard, loadingState } from "../core/templates.js";
import { categoryLabel, escapeHtml, formatFullDate, formatRelative, icons } from "../core/ui.js";

const params = new URLSearchParams(window.location.search);
const itemId = params.get("id");
const itemContainer = document.getElementById("itemContainer");
const matchesContainer = document.getElementById("matchesContainer");
const matchesCount = document.getElementById("matchesCount");

function attachImageFallbacks(scope) {
  scope.querySelectorAll("img").forEach((img) => {
    const markMissing = () => {
      const media = img.closest(".detail__media") || img.closest(".card__media");
      if (media) media.classList.add("is-missing");
      img.remove();
    };

    if (img.complete && img.naturalWidth === 0) {
      markMissing();
      return;
    }

    img.addEventListener("error", markMissing, { once: true });
  });
}

async function copyToClipboard(text) {
  if (navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Fall through to the legacy copy method.
    }
  }

  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();

  const copied = document.execCommand("copy");
  textarea.remove();

  if (!copied) throw new Error("Copy failed");
}

function ownerPanel(item, token) {
  if (!token || item.status === "resolved") return "";
  const fresh = params.get("new") === "1";
  const done = item.type === "found" ? "It's back with its owner" : "I got it back";
  return `
    <div class="owner-panel">
      <strong>${fresh ? "Posted! This is your item." : "You posted this."}</strong>
      <p>When it's sorted, mark it returned so it comes off the board. Only you can — keep this private link if you might switch phones.</p>
      <div class="owner-panel__actions">
        <button class="btn btn--primary btn--sm" type="button" id="markReturned">${icons.check} ${done}</button>
        <button class="btn btn--ghost btn--sm" type="button" id="copyManage">${icons.copy} Copy private link</button>
      </div>
    </div>
  `;
}

function detailTemplate(item, token) {
  const type = item.type === "found" ? "found" : "lost";
  const resolved = item.status === "resolved";
  const typeLabel = type === "found" ? "Found" : "Lost";
  const hasContact = Boolean(item.contact?.trim());
  const category = categoryLabel(item.category);

  return `
    <article class="detail">
      <div class="detail__media">
        <img src="${escapeHtml(item.imageURL)}" alt="${escapeHtml(`${category} item ${type.toLowerCase()}`)}">
        <span class="badge badge--${type}">${typeLabel}</span>
      </div>

      <div class="detail__info">
        ${resolved ? `<div class="resolved-banner">${icons.check} Reunited ${escapeHtml(formatRelative(item.resolvedAt))} — this item is back with its owner.</div>` : ""}
        ${ownerPanel(item, token)}
        <div class="detail__tags">
          <span class="tag tag--blue">${escapeHtml(category)}</span>
          <span class="tag">${typeLabel}</span>
          <span class="tag">${escapeHtml(formatRelative(item.timestamp))}</span>
        </div>

        <h1>${escapeHtml(item.description || "No description provided")}</h1>

        <dl class="meta-list">
          <div>
            <dt>Type</dt>
            <dd>${typeLabel}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>${escapeHtml(category)}</dd>
          </div>
          <div>
            <dt>Location</dt>
            <dd>${escapeHtml(item.location || "Not set")}</dd>
          </div>
          <div>
            <dt>Reported</dt>
            <dd>${escapeHtml(formatFullDate(item.timestamp))}</dd>
          </div>
        </dl>

        <div class="contact-card">
          <div>
            <span class="contact-card__label">Contact</span>
            <p class="contact-card__value">${hasContact ? escapeHtml(item.contact) : "No contact was left"}</p>
          </div>
          <button class="btn btn--sm" id="copyContact" type="button" ${hasContact ? "" : "disabled"}>
            ${icons.copy} Copy
          </button>
        </div>

        <div class="detail-actions">
          <button class="btn btn--ghost" type="button" id="shareItem">${icons.share} Share</button>
          <a class="btn btn--primary" href="post.html">Report something similar</a>
          <a class="btn btn--ghost" href="index.html">Back to board</a>
        </div>
      </div>
    </article>
  `;
}

function bindShare(item) {
  document.getElementById("shareItem")?.addEventListener("click", async () => {
    const url = `${location.origin}${location.pathname}?id=${encodeURIComponent(item.id)}`;
    const text = `${item.type === "found" ? "Found" : "Lost"}: ${item.description || ""} — ${item.location || ""}`.slice(0, 180);
    if (navigator.share) {
      try { await navigator.share({ title: "Lost & Found", text, url }); } catch { /* cancelled */ }
      return;
    }
    window.open(`https://wa.me/?text=${encodeURIComponent(`${text}\n${url}`)}`, "_blank", "noopener");
  });
}

function bindOwnerActions(item, token) {
  if (!token) return;
  document.getElementById("copyManage")?.addEventListener("click", async (event) => {
    try {
      await copyToClipboard(manageLink(item.id, token));
      event.currentTarget.innerHTML = `${icons.check} Copied — keep it private`;
    } catch { /* ignore */ }
  });
  document.getElementById("markReturned")?.addEventListener("click", async (event) => {
    const button = event.currentTarget;
    if (!confirm("Mark this item as returned? It will come off the board.")) return;
    button.disabled = true;
    button.textContent = "Saving…";
    try {
      await markReturned(item.id, token);
      const updated = { ...item, status: "resolved", resolvedAt: Date.now() };
      itemContainer.innerHTML = detailTemplate(updated, token);
      bindShare(updated);
      bindCopyButton(updated);
      history.replaceState(null, "", `?id=${encodeURIComponent(item.id)}`);
    } catch (error) {
      console.error("Unable to mark returned:", error);
      button.disabled = false;
      button.textContent = "Couldn't save — try again";
    }
  });
}

function bindCopyButton(item) {
  const copyButton = itemContainer.querySelector("#copyContact");
  if (!copyButton || !item.contact?.trim()) return;

  const original = copyButton.innerHTML;

  copyButton.addEventListener("click", async () => {
    copyButton.disabled = true;

    try {
      await copyToClipboard(item.contact.trim());
      copyButton.innerHTML = `${icons.check} Copied`;
      window.setTimeout(() => {
        copyButton.innerHTML = original;
        copyButton.disabled = false;
      }, 1800);
    } catch (error) {
      console.error("Unable to copy contact:", error);
      copyButton.innerHTML = "Copy failed";
      copyButton.disabled = false;
    }
  });
}

async function loadMatches(item) {
  matchesContainer.innerHTML = loadingState("Loading similar items…");

  try {
    const matches = await getSimilarItems(item, 4);

    matchesCount.textContent = `${matches.length} item${matches.length === 1 ? "" : "s"}`;

    if (matches.length === 0) {
      matchesContainer.innerHTML = emptyState({
        icon: icons.image,
        title: "No close matches yet",
        text: "If you recognize something here, post it and help connect the dots.",
        action: '<a class="btn btn--primary btn--sm" href="post.html">Post an item</a>'
      });
      return;
    }

    matchesContainer.innerHTML = matches.map(itemCard).join("");
    attachImageFallbacks(matchesContainer);
  } catch (error) {
    console.error("Unable to load similar items:", error);
    matchesCount.textContent = "0 items";
    matchesContainer.innerHTML = emptyState({
      icon: icons.alert,
      title: "Couldn't load similar items",
      text: "Check your connection and refresh this page to try again."
    });
  }
}

async function loadItem() {
  if (!itemId) {
    itemContainer.innerHTML = emptyState({
      icon: icons.alert,
      title: "This link is incomplete",
      text: "Open an item from the board to see its details.",
      action: '<a class="btn btn--primary btn--sm" href="index.html">Browse items</a>'
    });
    return;
  }

  try {
    const item = await getItem(itemId);

    if (!item) {
      itemContainer.innerHTML = emptyState({
        icon: icons.alert,
        title: "Item not found",
        text: "It may have been removed, or the link may be wrong.",
        action: '<a class="btn btn--primary btn--sm" href="index.html">Browse items</a>'
      });
      return;
    }

    const token = tokenFor(item.id);
    itemContainer.innerHTML = detailTemplate(item, token);
    bindOwnerActions(item, token);
    bindShare(item);
    attachImageFallbacks(itemContainer);
    bindCopyButton(item);
    await loadMatches(item);
  } catch (error) {
    console.error("Unable to load item:", error);
    itemContainer.innerHTML = emptyState({
      icon: icons.alert,
      title: "Couldn't load this item",
      text: "Check your connection and refresh the page to try again.",
      action: '<a class="btn btn--ghost btn--sm" href="index.html">Back to board</a>'
    });
  }
}

loadItem();