// Complète le projet Android généré par Capacitor (dossier android/, propre à chaque machine).
// Idempotent : relancé à chaque « npm.cmd run apk » sans rien dupliquer.
import fs from 'node:fs';
import path from 'node:path';

const manifestPath = path.resolve('android/app/src/main/AndroidManifest.xml');
if (!fs.existsSync(manifestPath)) {
  console.log('android-setup : pas de projet Android (lance d’abord « npx.cmd cap add android »).');
  process.exit(0);
}
let manifest = fs.readFileSync(manifestPath, 'utf8');
let added = 0;
// Android 11+ : déclarer le moteur de synthèse vocale pour pouvoir l'utiliser (annonces de Lancer).
if (!manifest.includes('android.intent.action.TTS_SERVICE')) {
  manifest = manifest.replace(/<application/, '<queries>\n        <intent>\n            <action android:name="android.intent.action.TTS_SERVICE" />\n        </intent>\n    </queries>\n    <application');
  added++;
}
// L'écran reste allumé pendant une séance.
if (!manifest.includes('android.permission.WAKE_LOCK')) {
  manifest = manifest.replace(/<application/, '<uses-permission android:name="android.permission.WAKE_LOCK" />\n    <application');
  added++;
}
fs.writeFileSync(manifestPath, manifest);
console.log(added ? `android-setup : ${added} réglage(s) ajouté(s).` : 'android-setup : déjà à jour.');
