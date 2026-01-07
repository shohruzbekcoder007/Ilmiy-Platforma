import { 
  articles, 
  articleAuthors, 
  categories, 
  reviews,
  notifications,
  collections,
  collectionArticles,
  type Article, 
  type InsertArticle,
  type ArticleAuthor,
  type InsertArticleAuthor,
  type Category,
  type InsertCategory,
  type Review,
  type InsertReview,
  type Notification,
  type InsertNotification,
  type ArticleWithDetails,
  type ArticleStatus,
  type Collection,
  type InsertCollection,
  type CollectionWithArticles,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, ilike, or, sql, inArray } from "drizzle-orm";
import { randomUUID } from "crypto";

export interface IStorage {
  // Categories
  getCategories(): Promise<Category[]>;
  createCategory(category: InsertCategory): Promise<Category>;

  // Articles
  getArticles(filters: { status?: string; search?: string; categoryId?: string; sort?: string }): Promise<ArticleWithDetails[]>;
  getAllArticles(): Promise<ArticleWithDetails[]>;
  getArticlesBySubmitter(submitterId: string): Promise<ArticleWithDetails[]>;
  getArticle(id: string): Promise<ArticleWithDetails | undefined>;
  createArticle(article: InsertArticle, authors: InsertArticleAuthor[]): Promise<Article>;
  updateArticleStatus(id: string, status: ArticleStatus): Promise<Article | undefined>;
  incrementArticleViews(id: string): Promise<void>;

  // Reviews
  getPendingReviews(reviewerId: string): Promise<Review[]>;
  getCompletedReviews(reviewerId: string): Promise<Review[]>;
  updateReview(id: string, data: Partial<Review>): Promise<Review | undefined>;

  // Notifications
  getNotifications(userId: string): Promise<Notification[]>;

  // Collections
  getCollections(status?: string): Promise<CollectionWithArticles[]>;
  getCollection(id: string): Promise<CollectionWithArticles | undefined>;
  createCollection(collection: InsertCollection): Promise<Collection>;
  updateCollection(id: string, data: Partial<Collection>): Promise<Collection | undefined>;
  deleteCollection(id: string): Promise<void>;
  addArticleToCollection(collectionId: string, articleId: string, position?: number): Promise<void>;
  removeArticleFromCollection(collectionId: string, articleId: string): Promise<void>;
  getCollectionArticles(collectionId: string): Promise<ArticleWithDetails[]>;
  publishCollection(id: string): Promise<Collection | undefined>;
}

export class DatabaseStorage implements IStorage {
  // Categories
  async getCategories(): Promise<Category[]> {
    return await db.select().from(categories);
  }

  async createCategory(category: InsertCategory): Promise<Category> {
    const [newCategory] = await db.insert(categories).values(category).returning();
    return newCategory;
  }

  // Articles
  async getArticles(filters: { status?: string; search?: string; categoryId?: string; sort?: string }): Promise<ArticleWithDetails[]> {
    const conditions = [];
    
    if (filters.status && filters.status !== "all") {
      conditions.push(eq(articles.status, filters.status as ArticleStatus));
    }
    
    if (filters.categoryId && filters.categoryId !== "all") {
      conditions.push(eq(articles.categoryId, filters.categoryId));
    }

    if (filters.search && filters.search.trim() !== "") {
      const searchTerm = `%${filters.search.trim().toLowerCase()}%`;
      conditions.push(
        or(
          ilike(articles.title, searchTerm),
          ilike(articles.abstract, searchTerm)
        )
      );
    }

    let orderByClause;
    switch (filters.sort) {
      case "oldest":
        orderByClause = articles.submissionDate;
        break;
      case "views":
        orderByClause = desc(articles.viewsCount);
        break;
      case "newest":
      default:
        orderByClause = desc(articles.submissionDate);
        break;
    }

    const articlesList = await db.select().from(articles)
      .where(conditions.length > 0 ? and(...conditions) : undefined)
      .orderBy(orderByClause);

    return this.enrichArticles(articlesList);
  }

