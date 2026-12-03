# Deployment guide (Azure App Service + GitHub Actions)

Do these steps yourself. Only list Azure/CI/CD on your resume after your pipeline has actually deployed the app.

## 1. Push the project to GitHub
```bash
git init
git add .
git commit -m "Initial commit: RPA Bot Monitor"
git branch -M main
git remote add origin https://github.com/<your-username>/rpa-bot-monitor.git
git push -u origin main
```
The **test** and **docker** jobs run automatically (open the repo's *Actions* tab).

## 2. Create the Azure Web App (free tier)
1. Create a free Azure account (azure.microsoft.com/free) and sign in to the Azure Portal.
2. **Create a resource > Web App**.
3. Settings: Publish = **Code**, Runtime stack = **Node 20 LTS**, OS = **Linux**, Pricing plan = **Free F1**.
4. Create it and note the app name (it becomes `https://<app-name>.azurewebsites.net`).
5. In the Web App go to **Settings > Configuration > General settings** and set the **Startup command** to `npm start`.

## 3. Connect GitHub Actions
1. In the Web App overview click **Download publish profile**.
2. In GitHub: **Settings > Secrets and variables > Actions > New repository secret**
   - `AZURE_WEBAPP_PUBLISH_PROFILE` = the full contents of the downloaded file
   - `AZURE_WEBAPP_NAME` = your app name
3. Push any commit to `main`. The pipeline runs test, then docker, then deploy-azure.
4. Open `https://<app-name>.azurewebsites.net/api/health` to confirm it works.

## AWS alternative
If you prefer AWS, create a free-tier **Elastic Beanstalk** (Node.js platform) application and replace the `deploy-azure` job with the `einaregilsson/beanstalk-deploy` action, using `AWS_ACCESS_KEY_ID` / `AWS_SECRET_ACCESS_KEY` repository secrets.

## Notes
- The app stores data in a JSON file. On App Service this resets when the app is redeployed. This is fine for a demo. The `Store` class in `src/store.js` is the one place to change when you move to MySQL, PostgreSQL or MongoDB.
- Never commit publish profiles, keys or `.env` files.
