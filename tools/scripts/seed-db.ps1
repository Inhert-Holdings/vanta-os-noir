Set-Location (Resolve-Path "$PSScriptRoot\\..\\..")
pnpm --filter @vanta/server prisma:seed
