$ErrorActionPreference = "Stop"
Push-Location (Resolve-Path "..")
try {
  pnpm build
} finally {
  Pop-Location
}
