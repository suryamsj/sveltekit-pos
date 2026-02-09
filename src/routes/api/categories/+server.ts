import { json } from '@sveltejs/kit';
import { db } from '$lib/server/db';
import { categories } from '$lib/server/db/schema';
import type { RequestHandler } from './$types';

// GET all categories
export const GET: RequestHandler = async () => {
    const result = await db.select().from(categories).orderBy(categories.name);
    return json(result);
};

// POST new category
export const POST: RequestHandler = async ({ request }) => {
    const body = await request.json();

    if (!body.name || typeof body.name !== 'string' || body.name.trim() === '') {
        return json({ error: 'Nama kategori harus diisi' }, { status: 400 });
    }

    const [newCategory] = await db
        .insert(categories)
        .values({ name: body.name.trim() })
        .returning();

    return json(newCategory, { status: 201 });
};
