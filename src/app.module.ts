import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AuthModule } from './interfaces/controllers/auth.module';
import { ProfileModule } from './interfaces/controllers/profile.module';
import { ChatModule } from './interfaces/controllers/chat.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRoot(process.env.MONGO_URI!),
    AuthModule,
    ProfileModule,
    ChatModule,
  ],
})
export class AppModule {}
