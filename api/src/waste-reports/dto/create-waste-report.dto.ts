import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsNumber,
  IsOptional,
  IsUrl,
  MaxLength,
} from 'class-validator';
import { WasteCategory } from '../../generated/prisma/enums.js';

export class CreateWasteReportDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(150)
  title: string;

  @IsString()
  @IsNotEmpty()
  description: string;

  @IsEnum(WasteCategory)
  category: WasteCategory;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;

  @IsOptional()
  @IsUrl()
  imageUrl?: string;
}