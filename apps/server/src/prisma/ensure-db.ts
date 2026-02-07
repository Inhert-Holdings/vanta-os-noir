import { execSync } from "child_process";
import fs from "fs";
import path from "path";
import { PrismaClient } from "@prisma/client";

function getPrismaBin() {
  const bin = process.platform === "win32" ? "prisma.cmd" : "prisma";
  return path.join(process.cwd(), "node_modules", ".bin", bin);
}

function runPrisma(command: string) {
  const prismaBin = getPrismaBin();
  execSync(`"${prismaBin}" ${command}`, {
    stdio: "inherit"
  });
}

export async function ensureDatabase() {
  const databaseUrl = process.env.DATABASE_URL ?? "file:./dev.db";
  const isSqlite = databaseUrl.startsWith("file:");
  let shouldSeed = false;

  if (isSqlite) {
    const rawPath = databaseUrl.replace("file:", "");
    const resolved = path.isAbsolute(rawPath)
      ? rawPath
      : path.join(process.cwd(), rawPath);
    if (!fs.existsSync(resolved)) {
      shouldSeed = true;
    }
    runPrisma("db push --skip-generate");
  } else {
    runPrisma("migrate deploy");
  }

  const prisma = new PrismaClient();
  try {
    const count = await prisma.organization.count();
    if (count === 0) {
      shouldSeed = true;
    }
  } catch (error) {
    if (isSqlite) {
      runPrisma("db push --skip-generate");
    } else {
      runPrisma("migrate deploy");
    }
    shouldSeed = true;
  } finally {
    await prisma.$disconnect();
  }

  if (shouldSeed) {
    runPrisma("db seed");
  }
}
