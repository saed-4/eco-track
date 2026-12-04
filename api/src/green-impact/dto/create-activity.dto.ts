import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsUrl,
  MaxLength,
} from 'class-validator';

import {
  ActivityType,
} from '../../generated/prisma/enums.js';

export class CreateActivityDto {
  @IsEnum(ActivityType)
  activityType: ActivityType;

  @IsString()
  @IsNotEmpty()
  @MaxLength(1000)
  description: string;

  @IsOptional()
  @IsUrl()
  proofImageUrl?: string;
}