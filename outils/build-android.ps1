# Génère l'APK Android de VolleyCoach Club à partir d'une branche GitHub.
#
# Usage (PowerShell, depuis n'importe où) :
#   .\build-android.ps1 -AndroidDir "C:\chemin\vers\volleycoach-android"
#   .\build-android.ps1 -AndroidDir "..." -Branch main -Env prod      # version production
#   .\build-android.ps1 -AndroidDir "..." -Install                     # installe aussi sur le téléphone branché (adb)
#
# Prérequis : Git, Node.js (npx), Android Studio (SDK + JDK). Le projet Capacitor doit déjà exister.

param(
    [Parameter(Mandatory = $true)][string]$AndroidDir,
    [string]$Branch = "dev",
    [ValidateSet("dev", "prod")][string]$Env = "dev",
    [string]$Repo = "https://github.com/anthonyrey76-blip/volleycoach-app.git",
    [switch]$Install
)
$ErrorActionPreference = "Stop"
function Step($m) { Write-Host "`n== $m" -ForegroundColor Cyan }

foreach ($cmd in @("git", "npx")) {
    if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "$cmd est introuvable. Installez-le puis relancez." }
}
$AndroidDir = (Resolve-Path $AndroidDir).Path
if (-not (Test-Path (Join-Path $AndroidDir "android"))) { throw "Pas de dossier 'android' dans $AndroidDir : ce n'est pas le projet Capacitor." }

# 1. Récupérer le code de la branche
Step "Récupération de la branche $Branch"
$src = Join-Path $env:TEMP "volleycoach-app-src"
if (Test-Path (Join-Path $src ".git")) {
    git -C $src fetch --depth 1 origin $Branch
    git -C $src checkout -B $Branch FETCH_HEAD
} else {
    if (Test-Path $src) { Remove-Item $src -Recurse -Force }
    git clone --depth 1 --branch $Branch $Repo $src
}
$version = (Select-String -Path (Join-Path $src "index.html") -Pattern 'const APP_VERSION = "([^"]+)"').Matches[0].Groups[1].Value
Write-Host "Version : $version"

# 2. Trouver le dossier web du projet Capacitor (webDir)
$webDir = "www"
$cfgJson = Join-Path $AndroidDir "capacitor.config.json"
$cfgTs = Join-Path $AndroidDir "capacitor.config.ts"
if (Test-Path $cfgJson) { $webDir = (Get-Content $cfgJson -Raw | ConvertFrom-Json).webDir }
elseif (Test-Path $cfgTs) { $m = Select-String -Path $cfgTs -Pattern "webDir:\s*['""]([^'""]+)"; if ($m) { $webDir = $m.Matches[0].Groups[1].Value } }
$web = Join-Path $AndroidDir $webDir
New-Item -ItemType Directory -Force -Path $web | Out-Null
Write-Host "Dossier web : $web"

# 3. Copier l'application
Step "Copie des fichiers de l'application"
Copy-Item (Join-Path $src "index.html") $web -Force
Copy-Item (Join-Path $src "guide.html") $web -Force
Copy-Item (Join-Path $src "config.js") $web -Force
if (Test-Path (Join-Path $src "licences")) { Copy-Item (Join-Path $src "licences") $web -Recurse -Force }
# L'app Android n'a pas de chemin /dev/ : on impose l'environnement dans config.js.
Add-Content -Path (Join-Path $web "config.js") -Value "`nwindow.VC_CONFIG.env = `"$Env`"; // added by build-android.ps1"
Write-Host "Environnement imposé : $Env"

# 4. Synchroniser Capacitor et compiler
Step "Synchronisation Capacitor"
Push-Location $AndroidDir
try {
    npx cap sync android
    Step "Compilation de l'APK (debug)"
    Push-Location (Join-Path $AndroidDir "android")
    try { .\gradlew.bat assembleDebug } finally { Pop-Location }
} finally { Pop-Location }

$apk = Join-Path $AndroidDir "android\app\build\outputs\apk\debug\app-debug.apk"
if (-not (Test-Path $apk)) { throw "APK introuvable : la compilation a échoué (voir les messages ci-dessus)." }
$out = Join-Path $AndroidDir ("VolleyCoach-" + $version + "-" + $Env + ".apk")
Copy-Item $apk $out -Force
Step "APK prêt : $out"

if ($Install) {
    if (-not (Get-Command adb -ErrorAction SilentlyContinue)) { Write-Warning "adb introuvable : installez l'APK à la main." }
    else { adb install -r $out }
}
