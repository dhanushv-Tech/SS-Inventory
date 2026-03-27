import { Controller, Post, Body, Get } from '@nestjs/common';
import { StockService } from './stock.service';
import { CreateStockDto } from './dto/create-stock.dto';

@Controller('stock')
export class StockController {
    constructor(private readonly stockService: StockService) { }

    @Post()
    create(@Body() createStockDto: CreateStockDto) {
        return this.stockService.create(createStockDto);
    }

    @Post('bulk')
    createBulk(@Body() items: CreateStockDto[]) {
        return this.stockService.createBulk(items);
    }

    @Get()
    findAll() {
        return this.stockService.findAll();
    }
}
