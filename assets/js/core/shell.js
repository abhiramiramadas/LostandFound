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

const mobileNav = document.createElement("nav");
mobileNav.className = "mobile-nav";
mobileNav.setAttribute("aria-label", "Mobile navigation");
mobileNav.innerHTML = `
  <div class="mobile-nav__inner">
    <a class="mobile-nav__item is-active" href="index.html">${icons.home}<span>Home</span></a>
    <button class="mobile-nav__item--report" type="button" data-report-open aria-label="Report an item">${icons.plus}</button>
  </div>
`;

document.body.append(mobileNav, reportDialog);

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

  const close = event.target.closest("[data-close-dialog]");
  if (close) {
    const dialog = close.closest("dialog");
    if (dialog) closeDialog(dialog);
  }
});

[reportDialog].forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) closeDialog(dialog);
  });
});
