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
    node tools/userscript.cjs
    if ($LASTEXITCODE -ne 0) { throw 'Userscript build failed.' }
    Compress-Archive -Path MelonCart -DestinationPath dist/MelonCart.zip -Force
    foreach ($lang in 'zh','zh-Hant','en','ja') {
        $single = "dist/MelonCart.$lang.zip"
        Copy-Item dist/MelonCart.zip $single -Force
        $zip = [System.IO.Compression.ZipFile]::Open((Resolve-Path $single), 'Update')
        try {
            foreach ($entry in @($zip.Entries)) {
                if ($entry.FullName -match '[/\\]i18n[/\\]' -or $entry.Name -eq 'cart.js') { $entry.Delete() }
            }
            [System.IO.Compression.ZipFileExtensions]::CreateEntryFromFile($zip,(Resolve-Path "dist/MelonCart.$lang.user.js"),'MelonCart/cart.js') | Out-Null
            $manifest.PSObject.Properties.Remove('web_accessible_resources')
            $zip.GetEntry('MelonCart/manifest.json').Delete()
            $writer = [IO.StreamWriter]::new($zip.CreateEntry('MelonCart/manifest.json').Open())
            try { $writer.Write(($manifest | ConvertTo-Json -Depth 10)) } finally { $writer.Dispose() }
        } finally { $zip.Dispose() }
    }
    Get-FileHash dist/MelonCart*.zip, dist/MelonCart*.user.js -Algorithm SHA256
} finally {
    Pop-Location
}
