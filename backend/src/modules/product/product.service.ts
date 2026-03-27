import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { parseExcel } from '../../common/utils/excel.utils';

@Injectable()
export class ProductService {
    constructor(private prisma: PrismaService) { }

    async create(createProductDto: CreateProductDto) {
        return this.prisma.product.create({
            data: createProductDto,
        });
    }

    async createBulk(items: CreateProductDto[]) {
        const results = { total: items.length, success: 0, errors: 0 };
        for (const item of items) {
            try {
                await this.prisma.product.upsert({
                    where: { sku: item.sku },
                    update: {
                        name: item.name,
                        description: item.description,
                        cost_price: item.cost_price,
                        selling_price: item.selling_price,
                        current_stock: item.current_stock,
                    },
                    create: item,
                });
                results.success++;
            } catch (e) {
                console.error(`Error creating product ${item.sku}:`, e);
                results.errors++;
            }
        }
        return results;
    }

    async findAll() {
        return this.prisma.product.findMany();
    }

    async findOne(id: number) {
        return this.prisma.product.findUnique({
            where: { id },
        });
    }

    async bulkUpload(file: Express.Multer.File) {
        const data = parseExcel(file.buffer);

        const results = {
            total: data.length,
            success: 0,
            errors: 0,
        };

        for (const item of data) {
            try {
                const { name, sku, description, cost_price, selling_price, current_stock } = item;

                if (!sku || !name) continue;

                await this.prisma.product.upsert({
                    where: { sku: String(sku) },
                    update: {
                        name: String(name),
                        description: description ? String(description) : undefined,
                        cost_price: parseFloat(cost_price) || 0,
                        selling_price: parseFloat(selling_price) || 0,
                        current_stock: parseInt(current_stock) || 0,
                    },
                    create: {
                        name: String(name),
                        sku: String(sku),
                        description: description ? String(description) : undefined,
                        cost_price: parseFloat(cost_price) || 0,
                        selling_price: parseFloat(selling_price) || 0,
                        current_stock: parseInt(current_stock) || 0,
                    },
                });
                results.success++;
            } catch (e) {
                console.error(`Error uploading product ${item.sku}:`, e);
                results.errors++;
            }
        }

        return results;
    }
}
