# VolleyCoach Club

Application de préparation et de suivi des séances pour les coachs du SCNP. Fichier unique `index.html` (React, Supabase, hors ligne).

- Production : branche `main` → https://anthonyrey76-blip.github.io/volleycoach-app/
- Test : branche `dev` → https://anthonyrey76-blip.github.io/volleycoach-app/dev/

## Application Android (Windows, PowerShell)

Prérequis, une seule fois : Git, Node.js et Android Studio (avec le SDK Android). Sur le téléphone : mode développeur et **Débogage USB** activés.

Récupérer le projet et créer le projet Android, une seule fois :

```powershell
cd $HOME\Documents
git clone https://github.com/anthonyrey76-blip/volleycoach-app.git
cd volleycoach-app
git checkout dev
npm.cmd install
npm.cmd run build
npx.cmd cap add android
```

À chaque mise à jour :

```powershell
git pull
npm.cmd install
npm.cmd run apk
```

L'APK sort à la racine du dépôt, par exemple `VolleyCoach-3.9.0-dev.apk`. Avec `npm.cmd run android` à la place, Android Studio s'ouvre : téléphone branché en USB, ▶ (Run) l'installe directement.

- Sur la branche `dev`, l'APK est la **version de test** (nouveau catalogue). Sur `main`, la version de production. Pour forcer : `node scripts/build-web.mjs --env=prod` puis `npx.cmd cap sync android`.
- La bibliothèque Supabase est embarquée dans l'APK : l'application démarre sans réseau.
- L'icône et l'écran de démarrage sont générés depuis `assets/` à chaque `npm.cmd run apk`. Les annonces vocales de Lancer passent par le moteur de synthèse vocale du téléphone.
- Le dossier `android/` est propre à chaque machine et n'est pas versionné.
- La première compilation télécharge Gradle : compte plusieurs minutes.
