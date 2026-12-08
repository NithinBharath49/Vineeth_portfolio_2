# Vineeth portfolio — local preview

1. Extract the ZIP. Open the vineeth-portfolio folder in VS Code.
2. Install Live Server (Ritwick Dey). Right-click index.html and choose Open with Live Server.
3. Internet access is required for YouTube and animation CDN scripts.
4. Alt+Z toggles Word Wrap. Shift+Alt+F formats the current file.

## Firebase setup (required for real admin access)

- Create a Firebase project and register a web app. Copy its public web configuration into firebase-config.js.
- Enable Email/Password Authentication. Create Vineeth's user in the Firebase console; never put passwords in source code.
- Copy his user UID into adminUid in firebase-config.js AND replace REPLACE_WITH_VINEETH_UID in firestore.rules.
- Create a Firestore database and publish the supplied rules in the Firebase console. Do not use unrestricted test rules.
- Add your preview/hosting domains to Authentication authorized domains as needed.
- Open admin.html through Live Server and sign in. Import the initial six projects once into the empty database. Until imported, a configured database will show no projects.
- Replace temporary project titles and categories with verified original values. Test publishing, hiding, editing, deleting and unauthorized access before launch.
- Deploy the folder to static hosting when approved. No admin link is included in public navigation. The HTML itself is public; Firestore rules protect writes and unpublished data.

## Current limitations

The original site exposed its general copy but not the individual video metadata. Project titles/categories are temporary. All 24 original screenshots are included; screenshot 02 mentions Ganesh and is excluded from display pending attribution confirmation. Remove the filter in script.js only after confirming it. Studio scenery is a CSS illustration, and the scroll zoom and glass effects are approximations, not an exact reproduction of the reference video. Firebase credentials are not supplied; live backend and browser playback need testing. No domain is required for local preview.
