import { IsString, MinLength, IsEnum, isEmail } from 'class-validator';
import { IsEmail } from 'class-validator';

export class CreateUserDto {
  @IsString()
  username: string;

  @IsEmail()
  email: string;

  @MinLength(3)
  password: string;


}