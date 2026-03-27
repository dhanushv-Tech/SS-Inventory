import { IsString, IsNumber, IsOptional, Min } from 'class-validator';

export class CreateProductDto {
    @IsString()
    name: string;

    @IsString()
    sku: string;

    @IsString()
    @IsOptional()
    description?: string;

    @IsNumber()
    @Min(0)
    cost_price: number;

    @IsNumber()
    @Min(0)
    selling_price: number;

    @IsNumber()
    @IsOptional()
    @Min(0)
    current_stock?: number;
}
