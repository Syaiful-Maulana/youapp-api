import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ProfileDocument = Profile & Document;

@Schema({ timestamps: true })
export class Profile {
  @Prop({ type: Types.ObjectId, ref: 'User', required: true, unique: true })
  userId: Types.ObjectId;

  @Prop()
  fullName: string;

  @Prop()
  gender: string;

  @Prop()
  dateOfBirth: Date;

  @Prop()
  zodiac: string;

  @Prop()
  horoscope: string;

  @Prop()
  height?: number;

  @Prop({ enum: ['cm', 'in'], default: 'cm' })
  heightUnit?: 'cm' | 'in';

  @Prop()
  weight?: number;

  @Prop()
  avatar?: string;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);
