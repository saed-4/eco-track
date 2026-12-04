import { IsInt } from 'class-validator';

export class AssignCollectionDto {
  @IsInt()
  collectorId: number;
}