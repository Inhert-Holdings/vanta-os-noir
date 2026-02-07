import { Module } from "@nestjs/common";
import { PrismaModule } from "./prisma/prisma.module";
import { EventsModule } from "./events/events.module";
import { AuthController } from "./modules/auth.controller";
import { UsersController } from "./modules/users.controller";
import { TablesController } from "./modules/tables.controller";
import { MenuController } from "./modules/menu.controller";
import { OrdersController } from "./modules/orders.controller";
import { KitchenController } from "./modules/kitchen.controller";
import { ReportsController } from "./modules/reports.controller";
import { TaxServiceController } from "./modules/tax-service.controller";
import { AuditController } from "./modules/audit.controller";
import { PrintController } from "./modules/print.controller";
import { InventoryController } from "./modules/inventory.controller";
import { ShiftController } from "./modules/shift.controller";
import { HealthController } from "./modules/health.controller";
import { OrgsController } from "./modules/orgs.controller";
import { AuditService } from "./modules/audit.service";
import { PrinterService } from "./printer/printer.service";
import { MetaController } from "./modules/meta.controller";

@Module({
  imports: [PrismaModule, EventsModule],
  controllers: [
    HealthController,
    OrgsController,
    AuthController,
    UsersController,
    TablesController,
    MenuController,
    OrdersController,
    KitchenController,
    ReportsController,
    TaxServiceController,
    AuditController,
    PrintController,
    InventoryController,
    ShiftController,
    MetaController
  ],
  providers: [AuditService, PrinterService]
})
export class AppModule {}
