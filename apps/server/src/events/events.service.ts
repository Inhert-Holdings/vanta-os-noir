import { Injectable } from "@nestjs/common";
import { EventsGateway } from "./events.gateway";

@Injectable()
export class EventsService {
  constructor(private readonly gateway: EventsGateway) {}

  emit(event: string, payload: any) {
    this.gateway.emit(event, payload);
  }

  emitToOrg(orgId: string, event: string, payload: any) {
    this.gateway.emitToOrg(orgId, event, payload);
  }
}
