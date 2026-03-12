import {
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
} from '@nestjs/websockets';
import { Server } from 'socket.io';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';

@WebSocketGateway({ cors: true })
export class ChatGateway {
  @WebSocketServer() server: Server;

  @SubscribeMessage('joinConversation')
  handleJoin(client: any, payload: { convId: string }) {
    client.join(payload.convId);
  }
}
