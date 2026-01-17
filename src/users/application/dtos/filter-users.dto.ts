import { IsEnum, IsBoolean, IsOptional, IsArray, IsString } from 'class-validator';
import { Transform } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '../../domain/enums/role.enum';

export class FilterUsersDto {
  @ApiProperty({ enum: Role, required: false })
  @IsString()
  @IsOptional()
  role?: Role;

  @ApiProperty({ example: true, required: false })
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      return value.toLowerCase() === 'true';
    }
    return value;
  })
  isVerified?: boolean;

  @ApiProperty({ type: [String], required: false, example: ['plumbing'] })
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  @Transform(({ value }) => {
    if (typeof value === 'string') {
      try {
        // Si la valeur est une chaîne JSON, la parser en tableau
        const parsed = JSON.parse(value);
        return Array.isArray(parsed) ? parsed : [value];
      } catch {
        // Si ce n'est pas un JSON valide, traiter comme une seule valeur
        return [value];
      }
    }
    return value;
  })
  competencies?: string[];
}