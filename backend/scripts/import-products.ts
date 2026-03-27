import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';

const prisma = new PrismaClient();

async function main() {
    const filePath = path.join(__dirname, '..', 'products-to-import.json');
    const products = JSON.parse(fs.readFileSync(filePath, 'utf-8'));

    console.log(`Starting import of ${products.length} products...`);

    for (const product of products) {
        try {
            await prisma.product.upsert({
                where: { sku: product.sku },
                update: {
                    name: product.name,
                    cost_price: product.cost_price,
                    selling_price: product.selling_price,
                    current_stock: product.current_stock,
                },
                create: {
                    name: product.name,
                    sku: product.sku,
                    cost_price: product.cost_price,
                    selling_price: product.selling_price,
                    current_stock: product.current_stock,
                },
            });
            console.log(`Upserted: ${product.name} (${product.sku})`);
        } catch (error) {
            console.error(`Failed to import ${product.sku}:`, error.message);
        }
    }

    console.log('Import complete.');
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
