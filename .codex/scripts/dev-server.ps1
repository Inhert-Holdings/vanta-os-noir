$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm --filter @vanta/server dev
} finally {
  Pop-Location
}
