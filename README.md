# Lost & Found

**A friendly community board for getting lost things back to their people.** *(Because pockets are optional.)*

**Live: [lostandfound-five-beta.vercel.app](https://lostandfound-five-beta.vercel.app)**

<p align="center">
  <img src="docs/screenshots/home-desktop.png" alt="Lost & Found board on desktop" width="72%">
  <img src="docs/screenshots/home-mobile.png" alt="Lost & Found on a phone" width="24%">
</p>

Snap a photo, add a few details, and someone who found something similar can help you get it back. No accounts, no app to install: open the link, post, done.

## What it does

- **Post** a lost or found item with a photo, category, location, description and (optional) contact.
- **Browse** the board with search, category pills, Lost / Found cards and a "latest" feed.
- **Open an item** to see the details, copy the contact, share it, and see likely matches (a lost wallet shows found wallets nearby, and the other way round).
- **Mark as returned**: whoever posted an item gets a private link (also remembered on their phone) to mark it returned. Returned items leave the board and count towards "reunited so far". Nobody else can close your post.
- **Share** any item to WhatsApp or your phone's share sheet.
- **Quick on mobile data**: photos are shrunk on the phone before upload.
- **Stays tidy**: posts older than 90 days drop off the board, but their links keep working.
- **Admin view** lists every post, read-only.

## Using it

<p align="center"><img src="docs/screenshots/post-desktop.png" alt="Posting an item" width="80%"></p>

1. **Lost something?** Tap **+** (or **Report an item**), choose **Lost**, add a photo and details, post it. Keep the private link it gives you.
2. **Found something?** Post it as **Found**. The person who lost it may be looking for exactly that.
3. **Got it back?** Open your item and tap **I got it back** / **It's back with its owner**.

## How it's built

- **HTML, CSS and JavaScript** with ES modules, no framework.
- **Firebase Firestore** for items (Firebase v8 compat SDK).
- **Cloudinary** for photos (unsigned upload preset).
- **Space Grotesk + Manrope** from Google Fonts.
- Hosted on **Vercel**.

### Security

The Firebase config in the code is public by design; [`firestore.rules`](firestore.rules) is what protects the data:

- Anyone can read items and post new ones, but only in the expected shape (sizes checked, photos must be Cloudinary URLs).
- The only edit allowed is marking an item returned, and only with the secret stored under `items/{id}/private/owner` when it was posted. That secret can never be read back.
- Nobody can delete from the browser; that's done in the Firebase console.

Publish the rules in the Firebase console (Firestore Database → Rules → paste → Publish) or with `firebase deploy --only firestore:rules`.

### Matching

Similar items are the opposite type (lost ↔ found), scored by same category, same location and shared description words, best six first. Returned items are left out.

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
        │   ├── storage.js   # photo shrinking + Cloudinary upload
        │   ├── owner.js     # the poster's private "mark returned" key
        │   ├── ui.js        # escaping, dates, categories, icons
        │   ├── shell.js     # bottom nav + report dialog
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

Firebase and Cloudinary are loaded from their CDNs, so you need an internet connection.


## Credits

- **[Abhirami Ramadas](https://github.com/abhiramiramadas)**: idea, original build, data and security rules, returned / share / photo features.
- **[Prakhar Doneria](https://github.com/PrakharDoneria)**: the new responsive UI and design system ([#1](https://github.com/abhiramiramadas/LostandFound/pull/1)). Thank you!

## Contributing

CSS fixes, UI ideas, and snacks are welcome. Open an issue or a pull request. Just don't break the board. Or do. Who am I to stop you.

## What I learned

**You can let people edit their own post without accounts.** Without sign-up, how do you stop strangers marking someone else's item as returned? When you post, the app saves a random secret owner token in your browser and in a private place in the database (`items/{id}/private/owner`). The security rules only allow "mark returned" from someone holding the matching token. I also learned to review a contributor's pull request properly: it had a small bug (an undefined variable) I fixed before merging.

More on [View Source](https://abhiramiramadas.github.io/view-source/projects/lostandfound.html), where I explain the tech behind my projects in plain words.