  async getAllArticles(): Promise<ArticleWithDetails[]> {
    const articlesList = await db.select().from(articles).orderBy(desc(articles.submissionDate));
    return this.enrichArticles(articlesList);
  }

  async getArticlesBySubmitter(submitterId: string): Promise<ArticleWithDetails[]> {
    const articlesList = await db.select().from(articles)
      .where(eq(articles.submitterId, submitterId))
      .orderBy(desc(articles.submissionDate));
    return this.enrichArticles(articlesList);
  }

  async getArticle(id: string): Promise<ArticleWithDetails | undefined> {
    const [article] = await db.select().from(articles).where(eq(articles.id, id));
    if (!article) return undefined;
    
    const [enriched] = await this.enrichArticles([article]);
    return enriched;
  }

  private async enrichArticles(articlesList: Article[]): Promise<ArticleWithDetails[]> {
    if (articlesList.length === 0) return [];

    const articleIds = articlesList.map(a => a.id);
    
    const [allAuthors, allCategories, allReviews] = await Promise.all([
      db.select().from(articleAuthors).where(
        inArray(articleAuthors.articleId, articleIds)
      ),
      db.select().from(categories),
      db.select().from(reviews).where(
        inArray(reviews.articleId, articleIds)
      ),
    ]);

    const categoriesMap = new Map(allCategories.map(c => [c.id, c]));

    return articlesList.map(article => ({
      ...article,
      category: article.categoryId ? categoriesMap.get(article.categoryId) || null : null,
      authors: allAuthors.filter(a => a.articleId === article.id).sort((a, b) => a.authorOrder - b.authorOrder),
      reviews: allReviews.filter(r => r.articleId === article.id),
    }));
  }

  async createArticle(article: InsertArticle, authors: InsertArticleAuthor[]): Promise<Article> {
    const doi = `10.12345/ilmiy-${Date.now()}`;
    
    const [newArticle] = await db.insert(articles).values({
      ...article,
      doi,
    }).returning();

    // Add authors
    if (authors && authors.length > 0) {
      await db.insert(articleAuthors).values(
        authors.map((author, idx) => ({
          ...author,
          articleId: newArticle.id,
          authorOrder: idx + 1,
        }))
      );
    }

    return newArticle;
  }

  async updateArticleStatus(id: string, status: ArticleStatus): Promise<Article | undefined> {
    const updates: Partial<Article> = { status };
    
    if (status === "published") {
      updates.publicationDate = new Date();
    }

    const [updated] = await db.update(articles)
      .set(updates)
      .where(eq(articles.id, id))
      .returning();
    
    return updated;
  }

  async incrementArticleViews(id: string): Promise<void> {
    await db.update(articles)
      .set({ viewsCount: sql`COALESCE(${articles.viewsCount}, 0) + 1` })
      .where(eq(articles.id, id));
  }

