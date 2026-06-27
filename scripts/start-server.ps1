Set-Location -LiteralPath (Resolve-Path "$PSScriptRoot\..")
node src/server/main.ts *> server.runtime.log
