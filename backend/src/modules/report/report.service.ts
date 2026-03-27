import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class ReportService {
    constructor(private prisma: PrismaService) { }

    async getDashboardStats() {
        // For single product system, we just aggregate all or take the first product
        const products = await this.prisma.product.findMany();
        const totalStock = products.reduce((acc, p) => acc + p.current_stock, 0);

        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const todaySales = await this.prisma.sale.aggregate({
            where: { date: { gte: today } },
            _sum: { quantity: true },
        });

        return {
            currentStock: totalStock,
            todaySales: todaySales._sum.quantity || 0,
        };
    }

    async getSalesStats() {
        return this.prisma.sale.findMany({
            include: { product: true },
            orderBy: { date: 'asc' },
        });
    }
}
