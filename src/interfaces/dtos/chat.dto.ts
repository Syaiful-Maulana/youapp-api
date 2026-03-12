import { IsNotEmpty, IsMongoId } from 'class-validator';

export class CreateConversationDto {
  @IsNotEmpty({ each: true })
  opponentId: string;
}

export class SendMessageDto {
  conversationId?: string;

  @IsNotEmpty()
  text: string;
}
