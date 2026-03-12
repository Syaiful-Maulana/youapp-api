import {
  IsDateString,
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateProfileDto {
  @IsNotEmpty()
  fullName: string;

  @IsEnum(['male', 'female'])
  gender: string;

  @IsDateString()
  dateOfBirth: Date;

  @IsOptional()
  @IsNumber()
  height?: number;

  @IsOptional()
  @IsEnum(['cm', 'in'])
  heightUnit?: 'cm' | 'in';

  @IsOptional()
  @IsNumber()
  weight?: number;

  @IsOptional()
  @IsString()
  avatarBase64?: string;
}

export class UpdateProfileDto {
  fullName?: string;
  gender?: 'male' | 'female';
  dateOfBirth?: Date;
  height?: number;
  heightUnit?: 'cm' | 'in';
  weight?: number;
  flag: string;
  avatarBase64?: string;
}
