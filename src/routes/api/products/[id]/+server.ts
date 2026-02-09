import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { products } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';

// PUT update product
export const PUT: RequestHandler = async ({ params, request }) => {
    const body = await request.json();

    // Validation
    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
        return json({ error: 'Nama produk harus diisi' }, { status: 400 });
    }

    if (typeof body.price !== 'number' || body.price < 0) {
        return json({ error: 'Harga harus berupa angka positif' }, { status: 400 });
    }

    if (typeof body.stock !== 'number' || body.stock < 0) {
        return json({ error: 'Stok harus berupa angka positif' }, { status: 400 });
    }

    const [updated] = await db
        .update(products)
        .set({
            name: body.name.trim(),
            price: body.price,
            stock: body.stock,
            categoryId: body.categoryId || null,
            image: body.image || null
        })
        .where(eq(products.id, params.id))
        .returning();

    if (!updated) {
        return json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    return json(updated);
};

// DELETE product
export const DELETE: RequestHandler = async ({ params }) => {
    const [deleted] = await db
        .delete(products)
        .where(eq(products.id, params.id))
        .returning();

    if (!deleted) {
        return json({ error: 'Produk tidak ditemukan' }, { status: 404 });
    }

    return json({ success: true });
};
