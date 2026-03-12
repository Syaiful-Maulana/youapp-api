import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import {
  Profile,
  ProfileSchema,
} from '../../domain/profile/entities/profile.entity';
import { ProfileService } from '../../app/profile/profile.service';
import { ProfileController } from './profile.controller';
import { S3Service } from '../../infrastructure/storage/s3.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Profile.name, schema: ProfileSchema }]),
  ],
  providers: [ProfileService, S3Service],
  controllers: [ProfileController],
})
export class ProfileModule {}
