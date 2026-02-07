$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm --filter @vanta/server db:reset
} finally {
  Pop-Location
}
