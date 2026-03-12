import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Req,
  UseGuards,
  Put,
} from '@nestjs/common';
import { Request } from 'express';
import { ProfileService } from '../../app/profile/profile.service';
import { CreateProfileDto, UpdateProfileDto } from '../dtos/profile.dto';
import { JwtAuthGuard } from '../../common/guards/JwtAuthGuard';
import { successResponse } from '../../common/helpers/response-format';
import { JwtPayload } from '../../common/interfaces/jwt-payload.interface';

@Controller('api')
@UseGuards(JwtAuthGuard)
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post('createProfile')
  async create(
    @Req() req: Request & { user?: JwtPayload },
    @Body() dto: CreateProfileDto,
  ) {
    const profile = await this.profileService.createProfile(req.user!.id, dto);
    return successResponse(profile, 'Profile created');
  }

  @Get('getProfile')
  async get(@Req() req: Request & { user?: JwtPayload }) {
    const profile = await this.profileService.getProfile(req.user!.id);
    return successResponse(profile, 'Profile fetched');
  }

  @Put('updateProfile')
  async update(
    @Req() req: Request & { user?: JwtPayload },
    @Body() dto: UpdateProfileDto,
  ) {
    const profile = await this.profileService.updateProfile(req.user!.id, dto);
    return successResponse(profile, 'Profile updated');
  }
}
