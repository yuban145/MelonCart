$ErrorActionPreference = 'Stop'
Push-Location $PSScriptRoot
try {
    $manifest = Get-Content MelonCart/manifest.json -Raw -Encoding UTF8 | ConvertFrom-Json
    $source = Get-Content MelonCart/cart.js -Raw -Encoding UTF8
    if ($source -notmatch '(?m)^// @version\s+(\S+)' -or $Matches[1] -ne $manifest.version) {
        throw 'Userscript and manifest versions must match.'
    }
    node --check MelonCart/cart.js
    if ($LASTEXITCODE -ne 0) { throw 'JavaScript syntax check failed.' }
    node --check MelonCart/rates.js
    if ($LASTEXITCODE -ne 0) { throw 'Background script syntax check failed.' }
    $patterns = [regex]::Matches($source, '(?m)^// @match\s+(\S+)') | ForEach-Object { $_.Groups[1].Value }
    if (Compare-Object $patterns $manifest.content_scripts[0].matches) { throw 'Site patterns differ.' }
    New-Item -ItemType Directory -Force dist | Out-Null
    Copy-Item MelonCart/cart.js dist/MelonCart.user.js -Force
    Compress-Archive -Path MelonCart -DestinationPath dist/MelonCart.zip -Force
    Get-FileHash dist/MelonCart.zip, dist/MelonCart.user.js -Algorithm SHA256
} finally {
    Pop-Location
}
