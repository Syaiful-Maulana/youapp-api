import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ChatController } from './chat.controller';
import { ChatService } from '../../app/chat/chat.service';
import {
  Conversation,
  ConversationSchema,
} from '../../domain/chat/entities/conversation.entity';
import {
  Message,
  MessageSchema,
} from '../../domain/chat/entities/message.entity';
import { RabbitMQModule } from '@golevelup/nestjs-rabbitmq';
import { ConfigModule, ConfigService } from '@nestjs/config';
import {
  Profile,
  ProfileSchema,
} from '../../domain/profile/entities/profile.entity';
import { S3Service } from '../../infrastructure/storage/s3.service';
import { ChatConsumer } from 'src/infrastructure/chat/chat.consumer';
import { ChatGateway } from 'src/infrastructure/chat/chat.gateway';

@Module({
  imports: [
    ConfigModule,
    MongooseModule.forFeature([
      { name: Conversation.name, schema: ConversationSchema },
      { name: Message.name, schema: MessageSchema },
      { name: Profile.name, schema: ProfileSchema },
    ]),
    RabbitMQModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        exchanges: [{ name: 'youapp.exchange', type: 'topic' }],
        uri: config.get<string>('RABBITMQ_URI') || 'amqp://localhost:5672',
      }),
    }),
  ],
  controllers: [ChatController],
  providers: [ChatService, S3Service, ChatConsumer, ChatGateway],
})
export class ChatModule {}
