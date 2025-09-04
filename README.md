# JSONPlaceholder Mini Dashboard

A simple multi-page frontend project that showcases **HTML, CSS, Animate.css, JavaScript, jQuery, DataTables, Toastr**, and the **JSONPlaceholder** API.  
The app includes:

- **Dashboard** with statistics (Users / Posts / Comments).
- **Users** page with a **DataTables** table that supports **View / Edit / Delete** and a **⭐ Favorites** toggle saved to **LocalStorage**.
- **Posts** page with **live search**, ability to **Add / Edit / Delete** posts **locally**, and **show comments** for each post.
- **Toastr** notifications for every operation.
- **Loader** overlay and **Light/Dark Mode** persisted in LocalStorage.
-  lightweight UI with modern styling.

> **Note:** All create/update/delete operations are local-only (client-side). JSONPlaceholder is a read-only fake API.

---

## 🚀 Quick Start

1. Download or clone the project.
2. Simply open `index.html` in your browser (no server required).  
   If you prefer a local server, use any static server (e.g., VS Code Live Server).

## 📁 Structure

```
jsonplaceholder-dashboard/
├── index.html        # Dashboard
├── users.html        # Users with DataTables
├── posts.html        # Posts with live search + local CRUD + comments
├── assets/
│   ├── css/
│   │   └── styles.css
│   └── js/
│       ├── app.js    # Common: theme, loader, toastr setup, API urls
│       ├── users.js  # Users page logic
│       └── posts.js  # Posts page logic
└── README.md
```

## 🔗 CDNs / Libraries Used

- **jQuery**: `https://code.jquery.com/jquery-3.7.1.min.js`
- **DataTables**: `https://cdn.datatables.net/2.0.8/js/dataTables.min.js` and `https://cdn.datatables.net/2.0.8/css/dataTables.dataTables.min.css`
- **Toastr**: `https://cdnjs.cloudflare.com/ajax/libs/toastr.js/latest/toastr.min.js` and CSS
- **Animate.css**: `https://cdnjs.cloudflare.com/ajax/libs/animate.css/4.1.1/animate.min.css`

All pages are pure HTML/JS and load APIs from:

- Users → `https://jsonplaceholder.typicode.com/users`
- Posts → `https://jsonplaceholder.typicode.com/posts`
- Comments → `https://jsonplaceholder.typicode.com/comments?postId={id}`

## 🌗 Light/Dark Mode

- Toggle from the header button on any page.
- Preference persists via `localStorage['jp_theme']`.
- Theming is implemented with CSS variables and a `.dark` class.

## ⭐ Favorites

- On **Users** page, click the star (☆/★).  
- Stored under `localStorage['fav_users']` as a map `{ [userId]: true }`.

## 🔧 Local CRUD (Posts)

- **Add**: Click **"Add Post +"**, fill in the modal, and save.
- **Edit**: Click **"Edit"** on a post, modify, and save.
- **Delete**: Click **"Delete** to mark deleted locally.
- Local changes are tracked in memory only (no persistence on refresh).

## 📝 Notes

- Comments for locally-created posts show placeholder comments from `postId = 1` (since the remote API has no comments for new local items).
- The project is fully client-side; no build step or backend required.

---

## 🤝 Attribution

- Data by [JSONPlaceholder](https://jsonplaceholder.typicode.com/).
- Icons are simple emojis; no icon library used.
- Styling is custom CSS with Animate.css helpers.

Enjoy! 🎉
