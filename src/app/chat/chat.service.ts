import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import {
  Conversation,
  ConversationDocument,
} from '../../domain/chat/entities/conversation.entity';
import {
  Message,
  MessageDocument,
} from '../../domain/chat/entities/message.entity';
import {
  CreateConversationDto,
  SendMessageDto,
} from '../../interfaces/dtos/chat.dto';
import { AmqpConnection } from '@golevelup/nestjs-rabbitmq';
import {
  Profile,
  ProfileDocument,
} from '../../domain/profile/entities/profile.entity';
import { S3Service } from 'src/infrastructure/storage/s3.service';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class ChatService {
  constructor(
    @InjectModel(Conversation.name)
    private convModel: Model<ConversationDocument>,
    @InjectModel(Message.name) private msgModel: Model<MessageDocument>,
    private readonly amqp: AmqpConnection,
    @InjectModel(Profile.name)
    private profileModel: Model<ProfileDocument>,
    private readonly s3Service: S3Service,
  ) {}

  async createConversation(userId: string, dto: CreateConversationDto) {
    const participants = [userId, dto.opponentId]
      .map((id) => new Types.ObjectId(id))
      .sort((a, b) => a.toString().localeCompare(b.toString()));

    const existing = await this.convModel.findOne({
      participants: { $all: participants, $size: 2 },
    });

    if (existing) {
      throw new BadRequestException('Conversation already exists');
    }

    const conv = new this.convModel({ participants });
    await conv.save();
    return conv;
  }

  async getUserConversations(userId: string) {
    const userObjId = new Types.ObjectId(userId);

    const conversations = await this.convModel
      .find({ participants: userObjId })
      .lean();

    const results = await Promise.all(
      conversations.map(async (conv) => {
        const otherId = conv.participants.find(
          (id) => id.toString() !== userObjId.toString(),
        );

        if (!otherId) {
          return {
            _id: conv._id,
            fullName: 'Unknown',
            avatar: null,
          };
        }

        const profile = await this.profileModel.findOne(
          { userId: otherId },
          { fullName: 1, avatar: 1, _id: 0 },
        );

        if (profile?.avatar) {
          profile.avatar = await this.s3Service.getPresignedUrl(profile.avatar);
        }

        const lastMessage = await this.msgModel
          .findOne({ conversationId: conv._id })
          .sort({ createdAt: -1 })
          .lean();

        return {
          _id: conv._id,
          userId: otherId.toString(),
          fullName: profile?.fullName ?? 'Unknown',
          avatar: profile?.avatar ?? null,
          lastMessage: lastMessage
            ? {
                text: lastMessage.text,
                senderId: lastMessage.senderId,
                CreatedAt: lastMessage.createdAt,
              }
            : null,
        };
      }),
    );

    return results;
  }

  async getConversationMessages(convId: string, page = 1, limit = 10) {
    const convObjectId = new Types.ObjectId(convId);
    const skip = (page - 1) * limit;

    const [items, total] = await Promise.all([
      this.msgModel
        .find({ conversationId: convObjectId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      this.msgModel.countDocuments({ conversationId: convObjectId }),
    ]);

    return {
      data: items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async sendMessage(userId: string, dto: SendMessageDto) {
    const convId = new Types.ObjectId(dto.conversationId);
    const msg = new this.msgModel({
      conversationId: convId,
      senderId: new Types.ObjectId(userId),
      text: dto.text,
    });
    await msg.save();

    this.amqp.publish('youapp.exchange', 'message.sent', { msg, convId });

    return msg;
  }
}
