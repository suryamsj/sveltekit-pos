import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { transactions, transactionItems } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';

// GET transaction details with items
export const GET: RequestHandler = async ({ params }) => {
    const [transaction] = await db
        .select()
        .from(transactions)
        .where(eq(transactions.id, params.id));

    if (!transaction) {
        return json({ error: 'Transaksi tidak ditemukan' }, { status: 404 });
    }

    const items = await db
        .select()
        .from(transactionItems)
        .where(eq(transactionItems.transactionId, params.id));

    return json({
        ...transaction,
        items
    });
};
