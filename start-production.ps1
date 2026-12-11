$env:APP_BUILD_DIR = '.next-production'
Set-Location $PSScriptRoot
& npm.cmd run build
if ($LASTEXITCODE -ne 0) { exit $LASTEXITCODE }
& npm.cmd run start -- -p 9003
