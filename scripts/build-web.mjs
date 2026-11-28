// Prépare le dossier www/ embarqué dans l'APK Android.
// - copie l'application (index.html, guide.html, config.js, licences) ;
// - embarque la bibliothèque Supabase (plus besoin d'internet pour démarrer) ;
// - impose l'environnement : dev sur la branche dev, prod sinon (forçable avec --env=dev ou --env=prod).
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const root = process.cwd();
const out = path.join(root, 'www');
const arg = process.argv.find((a) => a.startsWith('--env='));
let env = arg ? arg.slice(6) : null;
if (!env) {
  let branch = '';
  try { branch = execSync('git rev-parse --abbrev-ref HEAD', { encoding: 'utf8' }).trim(); } catch { /* pas de git */ }
  env = branch === 'main' ? 'prod' : 'dev';
}
if (env !== 'dev' && env !== 'prod') { console.error('Environnement inconnu : ' + env + ' (dev ou prod).'); process.exit(1); }

fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(path.join(out, 'vendor'), { recursive: true });
for (const f of ['guide.html', 'config.js']) fs.copyFileSync(path.join(root, f), path.join(out, f));
if (fs.existsSync(path.join(root, 'licences'))) fs.cpSync(path.join(root, 'licences'), path.join(out, 'licences'), { recursive: true });

const supa = path.join(root, 'node_modules/@supabase/supabase-js/dist/umd/supabase.js');
if (!fs.existsSync(supa)) { console.error('Supabase introuvable : lance d’abord « npm.cmd install ».'); process.exit(1); }
fs.copyFileSync(supa, path.join(out, 'vendor/supabase.js'));

let html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const cdn = /<script src="https:\/\/unpkg\.com\/@supabase\/supabase-js@2"><\/script>/;
if (!cdn.test(html)) { console.error('Balise Supabase introuvable dans index.html : script à mettre à jour.'); process.exit(1); }
html = html.replace(cdn, '<script src="vendor/supabase.js"></script>');
fs.writeFileSync(path.join(out, 'index.html'), html);
fs.appendFileSync(path.join(out, 'config.js'), `\nwindow.VC_CONFIG.env = "${env}"; // ajouté par scripts/build-web.mjs\n`);

const version = (html.match(/const APP_VERSION = "([^"]+)"/) || [])[1] || '?';
fs.writeFileSync(path.join(out, 'version.txt'), version + ' ' + env + '\n');
console.log(`www/ prêt : VolleyCoach Club ${version}, environnement ${env}.`);
