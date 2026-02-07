import "reflect-metadata";
import "dotenv/config";
import { NestFactory } from "@nestjs/core";
import { AppModule } from "./app.module";
import { ensureDatabase } from "./prisma/ensure-db";

async function bootstrap() {
  await ensureDatabase();
  const app = await NestFactory.create(AppModule);
  app.enableCors({ origin: true });

  const port = Number(process.env.PORT ?? 4000);
  await app.listen(port);
  console.log(`VANTA server running on http://localhost:${port}`);
}

bootstrap();
