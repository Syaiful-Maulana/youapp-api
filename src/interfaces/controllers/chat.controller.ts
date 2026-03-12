import {
  Controller,
  UseGuards,
  Req,
  Body,
  Post,
  Get,
  Param,
  Query,
} from '@nestjs/common';
import { JwtAuthGuard } from '../../common/guards/JwtAuthGuard';
import { ChatService } from '../../app/chat/chat.service';
import { CreateConversationDto, SendMessageDto } from '../dtos/chat.dto';
import {
  successResponse,
  successWithPaginationResponse,
} from '../../common/helpers/response-format';

@Controller('api/chat')
@UseGuards(JwtAuthGuard)
export class ChatController {
  constructor(private readonly chatService: ChatService) {}

  @Post('conversation')
  async createConv(@Req() req, @Body() dto: CreateConversationDto) {
    return successResponse(
      await this.chatService.createConversation(req.user.id, dto),
      'Conversation created',
    );
  }

  @Get('conversation')
  async listConv(@Req() req) {
    return successResponse(
      await this.chatService.getUserConversations(req.user.id),
      'Conversations fetched',
    );
  }

  @Get('conversation/:id/messages')
  async getMsgs(
    @Param('id') convId: string,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    const result = await this.chatService.getConversationMessages(
      convId,
      Number(page),
      Number(limit),
    );
    return successWithPaginationResponse(
      result.data,
      {
        total: result.total,
        page: result.page,
        limit: result.limit,
        totalPages: result.totalPages,
      },
      'Messages fetched',
    );
  }

  @Post('conversation/:id/message')
  async sendMsg(
    @Req() req,
    @Param('id') convId: string,
    @Body() dto: SendMessageDto,
  ) {
    dto.conversationId = convId;
    return successResponse(
      await this.chatService.sendMessage(req.user.id, dto),
      'Message sent',
    );
  }
}
