import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { categories } from '$lib/server/db/schema';
import { eq } from 'drizzle-orm';
import type { RequestHandler } from './$types';

// PUT update category
export const PUT: RequestHandler = async ({ params, request }) => {
    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
        return json({ error: 'Nama kategori harus diisi' }, { status: 400 });
    }

    const [updated] = await db
        .update(categories)
        .set({ name: body.name.trim() })
        .where(eq(categories.id, params.id))
        .returning();

    if (!updated) {
        return json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
    }

    return json(updated);
};

// DELETE category
export const DELETE: RequestHandler = async ({ params }) => {
    const [deleted] = await db
        .delete(categories)
        .where(eq(categories.id, params.id))
        .returning();

    if (!deleted) {
        return json({ error: 'Kategori tidak ditemukan' }, { status: 404 });
    }

    return json({ success: true });
};
