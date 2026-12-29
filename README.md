# Durga Bahadur Kshetri — Portfolio

A responsive personal portfolio built with plain HTML, CSS, and vanilla JavaScript — no frameworks, no build step.

## Design

One long home page (`index.html`) with the sections Home, About, Projects, Experience, Education, Skills, Blog and Contact. The look is plain black and white with large headings, square buttons and a blue accent (`#003b92`). Every section has the same background. Fonts: `Familjen Grotesk` for text and `Playfair Display` for the accent words. The Blog section reads approved posts from `data/blogs.json`.

## Running it locally

Because the public pages `fetch()` the JSON files in `data/`, opening `index.html` directly from disk (`file://`) will block those requests due to browser CORS rules. Run a tiny local server from the `portfolio/` folder instead, for example:

```bash
python3 -m http.server 5500
# then open http://localhost:5500
```

Any static host (GitHub Pages, Netlify, Vercel, etc.) works the same way once deployed.

## Folder structure

```
portfolio/
├── index.html            Home
├── about.html
├── skills.html
├── experience.html
├── education.html
├── projects.html
├── certificates.html
├── resume.html
├── blog.html
├── contact.html
├── admin/
│   ├── login.html
│   └── dashboard.html
├── css/
│   ├── style.css         Design system + all public pages
│   └── admin.css         Dashboard-only styles
├── js/
│   ├── main.js            nav, typing animation, reveal, skill bars, counters, toasts
│   ├── projects.js         projects.html rendering, search, filter, modal
│   ├── blog.js             blog.html rendering, search, filter, modal
│   ├── certificates.js     certificates.html rendering
│   └── admin.js            dashboard logic
├── data/
│   ├── projects.json
│   ├── blogs.json
│   └── certificates.json
├── images/                add your photos here (profile.jpg, profile-full.jpg, project/blog/cert images)
└── assets/                add Durga_Kshetri_Resume.pdf here
```

## Content approval system

Every blog post, project, and certificate has a `status` field: `"pending"`, `"approved"`, or `"rejected"`. The public pages (`blog.html`, `projects.html`, `certificates.html`) fetch the JSON files and filter to `status === "approved"` before rendering, so unapproved items never show up on the live site.

## Admin panel — how it works (and its one real limitation)

This is a static site with no backend or database, so there's nowhere for the browser to durably save changes on its own. The dashboard is built to be genuinely useful within that constraint:

- **Login** (`admin/login.html`): demo credentials are `admin` / `admin123`, checked in the browser. This is fine for a portfolio demo but is **not secure** — a real deployment needs server-side authentication.
- **Dashboard** (`admin/dashboard.html`): shows totals, and lets you add, edit, approve, reject, or delete blogs, projects, and certificates. Edits happen in memory for your current browser tab.
- **Export JSON**: since there's no server to write files, each content type has an "Export JSON" button that shows the updated array — copy it and paste it over the matching file in `data/` to actually publish your changes. This mirrors how many real static-site CMS tools work under the hood.

If you later want changes to save automatically, the natural next step is a small backend (e.g., a Node/Express API or a headless CMS) that the dashboard calls instead of exporting JSON by hand.

## Notes

- No images are bundled. Add real photos to `images/` and a resume PDF to `assets/Durga_Kshetri_Resume.pdf`; broken image references fall back to a placeholder so nothing looks broken in the meantime.
- The contact form is front-end only — wire `js/main.js`'s `initContactForm()` up to an email API or backend endpoint to actually receive messages.
