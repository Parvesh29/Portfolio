# Parvesh Kumar A — Portfolio

Personal portfolio built with React, TypeScript, Tailwind CSS, Framer Motion and Lucide icons. A floating portfolio assistant uses a small FastAPI service that retrieves answers from the portfolio resume PDF.

## Run it locally

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
npm install
npm run dev        # opens at http://localhost:5173
```

### Run the AI assistant locally

The assistant needs a backend API key. From the project root, copy `.env.example` to `.env` and add your key to `OPENAI_API_KEY`. The key stays on the backend and must not use a `VITE_` prefix. Then, in a second terminal:

```bash
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

Run `npm run dev` in another terminal. Vite proxies `/api` to FastAPI. Without a configured backend and API key, the portfolio remains usable and the chat shows a short availability message. The backend uses the OpenAI-compatible Chat Completions API; change `OPENAI_MODEL` or `OPENAI_BASE_URL` in `.env` if needed.

Other commands:

| Command | What it does |
| --- | --- |
| `npm run build` | Type-checks and builds the production site into `dist/` |
| `npm run preview` | Serves the production build locally |
| `npm run lint` | Lints the code with oxlint |

## Update the content

All text lives in **`src/data/portfolio.ts`**: profile, stats, about, skills, experience, projects, education and certifications. Edit that file; you don't need to touch the components.

The portfolio assistant also uses **`backend/assistant_profile.md`** for candidate facts and recruiter-facing details. Keep it in sync when your role, skills, projects, or preferences change. Salary expectations, relocation, work arrangement, availability and work authorization should only be added after you have decided what the assistant may say about them.

- **Resume:** replace `public/Parvesh_Kumar_A_Resume.pdf` with a new PDF of the same name.
- **Project links:** add `repoUrl` or `liveUrl` to a project only if a public link exists. Cards without links show "Private codebase".
- **Certificate links:** add `credentialUrl` to a certification to show a "View credential" link.
- **Career goal:** `about.careerGoal` was written for you, not taken from the resume. Change it to your own words.

## Configure contact form email

The contact form posts to the FastAPI backend, which sends the message through SMTP. Configure these backend-only variables in `.env` for local development and in your hosting provider's backend environment settings for deployment:

```env
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USERNAME=your-sending-address@gmail.com
SMTP_PASSWORD=your-provider-app-password
SMTP_FROM_EMAIL=your-sending-address@gmail.com
SMTP_TO_EMAIL=parveshkumara001@gmail.com
SMTP_USE_STARTTLS=true
SMTP_USE_SSL=false
```

Use the SMTP host and port for your email provider. For Gmail, use an app password rather than your normal account password. Keep SMTP credentials out of `VITE_` variables and browser code. Restart FastAPI after changing local `.env` values. The contact form uses the same backend URL as the assistant: for a separately deployed backend, set `VITE_CHAT_API_URL` to its `/api/chat` URL and configure `CHAT_ALLOWED_ORIGINS` with the deployed frontend origin.

## Deploy

The portfolio frontend is static and the chat API is FastAPI. For Vercel, create two projects from this repository:

1. Keep the portfolio project rooted at the repository root with the Vite framework.
2. Create a second project from the same repository, set its Root Directory to `backend`, and use the FastAPI framework. Its `main.py` exports `app` and its requirements are in `requirements.txt`.
3. In the backend project, set `OPENAI_API_KEY`, `OPENAI_BASE_URL`, `OPENAI_MODEL`, and `RESUME_PDF_PATH=assets/Parvesh_Kumar_A_Resume.pdf`. Set `CHAT_ALLOWED_ORIGINS` to `https://parveshportfolio.vercel.app` (plus any other exact frontend origins you use).
4. In the portfolio project, set `VITE_CHAT_API_URL` to `https://<your-backend-project>.vercel.app/api/chat`.
5. Redeploy both projects after saving their environment variables.

Confirm the backend is live by opening `https://<your-backend-project>.vercel.app/api/health`; it should return `{"status":"ok"}`. The backend project includes the resume under `backend/assets/` so PDF retrieval works when its root is deployed independently. The in-memory rate limiter is per process and resets when the API restarts; use the hosting platform's edge rate limiting for multi-instance deployments.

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
backend/main.py            FastAPI chat endpoint and resume PDF retrieval
backend/ai_service.py      AI provider integration, assistant voice and identity reply
public/                    favicon and resume PDF
```

The chat sends only the current message and a small recent history to the API. Conversations are not persisted. The backend extracts text from `public/Parvesh_Kumar_A_Resume.pdf` on each request and retrieves the most relevant resume page. Replace that PDF to update the assistant's source, or set `RESUME_PDF_PATH` in `.env` to another PDF path. Customize the assistant's voice with `ASSISTANT_TONE` and its direct introduction with `ASSISTANT_IDENTITY_RESPONSE`. The response prompt and provider integration live in `backend/ai_service.py`.

## Features

- Dark theme by default, with a light mode toggle that's remembered between visits
- Responsive layout for phones, tablets and desktops, with a mobile menu
- Active section highlighting in the navbar, and smooth scrolling
- Scroll-triggered animations that respect the visitor's "reduce motion" setting
- Portfolio assistant retrieves relevant prior chat turns and warns when a long conversation is nearing its context budget
- Contact form with validation, error messages and spam protection
- SEO metadata and structured data, a skip link, keyboard focus styles and labelled controls
- Self-hosted fonts and animation code loaded on demand for fast first paint
