# Vercel Deployment Guide for OrbitSaaS

This guide walks you through the simplest method to deploy your OrbitSaaS platform (React Frontend + Express Backend) to Vercel as a **single, unified project**. This prevents any CORS issues because both the frontend and backend will exist on the same domain.

## Prerequisites

1.  **Vercel Account:** Create a free account at [Vercel](https://vercel.com/signup).
2.  **GitHub Account:** You already have your repository on GitHub (`sayanidt/OrbitSaas`).
3.  **MongoDB Atlas:** You cannot use `localhost` (127.0.0.1) on Vercel. You must set up a free cluster on [MongoDB Atlas](https://www.mongodb.com/atlas/database) and get your connection string.
    *   *Make sure you allow access from "anywhere" (0.0.0.0/0) in your Atlas Network Access settings since Vercel IPs are dynamic.*
4.  **Cloudinary Account (Optional):** Since Vercel uses ephemeral serverless functions, local file uploads won't be saved permanently. The system is already built to use Cloudinary, so gather your Cloudinary API keys if you need robust file uploading.

---

## Deployment Steps

Because a custom `vercel.json` has been provided at the root of your project, Vercel will automatically know how to build your frontend (Vite) and your backend (Node.js/Express) simultaneously.

### Step 1: Push Changes to GitHub
Commit the new `vercel.json` file we just created to your GitHub repository:
```bash
git add vercel.json
git commit -m "Add Vercel deployment configuration"
git push origin main
```

### Step 2: Import Project to Vercel
1. Go to your [Vercel Dashboard](https://vercel.com/dashboard).
2. Click **"Add New..."** button and select **"Project"**.
3. Locate the `OrbitSaas` repository under your GitHub account and click **Import**.
4. In the **Configure Project** section:
    *   **Project Name:** leave as `orbitsaas` (or your choice).
    *   **Framework Preset:** leave as **Other** (important: do NOT select Vite or Node manually, the `vercel.json` handles this).
    *   **Root Directory:** leave as `./` (default).

### Step 3: Configure Environment Variables
Expand the **Environment Variables** section. You must add the following variables mapping your `server/.env` secrets (do **not** copy `localhost` values):

*   `NODE_ENV` = `production`
*   `PORT` = `5000`
*   `MONGODB_URI` = `mongodb+srv://<username>:<password>@cluster...` (Your Atlas URI)
*   `JWT_SECRET` = `super_secret_jwt_key_2026_orbitsaas_...`
*   `JWT_EXPIRE` = `30d`
*   `GEMINI_API_KEY` = `(Your Gemini Key)`
*   *(Optional)* `CLOUDINARY_CLOUD_NAME` = `(Cloudinary Name)`
*   *(Optional)* `CLOUDINARY_API_KEY` = `(Cloudinary Key)`
*   *(Optional)* `CLOUDINARY_API_SECRET` = `(Cloudinary Secret)`

### Step 4: Deploy!
Click the **Deploy** button.
Vercel will now:
1. Build your Vite React application (placed under `/`).
2. Build your Express Node server as Serverless Functions (placed under `/api/`).

Once deployment finishes, click **Continue to Dashboard** and visit your generated domain!

## Troubleshooting

If you see an error about `package.json` missing inside Vercel logs:
* It means setting the "Root Directory" was accidentally changed during import. Ensure the root directory remains `./`.

If your uploaded files aren't saving / are giving 404 errors:
* Vercel deletes `/tmp` storage automatically. You MUST provide the `CLOUDINARY_*` environment variables in your Vercel project settings to enable permanent remote file hosting correctly.
