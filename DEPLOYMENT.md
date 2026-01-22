# Deployment Guide: Western Mass Wild Ice

## 🚀 Converting to Production

This project is built with React (Vite) and is ready for static deployment to providers like Netlify.

### ⚠️ IMPORTANT: Backend Limitation
The local version of this app uses a file-based Express server to save comments to `server/comments.json`.
**When deployed to Netlify (or any static host), the backend will NOT work.**

- **The Map & Weather predictions WILL work perfectly.**
- **The Comments section will FAIL** (or show empty) because Netlify does not host Node.js servers with persistent filesystem storage in this configuration.

**To fix comments in production**, you would need to:
1. Host the backend on a service like Render or Heroku.
2. Use a database (MongoDB/Postgres) instead of a JSON file.
3. Or use a Backend-as-a-Service like Firebase or Supabase.

---

## 📦 Deploying to Netlify

1. **Push to GitHub**
   - Initialize a repo and push this code.
   
2. **Import to Netlify**
   - Log in to [Netlify](https://netlify.com).
   - Click "Add new site" -> "Import an existing project".
   - Select your GitHub repository.

3. **Configure Build**
   - **Build Command:** `npm run build`
   - **Publish Directory:** `dist`
   - (The `netlify.toml` file included in this repo handles routing automatically).

4. **Deploy**
   - Click "Deploy site". 
   - Once live, you can share the link!

---

## 🛠 Running Locally

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the backend (Port 3001) and frontend (Port 5173):
   ```bash
   npm run dev
   ```
