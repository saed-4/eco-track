import {
  IsString,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsDateString,
  IsEnum,
} from 'class-validator';

import { WasteCategory } from '../../generated/prisma/enums.js';

export class CreateCollectionRequestDto {
  @IsEnum(WasteCategory)
  wasteType: WasteCategory;

  @IsOptional()
  @IsString()
  description?: string;

  @IsString()
  @IsNotEmpty()
  address: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsOptional()
  @IsDateString()
  scheduledAt?: string;
}