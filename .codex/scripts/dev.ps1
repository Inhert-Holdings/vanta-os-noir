$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm dev
} finally {
  Pop-Location
}
