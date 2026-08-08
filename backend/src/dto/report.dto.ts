import { IsNotEmpty, IsString, IsEnum, IsOptional, IsBoolean } from 'class-validator';
import { ReportCategory } from '../entities/spam-report.entity';

export class CreateReportDto {
  @IsString()
  @IsNotEmpty({ message: 'Phone number is required' })
  phoneNumber: string;

  @IsEnum(ReportCategory, { message: 'Invalid category' })
  @IsNotEmpty({ message: 'Category is required' })
  category: ReportCategory;

  @IsString()
  @IsOptional()
  notes?: string;
}

export class ReclassifyReportDto {
  @IsEnum(ReportCategory, { message: 'Invalid category' })
  @IsOptional()
  category?: ReportCategory;

  @IsBoolean()
  @IsOptional()
  isInvalid?: boolean;

  @IsString()
  @IsOptional()
  notes?: string;
}
