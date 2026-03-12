import { Injectable } from '@nestjs/common';
import { RabbitSubscribe } from '@golevelup/nestjs-rabbitmq';
import { ChatGateway } from './chat.gateway';

@Injectable()
export class ChatConsumer {
  constructor(private readonly gateway: ChatGateway) {}

  @RabbitSubscribe({
    exchange: 'youapp.exchange',
    routingKey: 'message.sent',
    queue: 'youapp.message.sent.queue',
  })
  handleMessage(msg: any) {
    if (msg?.convId && msg?.msg) {
      this.gateway.server.to(msg.convId.toString()).emit('newMessage', msg.msg);
    }
  }
}
