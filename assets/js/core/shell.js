import { icons } from "./ui.js";

const reportDialog = document.createElement("dialog");
reportDialog.id = "reportDialog";
reportDialog.className = "shell-dialog";
reportDialog.innerHTML = `
  <div class="shell-dialog__panel">
    <div class="dialog-head">
      <div>
        <span class="eyebrow">Community board</span>
        <h2>Report an item</h2>
      </div>
      <button class="dialog-close" type="button" data-close-dialog aria-label="Close report dialog">
        ${icons.close}
      </button>
    </div>
    <div class="dialog-body">
      <p style="color: var(--muted); font-size: 14px;">Tell the community what you lost or found. A photo and a few details make matching much easier.</p>
      <div class="report-choice" style="margin-top: 18px;">
        <a href="post.html?type=lost" data-close-dialog>
          <span class="report-choice__icon">${icons.pin}</span>
          <span>
            <strong>I can't find my item</strong>
            <small>Add the details and photo you remember.</small>
          </span>
          <span class="report-choice__arrow">${icons.arrow}</span>
        </a>
        <a href="post.html?type=found" data-close-dialog>
          <span class="report-choice__icon">${icons.gift}</span>
          <span>
            <strong>I found something</strong>
            <small>Post it as found and help someone reconnect.</small>
          </span>
          <span class="report-choice__arrow">${icons.arrow}</span>
        </a>
      </div>
      <div class="demo-note" style="margin-top: 18px;">
        ${icons.shield}
        <span>Lost something or found something? Either way, a clear report helps the right person notice it.</span>
      </div>
    </div>
    <div class="dialog-foot">You can report anonymously by leaving the contact field blank.</div>
  </div>
`;

const notificationsDialog = document.createElement("dialog");
notificationsDialog.id = "notificationsDialog";
notificationsDialog.className = "shell-dialog";
notificationsDialog.innerHTML = `
  <div class="shell-dialog__panel">
    <div class="dialog-head">
      <div>
        <span class="eyebrow">Recent activity</span>
        <h2>Notifications</h2>
      </div>
      <button class="dialog-close" type="button" data-close-dialog aria-label="Close notifications">
        ${icons.close}
      </button>
    </div>
    <div class="dialog-body">
      <div class="notification-list" id="notificationList">
        <div class="notification-item">
          <span class="notification-item__icon">${icons.bell}</span>
          <div>
            <strong>Someone reacted to your report</strong>
            <p>Your lost keys are getting attention from the community.</p>
            <time>2m ago</time>
          </div>
        </div>
        <div class="notification-item">
          <span class="notification-item__icon">${icons.gift}</span>
          <div>
            <strong>A possible match for your wallet</strong>
            <p>A brown leather wallet was found near the cafeteria entrance.</p>
            <time>24m ago</time>
          </div>
        </div>
        <div class="notification-item">
          <span class="notification-item__icon">${icons.shield}</span>
          <div>
            <strong>Board reminder</strong>
            <p>Add a contact detail if you want someone to reach you more easily.</p>
            <time>2h ago</time>
          </div>
        </div>
      </div>
    </div>
    <div class="dialog-foot">
      <button class="btn btn--ghost btn--sm" type="button" id="clearNotifications">Clear notifications</button>
    </div>
  </div>
`;

const profileDialog = document.createElement("dialog");
profileDialog.id = "profileDialog";
profileDialog.className = "shell-dialog";
profileDialog.innerHTML = `
  <div class="shell-dialog__panel">
    <div class="dialog-head">
      <div>
        <span class="eyebrow">Your account</span>
        <h2>Profile</h2>
      </div>
      <button class="dialog-close" type="button" data-close-dialog aria-label="Close profile">
        ${icons.close}
      </button>
    </div>
    <div class="dialog-body">
      <div class="profile-card">
        <div class="profile-card__avatar" id="profileAvatar">AB</div>
        <h3 id="profileName">Abby</h3>
        <p id="profileEmail">abby@campus.edu · Campus member</p>
      </div>
      <div class="profile-actions">
        <button class="btn btn--ghost btn--block" type="button" id="myItems">My items</button>
        <button class="btn btn--ghost btn--block" type="button" data-report-open>Report an item</button>
        <button class="btn btn--ghost btn--block" type="button" id="signOut">Sign out</button>
      </div>
    </div>
    <div class="dialog-foot">This is a lightweight demo profile. Sign-out only resets the local preview.</div>
  </div>
`;

const mobileNav = document.createElement("nav");
mobileNav.className = "mobile-nav";
mobileNav.setAttribute("aria-label", "Mobile navigation");
mobileNav.innerHTML = `
  <div class="mobile-nav__inner">
    <a class="mobile-nav__item is-active" href="index.html">${icons.home}<span>Home</span></a>
    <button class="mobile-nav__item--report" type="button" data-report-open aria-label="Report an item">${icons.plus}</button>
    <button class="mobile-nav__item" type="button" data-profile-button>${icons.profile}<span>Profile</span></button>
  </div>
`;

document.body.append(mobileNav, reportDialog, notificationsDialog, profileDialog);

function openDialog(dialog) {
  const current = document.querySelector("dialog[open]");
  if (current && current !== dialog) current.close();

  if (typeof dialog.showModal === "function") {
    dialog.showModal();
  } else {
    dialog.setAttribute("open", "");
  }
}

function closeDialog(dialog) {
  if (dialog.open) dialog.close();
  else dialog.removeAttribute("open");
}

document.addEventListener("click", (event) => {
  if (event.target.closest("#filterButton")) return;
  const trigger = event.target.closest("[data-report-open]");
  if (trigger) {
    event.preventDefault();
    openDialog(reportDialog);
    return;
  }

  const profileTrigger = event.target.closest("[data-profile-button]");
  if (profileTrigger) {
    event.preventDefault();
    openDialog(profileDialog);
    return;
  }

  const close = event.target.closest("[data-close-dialog]");
  if (close) {
    const dialog = close.closest("dialog");
    if (dialog) closeDialog(dialog);
  }
});

[reportDialog, notificationsDialog, profileDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
});

document.getElementById("clearNotifications")?.addEventListener("click", () => {
  const list = document.getElementById("notificationList");
  if (!list) return;
  list.innerHTML = `
    <div class="empty" style="padding: 32px 18px;">
      <div class="empty__icon">${icons.check}</div>
      <h3>All caught up</h3>
      <p>You're all caught up with the community board.</p>
    </div>
  `;
});

document.getElementById("signOut")?.addEventListener("click", () => {
  document.getElementById("profileAvatar").textContent = "G";
  document.getElementById("profileName").textContent = "Guest";
  document.getElementById("profileEmail").textContent = "guest@campus.edu · Signed out";

  const avatar = document.querySelector(".profile-button__avatar");
  const label = document.querySelector(".profile-button span");
  if (avatar) avatar.textContent = "G";
  if (label) label.textContent = "Guest";
});

document.getElementById("myItems")?.addEventListener("click", () => {
  closeDialog(profileDialog);

  const allItemsDialog = document.getElementById("allItemsDialog");
  if (allItemsDialog) {
    allItemsDialog.dispatchEvent(new CustomEvent("open-all-items", { bubbles: true }));
    return;
  }

  window.location.href = "index.html";
});