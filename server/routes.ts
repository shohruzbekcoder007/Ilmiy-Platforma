import type { Express } from "express";
import { createServer, type Server } from "http";
import { setupAuth, registerAuthRoutes, isAuthenticated } from "./replit_integrations/auth";
import { storage } from "./storage";
import { insertArticleSchema, insertReviewSchema } from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadDir = "./uploads";
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const upload = multer({
  storage: multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, uploadDir),
    filename: (_req, file, cb) => {
      const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1E9);
      cb(null, uniqueSuffix + path.extname(file.originalname));
    }
  }),
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
  fileFilter: (_req, file, cb) => {
    const allowedTypes = [".pdf", ".doc", ".docx"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowedTypes.includes(ext)) {
      cb(null, true);
    } else {
      cb(new Error("Faqat PDF, DOC, DOCX formatlar qabul qilinadi"));
    }
  }
});

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Setup authentication
  await setupAuth(app);
  registerAuthRoutes(app);

  // Categories
  app.get("/api/categories", async (_req, res) => {
    try {
      const categories = await storage.getCategories();
      res.json(categories);
    } catch (error) {
      res.status(500).json({ message: "Kategoriyalarni olishda xatolik" });
    }
  });

  // Get published articles (public)
  app.get("/api/articles", async (req, res) => {
    try {
      const { status, search, category, sort } = req.query;
      const articles = await storage.getArticles({
        status: status as string || "published",
        search: search as string,
        categoryId: category as string,
        sort: sort as string,
      });
      res.json(articles);
    } catch (error) {
      res.status(500).json({ message: "Maqolalarni olishda xatolik" });
    }
  });

  // Get all articles (editor only)
  app.get("/api/articles/all", isAuthenticated, async (_req, res) => {
    try {
      const articles = await storage.getAllArticles();
      res.json(articles);
    } catch (error) {
      res.status(500).json({ message: "Maqolalarni olishda xatolik" });
    }
  });

  // Get my articles
  app.get("/api/articles/my", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const articles = await storage.getArticlesBySubmitter(userId);
      res.json(articles);
    } catch (error) {
      res.status(500).json({ message: "Maqolalarni olishda xatolik" });
    }
  });

  // Get single article
  app.get("/api/articles/:id", async (req, res) => {
    try {
      const article = await storage.getArticle(req.params.id);
      if (!article) {
        return res.status(404).json({ message: "Maqola topilmadi" });
      }
      // Increment views
      await storage.incrementArticleViews(req.params.id);
      res.json(article);
    } catch (error) {
      res.status(500).json({ message: "Maqolani olishda xatolik" });
    }
  });

  // Submit article
  app.post("/api/articles", isAuthenticated, upload.single("file"), async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const { title, abstract, keywords, categoryId, authors } = req.body;
      
      const parsedKeywords = typeof keywords === "string" ? JSON.parse(keywords) : keywords;
      const parsedAuthors = typeof authors === "string" ? JSON.parse(authors) : authors;

      const article = await storage.createArticle({
        title,
        abstract,
        keywords: parsedKeywords,
        categoryId: categoryId || null,
        submitterId: userId,
        filePath: req.file?.path || null,
        fileName: req.file?.originalname || null,
        fileSize: req.file?.size || null,
        status: "submitted",
      }, parsedAuthors);

      res.status(201).json(article);
    } catch (error) {
      console.error("Error creating article:", error);
      res.status(500).json({ message: "Maqola yaratishda xatolik" });
    }
  });

  // Update article status
  app.patch("/api/articles/:id/status", isAuthenticated, async (req, res) => {
    try {
      const { status } = req.body;
      const article = await storage.updateArticleStatus(req.params.id, status);
      if (!article) {
        return res.status(404).json({ message: "Maqola topilmadi" });
      }
      res.json(article);
    } catch (error) {
      res.status(500).json({ message: "Statusni yangilashda xatolik" });
    }
  });

  // Get pending reviews for current user
  app.get("/api/reviews/pending", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviews = await storage.getPendingReviews(userId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Taqrizlarni olishda xatolik" });
    }
  });

  // Get completed reviews for current user
  app.get("/api/reviews/completed", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const reviews = await storage.getCompletedReviews(userId);
      res.json(reviews);
    } catch (error) {
      res.status(500).json({ message: "Taqrizlarni olishda xatolik" });
    }
  });

  // Submit review
  app.put("/api/reviews/:id", isAuthenticated, async (req, res) => {
    try {
      const review = await storage.updateReview(req.params.id, req.body);
      if (!review) {
        return res.status(404).json({ message: "Taqriz topilmadi" });
      }
      res.json(review);
    } catch (error) {
      res.status(500).json({ message: "Taqrizni yangilashda xatolik" });
    }
  });

  // Get notifications
  app.get("/api/notifications", isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      res.status(500).json({ message: "Bildirishnomalarni olishda xatolik" });
    }
  });

  return httpServer;
}
