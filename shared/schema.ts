import { sql, relations } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Export auth models
export * from "./models/auth";

// Enums
export const userRoleEnum = pgEnum("user_role", ["author", "reviewer", "editor", "admin"]);
export const articleStatusEnum = pgEnum("article_status", [
  "submitted",
  "under_review", 
  "revision_required",
  "accepted",
  "rejected",
  "published"
]);
export const reviewRecommendationEnum = pgEnum("review_recommendation", ["accept", "revise", "reject"]);
export const collectionStatusEnum = pgEnum("collection_status", ["draft", "published"]);

// Users table for registration
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email"),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  password: text("password"),
  fullName: text("full_name"),
  isAdmin: boolean("is_admin").default(false),
  isBlocked: boolean("is_blocked").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at"),
});

// Categories table
export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  description: text("description"),
});

// User profiles with roles (extends auth users)
export const userProfiles = pgTable("user_profiles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique(),
  role: userRoleEnum("role").notNull().default("author"),
  affiliation: text("affiliation"),
  bio: text("bio"),
  orcidId: varchar("orcid_id"),
});

// Articles table
export const articles = pgTable("articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  abstract: text("abstract").notNull(),
  keywords: text("keywords").array(),
  categoryId: varchar("category_id").references(() => categories.id),
  filePath: text("file_path"),
  fileName: text("file_name"),
  fileSize: integer("file_size"),
  doi: varchar("doi").unique(),
  status: articleStatusEnum("status").notNull().default("submitted"),
  submitterId: varchar("submitter_id").notNull(),
  submissionDate: timestamp("submission_date").defaultNow(),
  publicationDate: timestamp("publication_date"),
  viewsCount: integer("views_count").default(0),
  downloadCount: integer("download_count").default(0),
});

// Article authors (many-to-many)
export const articleAuthors = pgTable("article_authors", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  articleId: varchar("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  authorName: text("author_name").notNull(),
  authorEmail: text("author_email"),
  authorAffiliation: text("author_affiliation"),
  authorOrder: integer("author_order").notNull().default(1),
  isCorresponding: boolean("is_corresponding").default(false),
});

// Reviews table
export const reviews = pgTable("reviews", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  articleId: varchar("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  reviewerId: varchar("reviewer_id").notNull(),
  ratingOriginality: integer("rating_originality"),
  ratingMethodology: integer("rating_methodology"),
  ratingSignificance: integer("rating_significance"),
  comments: text("comments"),
  recommendation: reviewRecommendationEnum("recommendation"),
  reviewDate: timestamp("review_date"),
  deadline: timestamp("deadline"),
  isCompleted: boolean("is_completed").default(false),
});

// Notifications table
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull(),
  title: text("title").notNull(),
  message: text("message").notNull(),
  isRead: boolean("is_read").default(false),
  createdAt: timestamp("created_at").defaultNow(),
  articleId: varchar("article_id").references(() => articles.id),
});

// Collections table (journal issues/volumes)
export const collections = pgTable("collections", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  coverImage: text("cover_image"),
  volume: integer("volume"),
  issue: integer("issue"),
  status: collectionStatusEnum("status").notNull().default("draft"),
  publicationDate: timestamp("publication_date"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Collection articles (many-to-many)
export const collectionArticles = pgTable("collection_articles", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  collectionId: varchar("collection_id").notNull().references(() => collections.id, { onDelete: "cascade" }),
  articleId: varchar("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  position: integer("position").notNull().default(1),
});

// Relations
export const categoriesRelations = relations(categories, ({ many }) => ({
  articles: many(articles),
}));

export const articlesRelations = relations(articles, ({ one, many }) => ({
  category: one(categories, {
    fields: [articles.categoryId],
    references: [categories.id],
  }),
  authors: many(articleAuthors),
  reviews: many(reviews),
}));

export const articleAuthorsRelations = relations(articleAuthors, ({ one }) => ({
  article: one(articles, {
    fields: [articleAuthors.articleId],
    references: [articles.id],
  }),
}));

export const reviewsRelations = relations(reviews, ({ one }) => ({
  article: one(articles, {
    fields: [reviews.articleId],
    references: [articles.id],
  }),
}));

export const collectionsRelations = relations(collections, ({ many }) => ({
  collectionArticles: many(collectionArticles),
}));

export const collectionArticlesRelations = relations(collectionArticles, ({ one }) => ({
  collection: one(collections, {
    fields: [collectionArticles.collectionId],
    references: [collections.id],
  }),
  article: one(articles, {
    fields: [collectionArticles.articleId],
    references: [articles.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({ id: true, createdAt: true, updatedAt: true, isAdmin: true, isBlocked: true, firstName: true, lastName: true, profileImageUrl: true });
export const insertCategorySchema = createInsertSchema(categories).omit({ id: true });
export const insertUserProfileSchema = createInsertSchema(userProfiles).omit({ id: true });
export const insertArticleSchema = createInsertSchema(articles).omit({ 
  id: true, 
  submissionDate: true, 
  publicationDate: true,
  viewsCount: true,
  downloadCount: true,
  doi: true,
});
export const insertArticleAuthorSchema = createInsertSchema(articleAuthors).omit({ id: true });
export const insertReviewSchema = createInsertSchema(reviews).omit({ id: true, reviewDate: true });
export const insertNotificationSchema = createInsertSchema(notifications).omit({ id: true, createdAt: true });
export const insertCollectionSchema = createInsertSchema(collections).omit({ id: true, createdAt: true });
export const insertCollectionArticleSchema = createInsertSchema(collectionArticles).omit({ id: true });

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type Category = typeof categories.$inferSelect;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type UserProfile = typeof userProfiles.$inferSelect;
export type InsertUserProfile = z.infer<typeof insertUserProfileSchema>;
export type Article = typeof articles.$inferSelect;
export type InsertArticle = z.infer<typeof insertArticleSchema>;
export type ArticleAuthor = typeof articleAuthors.$inferSelect;
export type InsertArticleAuthor = z.infer<typeof insertArticleAuthorSchema>;
export type Review = typeof reviews.$inferSelect;
export type InsertReview = z.infer<typeof insertReviewSchema>;
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;
export type Collection = typeof collections.$inferSelect;
export type InsertCollection = z.infer<typeof insertCollectionSchema>;
export type CollectionArticle = typeof collectionArticles.$inferSelect;
export type InsertCollectionArticle = z.infer<typeof insertCollectionArticleSchema>;

// Extended types for frontend
export type ArticleWithDetails = Article & {
  category?: Category | null;
  authors?: ArticleAuthor[];
  reviews?: Review[];
};

export type CollectionWithArticles = Collection & {
  articles?: ArticleWithDetails[];
  articleCount?: number;
};

export type UserRole = "author" | "reviewer" | "editor" | "admin";
export type ArticleStatus = "submitted" | "under_review" | "revision_required" | "accepted" | "rejected" | "published";
