import {
  Controller,
  Get,
  Post,
  Body,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { AppService } from './app.service';
import * as firebase from 'firebase-admin';
import { ConfigService } from '@nestjs/config';
import { ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { GenerateIdTokenDto } from './common/app.dto';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Get a welcome message' })
  @ApiResponse({ status: 200, description: 'Returns a welcome message' })
  getHello(): string {
    return this.appService.getHello();
  }
}
