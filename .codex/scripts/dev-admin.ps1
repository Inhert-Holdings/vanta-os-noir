$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm --filter @vanta/admin dev --port 3002
} finally {
  Pop-Location
}
