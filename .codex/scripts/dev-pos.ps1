$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm --filter @vanta/web-pos dev --port 3000
} finally {
  Pop-Location
}
