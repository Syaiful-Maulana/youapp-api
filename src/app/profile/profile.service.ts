import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { join } from 'path';
// import { writeFileSync, unlinkSync } from 'fs';
import * as fs from 'fs';
import { randomUUID } from 'crypto';
// import mime from 'mime-types';
import { extension } from 'mime-types';

import { S3Service } from '../../infrastructure/storage/s3.service';
import {
  Profile,
  ProfileDocument,
} from '../../domain/profile/entities/profile.entity';
import {
  CreateProfileDto,
  UpdateProfileDto,
} from '../../interfaces/dtos/profile.dto';
import { BadRequestException } from '@nestjs/common';

@Injectable()
export class ProfileService {
  constructor(
    @InjectModel(Profile.name) private profileModel: Model<ProfileDocument>,
    private readonly s3Service: S3Service,
  ) {}

  private getHoroscopeAndZodiac(date: Date) {
    const day = date.getUTCDate();
    const month = date.getUTCMonth() + 1;
    const year = date.getUTCFullYear();

    const shioChineseZodiac = [
      'Rat',
      'Ox',
      'Tiger',
      'Rabbit',
      'Dragon',
      'Snake',
      'Horse',
      'Goat',
      'Monkey',
      'Rooster',
      'Dog',
      'Pig',
    ];

    const baseYear = 2008; // Tahun Rat
    const zodiacIndex = (((year - baseYear) % 12) + 12) % 12;
    const zodiac = shioChineseZodiac[zodiacIndex];

    const horoscopeRanges = [
      { sign: 'Capricorn', start: [12, 22], end: [1, 19] },
      { sign: 'Aquarius', start: [1, 20], end: [2, 18] },
      { sign: 'Pisces', start: [2, 19], end: [3, 20] },
      { sign: 'Aries', start: [3, 21], end: [4, 19] },
      { sign: 'Taurus', start: [4, 20], end: [5, 20] },
      { sign: 'Gemini', start: [5, 21], end: [6, 20] },
      { sign: 'Cancer', start: [6, 21], end: [7, 22] },
      { sign: 'Leo', start: [7, 23], end: [8, 22] },
      { sign: 'Virgo', start: [8, 23], end: [9, 22] },
      { sign: 'Libra', start: [9, 23], end: [10, 22] },
      { sign: 'Scorpio', start: [10, 23], end: [11, 21] },
      { sign: 'Sagittarius', start: [11, 22], end: [12, 21] },
    ];

    const horoscope =
      horoscopeRanges.find(({ start, end }) => {
        const [startMonth, startDay] = start;
        const [endMonth, endDay] = end;

        if (startMonth === 12 && endMonth === 1) {
          return (
            (month === 12 && day >= startDay) || (month === 1 && day <= endDay)
          );
        }

        return (
          (month === startMonth && day >= startDay) ||
          (month === endMonth && day <= endDay)
        );
      })?.sign ?? 'Unknown';

    return { horoscope, zodiac };
  }

  async createProfile(userId: string, dto: CreateProfileDto) {
    const existing = await this.profileModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (existing) {
      throw new BadRequestException('Profile already exists');
    }

    const { horoscope, zodiac } = this.getHoroscopeAndZodiac(
      new Date(dto.dateOfBirth),
    );

    let avatarUrl: string | undefined;

    if (dto.avatarBase64) {
      let base64Data = dto.avatarBase64;
      let mimeType: string | undefined;

      const matches = dto.avatarBase64.match(/^data:(.+);base64,(.+)$/);

      if (matches && matches.length === 3) {
        mimeType = matches[1];
        base64Data = matches[2];
      } else {
        throw new BadRequestException(
          'Invalid base64 image format. Expected data URI like "data:image/png;base64,..."',
        );
      }

      if (!mimeType || typeof mimeType !== 'string') {
        throw new BadRequestException('Invalid MIME type');
      }

      if (!mimeType.startsWith('image/')) {
        throw new BadRequestException(
          `Only image files are allowed. Got: ${mimeType}`,
        );
      }

      const ext = extension(mimeType);
      if (!ext || typeof ext !== 'string') {
        throw new BadRequestException(
          `Unsupported image MIME type: ${mimeType}`,
        );
      }

      const buffer = Buffer.from(base64Data, 'base64');
      const filename = `${randomUUID()}.${ext}`;
      const tmpPath = join('/tmp/files', filename);

      await fs.promises.mkdir('/tmp/files', { recursive: true });
      await fs.promises.writeFile(tmpPath, buffer);

      avatarUrl = await this.s3Service.uploadFile(tmpPath, 'avatar', filename);
    }

    const profile = new this.profileModel({
      ...dto,
      userId: new Types.ObjectId(userId),
      horoscope,
      zodiac,
      avatar: avatarUrl,
    });

    await profile.save();

    return profile;
  }

  async getProfile(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const profile = await this.profileModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    const profileObj = profile.toObject();

    if (profileObj.avatar) {
      profileObj.avatar = await this.s3Service.getPresignedUrl(
        profileObj.avatar,
      );
    }

    return profileObj;
    // return profile;
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const profile = await this.profileModel.findOne({
      userId: new Types.ObjectId(userId),
    });

    if (!profile) {
      throw new NotFoundException('Profile not found');
    }

    if (dto.flag === 'updated' && dto.avatarBase64) {
      const matches = dto.avatarBase64.match(/^data:(.+);base64,(.+)$/);
      if (!matches || matches.length !== 3) {
        throw new BadRequestException(
          'Invalid base64 image format. Expected format: data:image/png;base64,...',
        );
      }

      const mimeType = matches[1];
      const base64Data = matches[2];

      if (!mimeType.startsWith('image/')) {
        throw new BadRequestException(
          `Only image files are allowed. Got: ${mimeType}`,
        );
      }

      const ext = extension(mimeType);
      if (!ext) {
        throw new BadRequestException(
          `Unsupported image MIME type: ${mimeType}`,
        );
      }

      const buffer = Buffer.from(base64Data, 'base64');
      const filename = `${randomUUID()}.${ext}`;
      const tmpPath = join('/tmp/files', filename);

      await fs.promises.mkdir('/tmp/files', { recursive: true });
      await fs.promises.writeFile(tmpPath, buffer);

      const avatarUrl = await this.s3Service.uploadFile(
        tmpPath,
        'avatar',
        filename,
      );
      profile.avatar = avatarUrl;
    }

    if (dto.dateOfBirth) {
      const { horoscope, zodiac } = this.getHoroscopeAndZodiac(
        new Date(dto.dateOfBirth),
      );
      profile.horoscope = horoscope;
      profile.zodiac = zodiac;
    }

    const { avatarBase64, ...rest } = dto;
    Object.assign(profile, rest);

    await profile.save();

    return {
      meta: { code: 200, message: 'Profile updated' },
      data: profile,
    };
  }
}
