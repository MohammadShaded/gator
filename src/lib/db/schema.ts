import { pgTable, timestamp, uuid, text, unique } from "drizzle-orm/pg-core";
import { url } from "node:inspector";

export const users = pgTable("users", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
    name: text("name").notNull().unique(),
});
export type User = typeof users.$inferSelect;

export const feeds = pgTable("feeds", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    name: text("name").notNull(),
    url: text("url").notNull().unique(),
    userId: uuid("userId")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    lastFetchedAt: timestamp("lastFetchedAt"),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
});
export type Feed = typeof feeds.$inferSelect;

export const feeds_follows = pgTable("feeds_follows", {
    id: uuid("id").primaryKey().defaultRandom().notNull(),
    feedId: uuid("feedId")
        .notNull()
        .references(() => feeds.id, { onDelete: "cascade" }),
    userId: uuid("userId")
        .notNull()
        .references(() => users.id, { onDelete: "cascade" }),
    createdAt: timestamp("createdAt").notNull().defaultNow(),
    updatedAt: timestamp("updatedAt")
        .notNull()
        .defaultNow()
        .$onUpdate(() => new Date()),
}, (table) => ({
    feedUserUnique: unique().on(table.feedId, table.userId),
}));