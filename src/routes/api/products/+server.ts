import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { products, categories } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';

// GET all products with optional category filter
export const GET: RequestHandler = async ({ url }) => {
    const categoryId = url.searchParams.get('categoryId');

    const result = await db
        .select({
            id: products.id,
            name: products.name,
            price: products.price,
            stock: products.stock,
            categoryId: products.categoryId,
            image: products.image,
            createdAt: products.createdAt,
            categoryName: categories.name
        })
        .from(products)
        .leftJoin(categories, eq(products.categoryId, categories.id))
        .where(categoryId ? eq(products.categoryId, categoryId) : undefined)
        .orderBy(products.name);

    return json(result);
};

// POST new product
export const POST: RequestHandler = async ({ request }) => {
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

    const [newProduct] = await db
        .insert(products)
        .values({
            name: body.name.trim(),
            price: body.price,
            stock: body.stock,
            categoryId: body.categoryId || null,
            image: body.image || null
        })
        .returning();

    return json(newProduct, { status: 201 });
};
