import { Controller, Post, Get, Param, Body, UseGuards } from '@nestjs/common';
import { ChatsService } from '../../application/services/chats.service';
import { Chat } from '../../domain/entities/chat.entity';
import { Message } from '../../domain/entities/message.entity';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiParam,
} from '@nestjs/swagger';
import { JwtAuthGuard } from 'src/auth/infrastructure/guards/jwt-auth.guard';
import { CurrentUser } from 'src/common/decorators/current-user.decorator';
import { UserResponseDto } from 'src/users/application/dtos/user-response.dto';

class SendMessageDto {
  content: string;
}

@ApiTags('chats')
@Controller('chats')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
export class ChatsController {
  constructor(private readonly chatsService: ChatsService) {}

  @Post('task/:taskId')
  @ApiOperation({ summary: 'Create a chat for a task' })
  @ApiParam({ name: 'taskId', description: 'Task ID', type: String })
  @ApiParam({ name: 'runnerId', description: 'Runner ID', type: String })
  @ApiResponse({ status: 201, description: 'Chat created', type: Chat })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Task not found' })
  async createChatForTask(
    @Param('taskId') taskId: string,
    @Param('runnerId') runnerId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Chat> {
    return this.chatsService.createChatForTask(
      { taskId: taskId, runnerId: runnerId },
      user,
    );
  }

  @Post('ticket/:ticketId')
  @ApiOperation({ summary: 'Create a chat for a ticket' })
  @ApiParam({ name: 'ticketId', description: 'Ticket ID', type: String })
  @ApiResponse({ status: 201, description: 'Chat created', type: Chat })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Ticket not found' })
  async createChatForTicket(
    @Param('ticketId') ticketId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Chat> {
    return this.chatsService.createChatForTicket(ticketId, user);
  }

  @Post(':chatId/messages')
  @ApiOperation({ summary: 'Send a message in a chat' })
  @ApiParam({ name: 'chatId', description: 'Chat ID', type: String })
  @ApiResponse({ status: 201, description: 'Message sent', type: Message })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Chat not found' })
  async sendMessage(
    @Param('chatId') chatId: string,
    @Body() sendMessageDto: SendMessageDto,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Message> {
    return this.chatsService.sendMessage(chatId, user, sendMessageDto.content);
  }

  @Get(':chatId/messages')
  @ApiOperation({ summary: 'Get all messages in a chat' })
  @ApiParam({ name: 'chatId', description: 'Chat ID', type: String })
  @ApiResponse({
    status: 200,
    description: 'Messages retrieved',
    type: [Message],
  })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  @ApiResponse({ status: 404, description: 'Chat not found' })
  async getMessages(
    @Param('chatId') chatId: string,
    @CurrentUser() user: UserResponseDto,
  ): Promise<Message[]> {
    return this.chatsService.getMessages(chatId, user);
  }

  @Get()
  @ApiOperation({ summary: 'Get all chats for the current user' })
  @ApiResponse({ status: 200, description: 'Chats retrieved', type: [Chat] })
  @ApiResponse({ status: 403, description: 'Forbidden' })
  async getUserChats(@CurrentUser() user: UserResponseDto): Promise<Chat[]> {
    return this.chatsService.getUserChats(user);
  }
}
