import { IsEmail, IsNotEmpty, MinLength } from 'class-validator';
import { Match } from '../validators/match.decorator';

export class RegisterDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(6)
  password: string;

  @IsNotEmpty()
  // eslint-disable-next-line @typescript-eslint/no-unsafe-call
  @Match('password', { message: 'confirmPassword must match password' })
  confirmPassword: string;

  @IsNotEmpty()
  username: string;
}

export class LoginDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  password: string;
}
