THE FAIRY POST · Chimalobim's Enchanted Fairyland · website

WHAT'S IN THIS FOLDER
  index.html   page structure and metadata
  css/styles.css   page styling
  js/app.js   website behavior and settings
  js/qrcode.js   QR-code generator used by the passes
  Code.gs      private backend/config; keep a copy locally (not included in this repository)
  fonts/, share.png, favicon.ico, icon-180.png   keep these alongside index.html

GO LIVE (about 15 minutes; pictures in the Go Live Guide PDF)
  1. New Google Sheet > Extensions > Apps Script. Delete what's there, paste your private Code.gs.
     Code.gs is excluded from this repository because it contains private configuration.
     At the top, fill in ADDRESS (and MAP_URL if you have one). Save.
  2. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone.
     Approve, then copy the web app link.
  3. Open js/app.js. Find  API_URL: '',  and paste the link between the quotes. Save.
  4. Drag this whole folder onto Netlify Drop (app.netlify.com/drop) or Vercel.

THE THREE LINKS
  Guests:  your-link
  Ushers:  your-link/#gate
  Family:  your-link/#family
  Configure live access credentials in your private Code.gs.
  Preview mode uses PIN 0000 and family key PREVIEW.

TEST RUN
  RSVP yourself > open the pass > check it in on #gate > see it in #family.
  Then delete your test row in the Sheet.

Until step 3 is done the site runs in preview mode: replies stay on that one phone.
If you edit Code.gs later: Deploy > Manage deployments > Edit > New version (the link stays the same).
