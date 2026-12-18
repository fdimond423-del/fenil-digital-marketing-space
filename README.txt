Fenil Digital Marketing
=======================

Website dekhne ke liye ZIP extract karein. Phir dist folder mein index.html
ko Chrome ya Edge mein open karein. Start Virtual Tour par click karein
ya scroll karein. WhatsApp aur email links ke liye internet chahiye.

Hosting
-------
Upload the contents of dist to the website root. Keep all folders intact.
The 27 pages, fonts, images and videos are included. No build is required.
The enquiry form opens a WhatsApp draft for the visitor to review and send.

Editing
-------
Edit the service descriptions in src/services.mjs and the page templates,
contact information and site URL in src/build.mjs. The logo and other
vector illustrations are in src/art.mjs. The styles and interactions are
in dist/styles.css and dist/app.js.

Before publishing on another domain, update the URL in src/build.mjs
and regenerate the pages. Keep the dist folder, including its assets.
Run these commands from the extracted folder using Node.js 20 or later.

  node src/build.mjs
  node src/portable.mjs
  node src/validate.mjs

The portable step uses relative links so the pages also open from disk.
