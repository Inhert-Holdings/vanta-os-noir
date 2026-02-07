import { Controller, Get } from "@nestjs/common";

@Controller()
export class HealthController {
  @Get()
  health() {
    return {
      name: "Vanta OS",
      status: "ok",
      version: "0.1.0"
    };
  }
}
