# Parvesh Kumar A — Portfolio

Personal portfolio built with React, TypeScript, Tailwind CSS, Framer Motion and Lucide icons.

## Run it locally

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev        # opens at http://localhost:5173
```

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds the production site into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Lints the code with oxlint |

## Update the content

All text lives in **`src/data/portfolio.ts`**: profile, stats, about, skills, experience, projects, education and certifications. Edit that file; you don't need to touch the components.

- **Resume:** replace `public/Parvesh_Kumar_A_Resume.pdf` with a new PDF of the same name.
- **Project links:** add `repoUrl` or `liveUrl` to a project only if a public link exists. Cards without links show "Private codebase".
- **Certificate links:** add `credentialUrl` to a certification to show a "View credential" link.
- **Career goal:** `about.careerGoal` was written for you, not taken from the resume. Change it to your own words.

## Make the contact form send email

Without setup, the form validates the message and opens the visitor's email app with it filled in.

To receive messages directly:

1. Create a free form at [Formspree](https://formspree.io) and copy its endpoint URL.
2. Create a file named `.env` in the project folder (copy `.env.example`) containing:
   ```
   VITE_CONTACT_ENDPOINT=https://formspree.io/f/your-id
   ```
3. Rebuild. If you deploy on Vercel or Netlify, add the same variable in the project settings.

## Deploy

The site is static, so any static host works.

- **Vercel:** import the GitHub repo. Framework preset: Vite. Build command `npm run build`, output folder `dist`.
- **Netlify:** same build command and `dist` folder.
- **Azure Static Web Apps:** app location `/`, output location `dist`.

After deploying, add your site address to `index.html` as `og:url`, so links shared on LinkedIn show a proper preview.

## Project structure

```
src/
  data/portfolio.ts        all site content
  types/portfolio.ts       TypeScript types for that content
  components/
    layout/                Navbar, Footer, BackToTop
    sections/              Hero, About, Skills, Experience, Projects, Education, Contact
    ui/                    Section, Reveal, Tag, Button, SocialLinks
  hooks/                   useTheme (dark/light), useActiveSection (nav highlight)
  lib/                     helpers: class names, contact form validation, lazy animation loading
  index.css                theme colours for dark and light mode
public/                    favicon and resume PDF
```

## Features

- Dark theme by default, with a light mode toggle that's remembered between visits
- Responsive layout for phones, tablets and desktops, with a mobile menu
- Active section highlighting in the navbar, and smooth scrolling
- Scroll-triggered animations that respect the visitor's "reduce motion" setting
- Contact form with validation, error messages and spam protection
- SEO metadata and structured data, a skip link, keyboard focus styles and labelled controls
- Self-hosted fonts and animation code loaded on demand for fast first paint
