import { IsNotEmpty, IsEmail, IsOptional, IsString, IsPhoneNumber } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLeadDto {
  @ApiProperty({ description: 'Full name of the lead', example: 'John Doe' })
  @IsNotEmpty()
  @IsString()
  fullName: string;

  @ApiProperty({ description: 'Norwegian phone number', example: '+47 12 34 56 78' })
  @IsNotEmpty()
  @IsString()
  phoneNumber: string;

  @ApiProperty({ description: 'Email address', example: 'john.doe@example.com' })
  @IsNotEmpty()
  @IsEmail()
  emailAddress: string;

  @ApiProperty({ description: 'City ID where the lead is located' })
  @IsNotEmpty()
  @IsString()
  cityId: string;

  @ApiProperty({ description: 'Optional comment from the lead', required: false })
  @IsOptional()
  @IsString()
  comment?: string;
}

export class AssignLeadDto {
  @ApiProperty({ description: 'Broker office ID to assign the lead to' })
  @IsNotEmpty()
  @IsString()
  brokerOfficeId: string;
}