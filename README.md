# Hari Raparla — personal website

Next.js 15 + Tailwind CSS, Newsreader + Libre Franklin + Courier Prime (self-hosted via @fontsource). Deploys free on Vercel.

## Edit content
Everything on the page lives in `src/data.js`. Replace the `TODO` links
(email, GitHub, LinkedIn, project links) and put your resume at `public/resume.pdf`.

## Run locally
    npm install
    npm run dev        # http://localhost:3000

## Deploy (free)
1. Create a GitHub repo and push this folder:
       git init && git add . && git commit -m "Initial site"
       git branch -M main
       git remote add origin https://github.com/<you>/<repo>.git
       git push -u origin main
2. Go to vercel.com → sign in with GitHub → Add New Project → import the repo → Deploy.
   Your site is live at <repo>.vercel.app. Every push to main redeploys.
3. (Optional) Custom domain: Vercel → Project → Settings → Domains → add yours,
   then set the DNS records Vercel shows you at your registrar.
