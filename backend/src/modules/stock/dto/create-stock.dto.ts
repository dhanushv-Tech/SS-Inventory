import { IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreateStockDto {
    @IsInt()
    productId: number;

    @IsInt()
    @Min(1)
    quantity: number;

    @IsNumber()
    @IsOptional()
    @Min(0)
    price?: number;

    @IsString()
    @IsOptional()
    type?: string;
}
