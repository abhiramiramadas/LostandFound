import { categoryLabel, escapeHtml, formatRelative, icons, normalizeCategory, truncate } from "./ui.js";

export function itemCard(item, index = 0) {
  const type = item.type === "found" ? "found" : "lost";
  const typeLabel = type === "found" ? "Found" : "Lost";
  const category = categoryLabel(item.category);
  const alt = `${category} item ${type.toLowerCase()} in ${item.location || "an unspecified location"}`;

  return `
    <a class="card" href="item.html?id=${encodeURIComponent(item.id)}" style="--i:${Math.min(index, 8)}">
      <div class="card__media">
        <img src="${escapeHtml(item.imageURL)}" alt="${escapeHtml(alt)}" loading="lazy">
        <span class="badge badge--${type}">${typeLabel}</span>
        ${item.status === "resolved" ? '<span class="badge badge--resolved">Reunited</span>' : ""}
      </div>
      <div class="card__body">
        <div class="card__top">
          <span class="card__category">${escapeHtml(category)}</span>
          <span class="card__time">${escapeHtml(formatRelative(item.timestamp))}</span>
        </div>
        <p class="card__desc">${escapeHtml(truncate(item.description, 110))}</p>
        <p class="card__meta">${icons.pin}<span>${escapeHtml(item.location || "Location not set")}</span></p>
      </div>
    </a>
  `;
}

export function spotlightCard(item) {
  const type = item.type === "found" ? "found" : "lost";
  const typeLabel = type === "found" ? "Found" : "Lost";
  const category = categoryLabel(item.category);

  return `
    <a class="spotlight" href="item.html?id=${encodeURIComponent(item.id)}">
      <div class="spotlight__media">
        <img src="${escapeHtml(item.imageURL)}" alt="${escapeHtml(`${category} item ${type.toLowerCase()}`)}">
        <span class="badge badge--${type}">${typeLabel}</span>
      </div>
      <div class="spotlight__body">
        <div class="spotlight__top">
          <span class="eyebrow">Community spotlight</span>
          <span class="spotlight__time">${escapeHtml(formatRelative(item.timestamp))}</span>
        </div>
        <h3>${escapeHtml(truncate(item.description, 150))}</h3>
        <p>${escapeHtml(item.location || "Location not set")} · ${escapeHtml(category)}</p>
        <span class="btn btn--primary btn--sm">Quick view ${icons.arrow}</span>
      </div>
    </a>
  `;
}

export function emptyState({ icon = icons.inbox, title, text, action = "" }) {
  return `
    <div class="empty">
      <div class="empty__icon">${icon}</div>
      <h3>${escapeHtml(title)}</h3>
      <p>${escapeHtml(text)}</p>
      ${action}
    </div>
  `;
}

export function loadingState(message = "Loading items…") {
  return emptyState({
    icon: icons.image,
    title: message,
    text: "This should only take a moment."
  });
}

export function skeletonCard() {
  return `
    <div class="card card--skeleton" aria-hidden="true">
      <div class="card__media skeleton-block"></div>
      <div class="card__body">
        <div class="skeleton-row skeleton-row--wide"></div>
        <div class="skeleton-row"></div>
        <div class="skeleton-row skeleton-row--short"></div>
      </div>
    </div>
  `;
}