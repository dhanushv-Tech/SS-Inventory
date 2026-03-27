import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateStockDto } from './dto/create-stock.dto';

@Injectable()
export class StockService {
    constructor(private prisma: PrismaService) { }

    async create(createStockDto: CreateStockDto) {
        const { productId, quantity, ...rest } = createStockDto;

        // Create stock entry and update product's current_stock in a transaction
        return this.prisma.$transaction(async (tx) => {
            const stockEntry = await tx.stockEntry.create({
                data: {
                    productId,
                    quantity,
                    ...rest,
                },
            });

            await tx.product.update({
                where: { id: productId },
                data: {
                    current_stock: {
                        increment: quantity,
                    },
                },
            });

            return stockEntry;
        });
    }

    async createBulk(items: CreateStockDto[]) {
        return this.prisma.$transaction(async (tx) => {
            const entries: any[] = [];
            for (const item of items) {
                const { productId, quantity, ...rest } = item;

                const stockEntry = await tx.stockEntry.create({
                    data: {
                        productId,
                        quantity,
                        ...rest,
                    },
                });

                await tx.product.update({
                    where: { id: productId },
                    data: {
                        current_stock: {
                            increment: quantity,
                        },
                    },
                });
                entries.push(stockEntry);
            }
            return entries;
        });
    }

    async findAll() {
        return this.prisma.stockEntry.findMany({
            include: { product: true },
            orderBy: { date: 'desc' },
        });
    }
}
