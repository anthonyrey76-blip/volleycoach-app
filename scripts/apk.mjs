// Compile l'APK de débogage et le copie à la racine sous un nom parlant.
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';

const androidDir = path.resolve('android');
if (!fs.existsSync(androidDir)) { console.error('Pas de projet Android : lance une fois « npx.cmd cap add android ».'); process.exit(1); }
const gradle = process.platform === 'win32' ? 'gradlew.bat' : './gradlew';
execSync(`${gradle} assembleDebug`, { cwd: androidDir, stdio: 'inherit' });
const apk = path.join(androidDir, 'app/build/outputs/apk/debug/app-debug.apk');
const [version, env] = fs.readFileSync(path.resolve('www/version.txt'), 'utf8').trim().split(' ');
const dest = path.resolve(`VolleyCoach-${version}-${env}.apk`);
fs.copyFileSync(apk, dest);
console.log('APK prêt : ' + dest);
