import { IsString, IsNotEmpty, MaxLength, IsOptional } from 'class-validator';

export class CreateChatDto {
  @IsString()
  @IsNotEmpty({ message: '问题不能为空' })
  @MaxLength(2000, { message: '问题长度不能超过2000字符' })
  message: string;

  @IsString()
  @IsOptional()
  sessionId?: string;
}
