import {
  IsString,
  IsOptional,
  IsNumber,
  IsDateString,
  IsEnum,
} from 'class-validator';

import {
  CollectionStatus,
  WasteCategory,
} from '../../generated/prisma/enums.js';

export class UpdateCollectionRequestDto {
  @IsOptional()
  @IsEnum(WasteCategory)
  wasteType?: WasteCategory;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  address?: string;

  @IsOptional()
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;

  @IsOptional()
  @IsEnum(CollectionStatus)
  status?: CollectionStatus;
}