import {
  IsEnum,
  IsInt,
  IsOptional,
  Min,
} from 'class-validator';

import {
  VerificationStatus,
} from '../../generated/prisma/enums.js';

export class ReviewActivityDto {
  @IsEnum(VerificationStatus)
  status: VerificationStatus;

  @IsOptional()
  @IsInt()
  @Min(0)
  pointsAwarded?: number;
}