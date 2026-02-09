import { integer, real, sqliteTable, text } from 'drizzle-orm/sqlite-core';
import { relations } from 'drizzle-orm';

// Categories table
export const categories = sqliteTable('categories', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

// Products table
export const products = sqliteTable('products', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: text('name').notNull(),
	price: real('price').notNull(),
	stock: integer('stock').notNull().default(0),
	categoryId: text('category_id').references(() => categories.id, { onDelete: 'set null' }),
	image: text('image'),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

// Transactions table
export const transactions = sqliteTable('transactions', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	total: real('total').notNull(),
	paymentMethod: text('payment_method').notNull().default('cash'),
	createdAt: integer('created_at', { mode: 'timestamp' })
		.notNull()
		.$defaultFn(() => new Date())
});

// Transaction items table
export const transactionItems = sqliteTable('transaction_items', {
	id: text('id')
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	transactionId: text('transaction_id')
		.notNull()
		.references(() => transactions.id, { onDelete: 'cascade' }),
	productId: text('product_id')
		.notNull()
		.references(() => products.id, { onDelete: 'restrict' }),
	productName: text('product_name').notNull(),
	quantity: integer('quantity').notNull(),
	price: real('price').notNull()
});

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
	products: many(products)
}));

export const productsRelations = relations(products, ({ one }) => ({
	category: one(categories, {
		fields: [products.categoryId],
		references: [categories.id]
	})
}));

export const transactionsRelations = relations(transactions, ({ many }) => ({
	items: many(transactionItems)
}));

export const transactionItemsRelations = relations(transactionItems, ({ one }) => ({
	transaction: one(transactions, {
		fields: [transactionItems.transactionId],
		references: [transactions.id]
	}),
	product: one(products, {
		fields: [transactionItems.productId],
		references: [products.id]
	})
}));
