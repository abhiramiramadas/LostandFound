# Lost & Found

**A friendly community board for reconnecting with lost and found items.** *(Because pockets are optional.)*

Lost & Found is a small civic board for lost and found items. Snap a photo, add a few details, and someone who found something similar can help you get it back.

## What it does

- Post a lost or found item with a photo, category, location, description, and optional contact.
- Browse the board with search, category pills, Lost/Found action cards, and a "Show the latest" feed.
- Open an item to see its full details, copy a contact, and view similar items.
- **Mark as returned**: whoever posted an item gets a private link (also saved on their phone) to mark it returned. Returned items leave the board and count towards "reunited so far".
- **Share** an item (WhatsApp / the phone's share sheet).
- Photos are shrunk on the phone before upload, so posting is quick on mobile data.
- Posts older than 90 days drop off the board but their links keep working.
- Admin view lists every post read-only.

## Tech stack

- **HTML / CSS / JavaScript** — no frontend framework
- **Firebase Firestore** — items database (Firebase v8 compat SDK)
- **Cloudinary** — photo uploads (unsigned upload preset)
- **Space Grotesk + Manrope** — custom fonts from Google Fonts
- **ES modules** — focused modules for data, UI, shell, and each page

## Folder structure

```text
/
├── index.html              # board: header/search/categories/action cards/latest feed/onboarding
├── post.html               # upload form
├── item.html               # item details + similar items
├── admin.html              # read-only admin list
├── firestore.rules
├── firebase.json
└── assets/
    ├── css/
    │   ├── tokens.css       # light palette, radii, fonts, spacing tokens
    │   ├── base.css         # reset, typography, buttons, utilities
    │   ├── layout.css       # header, search, categories, cards, feed, onboarding, footer, mobile nav
    │   ├── components.css   # cards, badges, forms, dropzone, detail, admin, dialogs
    │   └── pages.css        # page-specific layouts + responsive rules
    ├── images/
    │   ├── handshake-logo.png   # brand mark
    │   ├── favicon.svg          # brand favicon
    │   ├── onboarding.svg       # hands passing a gift box illustration
    │   ├── keys.svg             # placeholder illustrations
    │   ├── wallet.svg
    │   ├── earbuds.svg
    │   ├── earbuds-case.svg
    │   ├── phone.svg
    │   ├── id-card.svg
    │   ├── bag.svg
    │   ├── book.svg
    │   └── animal.svg
    └── js/
        ├── core/
        │   ├── firebase.js  # Firebase init + db export
        │   ├── items.js     # Firestore queries and matching
        │   ├── storage.js   # Cloudinary upload
        │   ├── ui.js        # escaping, dates, categories, icons
        │   ├── shell.js     # bottom nav, notification/profile/report dialogs
        │   └── templates.js # card/spotlight/empty/loading markup
        └── pages/
            ├── main.js      # index board logic
            ├── post.js      # upload form logic
            ├── item.js      # details + similar items
            └── admin.js     # admin list
```

## Run it locally

ES modules need an HTTP server, so don't open the HTML files with `file://`.

```bash
cd LostandFound
python -m http.server 8000
```

Then open <http://localhost:8000>.

Firebase and Cloudinary are loaded from their CDNs, so you need an internet connection. The Firebase config is public by design; [`firestore.rules`](firestore.rules) is what protects the data. Publish it in the Firebase console (Firestore Database → Rules → paste → Publish) or with `firebase deploy --only firestore:rules`.

Current rules allow anyone to read items and create new ones in the expected shape. The only edit allowed is marking an item returned, and only with the secret saved (unreadable) under `items/{id}/private/owner` when it was posted. Nobody can delete from the browser.

## Using it

1. Lost something? Go to **Report an item** (or the mobile **+** button), choose **Lost**, add a photo and details, and post it.
2. Found something? Post it as **Found** — the person who lost it may be looking for exactly that.
3. Browse the board, search, and filter by category. Open a match to see details, copy the contact, and see similar items.

## Project notes

- Images are uploaded directly to Cloudinary, then the returned URL is stored in Firestore.
- The form accepts PNG, JPG, or WEBP up to 8 MB.
- Similar items are matched by opposite type, category, location, and shared description words, scored and limited to the best six.
- Admin is read-only from the browser; edits and deletions happen in the Firebase console.

## Author

**Abhirami Ramadas** — B.Tech Information Technology, LBS Institute of Technology for Women.

## Contributing

CSS fixes, UI ideas, and snacks are welcome. Just don't break the board. Or do. Who am I to stop you.