  // Reviews
  async getPendingReviews(reviewerId: string): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(and(
        eq(reviews.reviewerId, reviewerId),
        eq(reviews.isCompleted, false)
      ))
      .orderBy(reviews.deadline);
  }

  async getCompletedReviews(reviewerId: string): Promise<Review[]> {
    return await db.select().from(reviews)
      .where(and(
        eq(reviews.reviewerId, reviewerId),
        eq(reviews.isCompleted, true)
      ))
      .orderBy(desc(reviews.reviewDate));
  }

  async updateReview(id: string, data: Partial<Review>): Promise<Review | undefined> {
    const [updated] = await db.update(reviews)
      .set({
        ...data,
        reviewDate: new Date(),
      })
      .where(eq(reviews.id, id))
      .returning();
    return updated;
  }

  // Notifications
  async getNotifications(userId: string): Promise<Notification[]> {
    return await db.select().from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt))
      .limit(50);
  }

  // Collections
  async getCollections(status?: string): Promise<CollectionWithArticles[]> {
    let collectionsList;
    if (status && status !== "all") {
      collectionsList = await db.select().from(collections)
        .where(eq(collections.status, status as "draft" | "published"))
        .orderBy(desc(collections.createdAt));
    } else {
      collectionsList = await db.select().from(collections)
        .orderBy(desc(collections.createdAt));
    }

    const collectionsWithCounts = await Promise.all(
      collectionsList.map(async (collection) => {
        const articleLinks = await db.select().from(collectionArticles)
          .where(eq(collectionArticles.collectionId, collection.id));
        return {
          ...collection,
          articleCount: articleLinks.length,
        };
      })
    );

    return collectionsWithCounts;
  }

  async getCollection(id: string): Promise<CollectionWithArticles | undefined> {
    const [collection] = await db.select().from(collections).where(eq(collections.id, id));
    if (!collection) return undefined;

    const collectionArticlesList = await this.getCollectionArticles(id);
    return {
      ...collection,
      articles: collectionArticlesList,
      articleCount: collectionArticlesList.length,
    };
  }

  async createCollection(collection: InsertCollection): Promise<Collection> {
    const [newCollection] = await db.insert(collections).values(collection).returning();
    return newCollection;
  }

  async updateCollection(id: string, data: Partial<Collection>): Promise<Collection | undefined> {
    const [updated] = await db.update(collections)
      .set(data)
      .where(eq(collections.id, id))
      .returning();
    return updated;
  }

  async deleteCollection(id: string): Promise<void> {
    await db.delete(collections).where(eq(collections.id, id));
  }

  async addArticleToCollection(collectionId: string, articleId: string, position?: number): Promise<void> {
    const existing = await db.select().from(collectionArticles)
      .where(and(
        eq(collectionArticles.collectionId, collectionId),
        eq(collectionArticles.articleId, articleId)
      ));
    
    if (existing.length > 0) return;

    const currentArticles = await db.select().from(collectionArticles)
      .where(eq(collectionArticles.collectionId, collectionId));
    
    const nextPosition = position ?? currentArticles.length + 1;

    await db.insert(collectionArticles).values({
      collectionId,
      articleId,
      position: nextPosition,
    });
  }

  async removeArticleFromCollection(collectionId: string, articleId: string): Promise<void> {
    await db.delete(collectionArticles)
      .where(and(
        eq(collectionArticles.collectionId, collectionId),
        eq(collectionArticles.articleId, articleId)
      ));
  }

  async getCollectionArticles(collectionId: string): Promise<ArticleWithDetails[]> {
    const articleLinks = await db.select().from(collectionArticles)
      .where(eq(collectionArticles.collectionId, collectionId))
      .orderBy(collectionArticles.position);
    
    if (articleLinks.length === 0) return [];

    const articleIds = articleLinks.map(link => link.articleId);
    const articlesList = await db.select().from(articles)
      .where(inArray(articles.id, articleIds));
    
    const enrichedArticles = await this.enrichArticles(articlesList);
    
    return articleLinks.map(link => 
      enrichedArticles.find(a => a.id === link.articleId)!
    ).filter(Boolean);
  }

  async publishCollection(id: string): Promise<Collection | undefined> {
    const [updated] = await db.update(collections)
      .set({ 
        status: "published",
        publicationDate: new Date(),
      })
      .where(eq(collections.id, id))
      .returning();
    
    if (updated) {
      const articleLinks = await db.select().from(collectionArticles)
        .where(eq(collectionArticles.collectionId, id));
      
      const articleIds = articleLinks.map(link => link.articleId);
      if (articleIds.length > 0) {
        await db.update(articles)
          .set({ 
            status: "published",
            publicationDate: new Date(),
          })
          .where(inArray(articles.id, articleIds));
      }
    }

    return updated;
  }
}

export const storage = new DatabaseStorage();
