import { drizzle } from "drizzle-orm/libsql";
import * as schema from "./schema.ts";
import { reset, seed } from "drizzle-seed";

async function main() {
    const db = drizzle(process.env.DATABASE_URL!);
    await reset(db, schema);

    await seed(db, schema).refine((f) => ({
        categories: {
            count: 3
        },
        products: {
            count: 15,
            columns: {
                price: f.number({ minValue: 1000, maxValue: 100000, precision: 100 }),
                stock: f.int({ minValue: 0, maxValue: 100 })
            }
        },
        transactions: {
            count: 5,
            columns: {
                total: f.number({ minValue: 10000, maxValue: 500000, precision: 100 })
            }
        },
        transactionItems: {
            count: 10, // Ensure some items are created for the transactions
            columns: {
                quantity: f.int({ minValue: 1, maxValue: 5 }),
                price: f.number({ minValue: 1000, maxValue: 100000, precision: 100 })
            }
        }
    }));

    console.log('Database seeded successfully!');
}

main().catch((err) => {
    console.error(err);
    process.exit(1);
});
