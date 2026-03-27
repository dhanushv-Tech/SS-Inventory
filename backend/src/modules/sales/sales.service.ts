import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateSaleDto } from './dto/create-sale.dto';
import { parseExcel } from '../../common/utils/excel.utils';

@Injectable()
export class SalesService {
    constructor(private prisma: PrismaService) { }

    async create(createSaleDto: CreateSaleDto) {
        const { productId, quantity, price } = createSaleDto;

        return this.prisma.$transaction(async (tx) => {
            const sale = await tx.sale.create({
                data: {
                    productId,
                    quantity,
                    selling_price: price,
                },
            });

            await tx.product.update({
                where: { id: productId },
                data: {
                    current_stock: {
                        decrement: quantity,
                    },
                },
            });

            return sale;
        });
    }

    async createBulk(items: CreateSaleDto[]) {
        return this.prisma.$transaction(async (tx) => {
            const sales: any[] = [];
            for (const item of items) {
                const { productId, quantity, price } = item;

                const sale = await tx.sale.create({
                    data: {
                        productId,
                        quantity,
                        selling_price: price,
                    },
                });

                await tx.product.update({
                    where: { id: productId },
                    data: {
                        current_stock: {
                            decrement: quantity,
                        },
                    },
                });
                sales.push(sale);
            }
            return sales;
        });
    }

    async findAll() {
        return this.prisma.sale.findMany({
            include: { product: true },
            orderBy: { date: 'desc' },
        });
    }

    async bulkUpload(file: Express.Multer.File) {
        const data = parseExcel(file.buffer);

        const results = {
            total: data.length,
            success: 0,
            errors: 0,
            errorDetails: [] as string[],
        };

        for (const item of data) {
            try {
                const { sku, quantity, price } = item;

                if (!sku || !quantity) {
                    results.errors++;
                    results.errorDetails.push(`Missing SKU or quantity for row`);
                    continue;
                }

                const product = await this.prisma.product.findUnique({
                    where: { sku: String(sku) },
                });

                if (!product) {
                    results.errors++;
                    results.errorDetails.push(`Product not found for SKU: ${sku}`);
                    continue;
                }

                const qty = parseInt(quantity);
                if (product.current_stock < qty) {
                    results.errors++;
                    results.errorDetails.push(`Insufficient stock for SKU: ${sku} (Available: ${product.current_stock}, Requested: ${qty})`);
                    continue;
                }

                await this.prisma.$transaction(async (tx) => {
                    await tx.sale.create({
                        data: {
                            productId: product.id,
                            quantity: qty,
                            selling_price: parseFloat(price) || product.selling_price,
                        },
                    });

                    await tx.product.update({
                        where: { id: product.id },
                        data: {
                            current_stock: {
                                decrement: qty,
                            },
                        },
                    });
                });

                results.success++;
            } catch (e) {
                console.error(`Error uploading sale for row:`, e);
                results.errors++;
                results.errorDetails.push(`Error: ${e.message}`);
            }
        }

        return results;
    }
}
