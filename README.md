# Lost & Found

**A friendly community board for reconnecting with lost and found items.** *(Because pockets are optional.)*

Lost & Found is a small civic board for lost and found items. Snap a photo, add a few details, and someone who found something similar can help you get it back.

## What it does

- Post a lost or found item with a photo, category, location, description, and optional contact.
- Browse the board with search, category pills, Lost/Found action cards, and a "Show the latest" feed.
- Open an item to see its full details, copy a contact, and view similar items.
- Admin view lists every post read-only.

## Tech stack

- **HTML / CSS / JavaScript** — no frontend framework
- **Firebase Firestore** — items database (Firebase v8 compat SDK)
- **Cloudinary** — photo uploads (unsigned upload preset)
- **Space Grotesk + Manrope** — custom fonts from Google Fonts
- **ES modules** — focused modules for data, UI, shell, demo data, and each page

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
        │   ├── demo.js      # demo data, demo mode detection, demo submissions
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

Current rules allow anyone to read items and create new ones in the expected shape, but not edit or delete posts from the browser.

## Demo mode

The app runs in demo preview mode on localhost, so it works immediately without Firestore data. It uses local sample illustrations and stores demo submissions in `localStorage`.

- Use `?demo=1` to force demo mode.
- Use `?live=1` to force the live Firestore board locally.
- Add `?live=1` when you want to test real posts; demo posts never touch Firestore.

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