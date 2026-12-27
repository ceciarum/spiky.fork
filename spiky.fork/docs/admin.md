# CECIA-RUM administration

Run commands from the Vue folder containing `package.json` and `firestore.rules`.
The parent Firebase configuration is for the existing Hosting workflow.

## Test on your computer

Use Node 22.13+ and the Firebase CLI with JDK 21 or newer. Run `npm ci` on a fresh checkout.
Open two terminals in this folder.

1. Run `npm run emulators`. The project is `demo-cecia` on the loopback interface. Data lasts until the emulators stop.
2. Run `npm run dev:emulators` and visit the printed URL with `/admin` appended. Check for **Prueba local**.
3. Choose **Continuar con Google** and create a fictional account in the Auth emulator. Copy the UID from the access screen.
4. In the [local Emulator UI](http://127.0.0.1:4000), open Firestore and add a document in `admins` with that UID as its ID. Set the boolean field `approved` to true.
5. Choose **Volver a verificar** and **Importar CSV iniciales**. This demo reads Firestore for public pages so you can check changes immediately. Use a second browser window for the public site.

Run `npm test` for parsing and grouping tests. With the other emulators stopped, run `npm run test:rules` for access and validation tests. The tests use the separate project `demo-cecia-tests`.

## Activate the live project

1. In [Firebase Authentication](https://console.firebase.google.com/project/cecia-94337/authentication/providers), enable Google sign-in. Verify the exact site host under authorized domains. Add localhost only if using the real project from local Vite. Ask each editor to enable two-step verification on their Google account.
2. In [Firestore](https://console.firebase.google.com/project/cecia-94337/firestore), create the default database in Native mode with production access restrictions. Confirm the [permanent location](https://firebase.google.com/docs/firestore/locations) with the chapter before creating it.
3. Review any existing rules before running `firebase deploy --only firestore:rules --project cecia-94337` from this folder. This replaces the default database rules. The GitHub Hosting workflow does not deploy rules.
4. Run `npm run dev` with the web app API key in `.env.local` as `VITE_FIREBASE_API_KEY`. Firebase Hosting can also load the web config from [its reserved URL](https://firebase.google.com/docs/hosting/reserved-urls). Keep service account credentials out of the browser and all Vite variables.
5. Sign in at `/admin`. Confirm the officer's Google account and UID in Authentication. In the Firestore console, create `admins/{uid}` with boolean `approved` set to true. Choose **Volver a verificar**. Set the field to false or delete the document to revoke access. The dashboard cannot grant access.
6. Review the two public CSV files. **Importar CSV iniciales** imports both into empty collections in one transaction, preserving order, vacancies and photo paths. The import also creates `settings/csvImport` to prevent reruns. Imported records are public in Firestore immediately.
7. Check both sections. To test public reads locally set `VITE_CONTENT_SOURCE=firestore` in `.env.local` and restart Vite. Verify Home, About and News. To switch the hosted site, add that line to the Vue folder's tracked `.env.production` and include it in the normal deployment. Until then, production builds still read CSV. Keep any other environment settings intact.
8. After verifying the switch, retire the CSV copies in `public/data` if they should no longer be publicly downloadable. A CSV rollback will show the original snapshot only. Future Firestore edits do not sync back to those files.

## Editing

- **Guardar borrador** saves a private copy shared with approved editors. **Ver original** compares it with the published card. The position or announcement title, category, date and order must be valid before saving the corresponding record.
- **Publicar** replaces the public copy and removes its draft atomically. Once Firestore is active, visitors see changes on the next page load. A conflict warning means another editor saved first. Copy your changes before reloading.
- **Retirar publicación** removes the public copy and keeps one private draft. An existing draft takes priority. **Eliminar borrador** permanently deletes that draft. There is no version history.
- Set distinct order numbers to control placement. Home shows the first five named members and up to three announcements, pinned items first. About groups roles starting with “Representante” separately. Empty names show as “Por confirmar” on About.
- Keep existing relative photo paths or HTTPS URLs. New local image files still need a normal Hosting deployment. The dashboard does not upload files.
- Use a direct HTTPS Instagram post or reel URL. Location can include the time, for example `S-113 · 5:30 p. m.`.
