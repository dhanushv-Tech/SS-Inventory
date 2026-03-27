import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { StockModule } from './modules/stock/stock.module';
import { SalesModule } from './modules/sales/sales.module';
import { ReportModule } from './modules/report/report.module';
import { ProductModule } from './modules/product/product.module';

@Module({
  imports: [PrismaModule, ProductModule, StockModule, SalesModule, ReportModule],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule { }
