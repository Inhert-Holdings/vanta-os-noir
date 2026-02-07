$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm --filter @vanta/kds dev --port 3001
} finally {
  Pop-Location
}
