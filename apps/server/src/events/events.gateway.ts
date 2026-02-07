import { WebSocketGateway, WebSocketServer, OnGatewayConnection } from "@nestjs/websockets";
import type { Server, Socket } from "socket.io";

@WebSocketGateway({
  cors: { origin: "*" }
})
export class EventsGateway implements OnGatewayConnection {
  @WebSocketServer()
  server!: Server;

  handleConnection(client: Socket) {
    const orgId = client.handshake.query.orgId;
    if (typeof orgId === "string" && orgId.trim()) {
      client.join(`org:${orgId}`);
    }
  }

  emit(event: string, payload: any) {
    this.server.emit(event, payload);
  }

  emitToOrg(orgId: string, event: string, payload: any) {
    this.server.to(`org:${orgId}`).emit(event, payload);
  }
}
