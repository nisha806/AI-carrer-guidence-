# Deployment and GitHub Upload

This document explains how to publish the app to GitHub.

## 1. Initialize Git locally

From the project root (`public`):

```powershell
cd C:\Users\Rose\lpg-rag-app\public
git init
git add .
git commit -m "Initial commit: Student Career Pathfinder"
```

## 2. Add the GitHub remote

```powershell
git branch -M main
git remote add origin https://github.com/nisha806/AI-carrer-guidence-.git
```

## 3. Push to GitHub

```powershell
git push -u origin main
```

## 4. If authentication fails

Use a GitHub Personal Access Token (PAT) instead of password:

```powershell
git remote set-url origin https://<USERNAME>:<PERSONAL_ACCESS_TOKEN>@github.com/nisha806/AI-carrer-guidence-.git
git push -u origin main
```

## 5. Notes

- `.gitignore` is included to exclude `node_modules`, `.env`, and editor files.
- If you want to deploy the app to GitHub Pages, you can publish the `public` folder contents from a separate branch.
- The repo upload cannot be performed from this environment because `git` is not installed here.
