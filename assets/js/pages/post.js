import { db } from "../core/firebase.js";
import { MAX_FILE_SIZE, uploadImageToCloudinary } from "../core/storage.js";
import { newToken, rememberPost } from "../core/owner.js";

const form = document.getElementById("postForm");
const fileInput = document.getElementById("imageFile");
const dropzone = document.querySelector(".dropzone");
const preview = document.getElementById("preview");
const status = document.getElementById("formStatus");
const submitButton = document.getElementById("submitBtn");

const params = new URLSearchParams(window.location.search);
const presetType = params.get("type");
if (presetType === "found" || presetType === "lost") {
  const radio = form.querySelector(`input[name="type"][value="${presetType}"]`);
  if (radio) radio.checked = true;
}

let selectedFile = null;
let previewUrl = null;

function showStatus(message, tone = "") {
  status.textContent = message;
  status.className = tone ? `form__status is-${tone}` : "form__status";
}

function handleFile(file) {
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    showStatus("Please choose an image file.", "error");
    fileInput.value = "";
    return;
  }

  if (file.size > MAX_FILE_SIZE) {
    showStatus("That image is over 8 MB. Choose a smaller file.", "error");
    fileInput.value = "";
    return;
  }

  if (previewUrl) URL.revokeObjectURL(previewUrl);

  selectedFile = file;
  previewUrl = URL.createObjectURL(file);
  preview.src = previewUrl;
  preview.hidden = false;
  dropzone.classList.add("has-file");
  showStatus("Photo ready. You can choose a different one anytime.");
}

fileInput.addEventListener("change", () => {
  handleFile(fileInput.files[0]);
});

["dragenter", "dragover"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.add("is-dragging");
  });
});

["dragleave", "drop"].forEach((eventName) => {
  dropzone.addEventListener(eventName, (event) => {
    event.preventDefault();
    dropzone.classList.remove("is-dragging");
  });
});

dropzone.addEventListener("drop", (event) => {
  const file = event.dataTransfer?.files?.[0];
  if (file) handleFile(file);
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  showStatus("");

  if (!form.checkValidity()) {
    form.reportValidity();
    return;
  }

  submitButton.disabled = true;
  submitButton.textContent = "Uploading photo…";

  try {
    const type = form.querySelector('input[name="type"]:checked').value;
    const location = document.getElementById("location").value.trim();
    const description = document.getElementById("description").value.trim();
    const contact = document.getElementById("contact").value.trim();
    const category = document.getElementById("category").value;

    const imageURL = await uploadImageToCloudinary(selectedFile);

    // The item and the poster's private key go in together, so only this
    // device (or whoever has the manage link) can later mark it returned.
    const ref = db.collection("items").doc();
    const token = newToken();
    const batch = db.batch();
    batch.set(ref, { type, location, description, contact, category, imageURL, timestamp: Date.now() });
    batch.set(ref.collection("private").doc("owner"), { token });
    await batch.commit();
    rememberPost(ref.id, token);

    submitButton.textContent = "Posted!";
    showStatus("Posted! Opening your item…", "success");
    window.setTimeout(() => {
      window.location.href = `item.html?id=${encodeURIComponent(ref.id)}&new=1#key=${token}`;
    }, 600);
  } catch (error) {
    console.error("Unable to post item:", error);
    submitButton.disabled = false;
    submitButton.textContent = "Post item";
    showStatus("Something went wrong while posting. Please try again.", "error");
  }
});