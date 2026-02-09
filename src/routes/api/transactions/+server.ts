import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { transactions, transactionItems, products } from '$lib/server/db/schema';
import { eq, sql, desc } from 'drizzle-orm';
import type { RequestHandler } from './$types';

// GET all transactions
export const GET: RequestHandler = async () => {
    const result = await db
        .select()
        .from(transactions)
        .orderBy(desc(transactions.createdAt));

    return json(result);
};

// POST new transaction
export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    // Validation
    if (!body.items || !Array.isArray(body.items) || body.items.length === 0) {
        return json({ error: 'Keranjang tidak boleh kosong' }, { status: 400 });
    }

    // Calculate total and validate items
    let total = 0;
    const validatedItems: Array<{
        productId: string;
        productName: string;
        quantity: number;
        price: number;
    }> = [];

    for (const item of body.items) {
        if (!item.productId || typeof item.quantity !== 'number' || item.quantity < 1) {
            return json({ error: 'Item tidak valid' }, { status: 400 });
        }

        // Get product details and check stock
        const [product] = await db
            .select()
            .from(products)
            .where(eq(products.id, item.productId));

        if (!product) {
            return json({ error: `Produk tidak ditemukan: ${item.productId}` }, { status: 400 });
        }

        if (product.stock < item.quantity) {
            return json({ error: `Stok tidak cukup untuk ${product.name}` }, { status: 400 });
        }

        total += product.price * item.quantity;
        validatedItems.push({
            productId: product.id,
            productName: product.name,
            quantity: item.quantity,
            price: product.price
        });
    }

    // Create transaction
    const [newTransaction] = await db
        .insert(transactions)
        .values({
            total,
            paymentMethod: body.paymentMethod || 'cash'
        })
        .returning();

    // Create transaction items and update stock
    for (const item of validatedItems) {
        await db.insert(transactionItems).values({
            transactionId: newTransaction.id,
            productId: item.productId,
            productName: item.productName,
            quantity: item.quantity,
            price: item.price
        });

        // Update product stock
        await db
            .update(products)
            .set({
                stock: sql`${products.stock} - ${item.quantity}`
            })
            .where(eq(products.id, item.productId));
    }

    return json(newTransaction, { status: 201 });
};
