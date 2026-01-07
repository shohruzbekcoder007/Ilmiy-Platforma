import type { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import MemoryStore from "memorystore";
import bcrypt from "bcrypt";
import { db } from "./db";
import { users } from "@shared/schema";
import { eq } from "drizzle-orm";

const SALT_ROUNDS = 10;

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ilmiy.uz";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const MemStore = MemoryStore(session);

export interface AuthUser {
  id: string;
  email: string;
  fullName: string | null;
  isAdmin: boolean;
  isBlocked: boolean;
}

declare module "express-session" {
  interface SessionData {
    user?: AuthUser;
  }
}

export function setupSimpleAuth(app: Express) {
  app.use(
    session({
      secret: process.env.SESSION_SECRET || "ilmiy-maqolalar-secret-key",
      resave: false,
      saveUninitialized: false,
      store: new MemStore({
        checkPeriod: 86400000,
      }),
      cookie: {
        secure: false,
        httpOnly: true,
        maxAge: 24 * 60 * 60 * 1000,
      },
    })
  );
}

export function registerSimpleAuthRoutes(app: Express) {
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    const { email, password, fullName } = req.body;

    if (!email || !password || !fullName) {
      return res.status(400).json({ message: "Barcha maydonlar to'ldirilishi shart" });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: "Parol kamida 6 ta belgidan iborat bo'lishi kerak" });
    }

    try {
      const existingUser = await db.select().from(users).where(eq(users.email, email)).limit(1);
      if (existingUser.length > 0) {
        return res.status(400).json({ message: "Bu email allaqachon ro'yxatdan o'tgan" });
      }

      const hashedPassword = await bcrypt.hash(password, SALT_ROUNDS);
      
      const [newUser] = await db.insert(users).values({
        email,
        password: hashedPassword,
        fullName,
      }).returning();

      req.session.user = {
        id: newUser.id,
        email: newUser.email || "",
        fullName: newUser.fullName,
        isAdmin: newUser.isAdmin || false,
        isBlocked: newUser.isBlocked || false,
      };

      return res.json({
        id: newUser.id,
        email: newUser.email,
        fullName: newUser.fullName,
        isAdmin: newUser.isAdmin,
        isBlocked: newUser.isBlocked,
      });
    } catch (error) {
      console.error("Registration error:", error);
      return res.status(500).json({ message: "Ro'yxatdan o'tishda xatolik" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email va parol kiritilishi shart" });
    }

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      req.session.user = {
        id: "admin-1",
        email: ADMIN_EMAIL,
        fullName: "Admin",
        isAdmin: true,
        isBlocked: false,
      };
      return res.json({
        id: "admin-1",
        email: ADMIN_EMAIL,
        fullName: "Admin",
        isAdmin: true,
        isBlocked: false,
      });
    }

    try {
      const [user] = await db.select().from(users).where(eq(users.email, email)).limit(1);
      
      if (!user || !user.password) {
        return res.status(401).json({ message: "Email yoki parol noto'g'ri" });
      }

      const passwordValid = await bcrypt.compare(password, user.password);
      if (!passwordValid) {
        return res.status(401).json({ message: "Email yoki parol noto'g'ri" });
      }

      if (user.isBlocked) {
        return res.status(403).json({ message: "Sizning hisobingiz bloklangan" });
      }

      req.session.user = {
        id: user.id,
        email: user.email || "",
        fullName: user.fullName,
        isAdmin: user.isAdmin || false,
        isBlocked: user.isBlocked || false,
      };

      return res.json({
        id: user.id,
        email: user.email,
        fullName: user.fullName,
        isAdmin: user.isAdmin,
        isBlocked: user.isBlocked,
      });
    } catch (error) {
      console.error("Login error:", error);
      return res.status(500).json({ message: "Kirishda xatolik" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Chiqishda xatolik" });
      }
      res.json({ message: "Muvaffaqiyatli chiqdingiz" });
    });
  });

  app.get("/api/auth/user", (req: Request, res: Response) => {
    if (req.session.user) {
      return res.json(req.session.user);
    }
    return res.status(401).json({ message: "Tizimga kirilmagan" });
  });

  app.get("/api/admin/users", isAdmin, async (req: Request, res: Response) => {
    try {
      const allUsers = await db.select({
        id: users.id,
        email: users.email,
        fullName: users.fullName,
        isBlocked: users.isBlocked,
        createdAt: users.createdAt,
      }).from(users);
      return res.json(allUsers);
    } catch (error) {
      console.error("Get users error:", error);
      return res.status(500).json({ message: "Foydalanuvchilarni olishda xatolik" });
    }
  });

  app.patch("/api/admin/users/:id/block", isAdmin, async (req: Request, res: Response) => {
    const { id } = req.params;
    const { isBlocked } = req.body;

    try {
      const [updatedUser] = await db.update(users)
        .set({ isBlocked })
        .where(eq(users.id, id))
        .returning();

      if (!updatedUser) {
        return res.status(404).json({ message: "Foydalanuvchi topilmadi" });
      }

      return res.json({
        id: updatedUser.id,
        email: updatedUser.email,
        fullName: updatedUser.fullName,
        isBlocked: updatedUser.isBlocked,
      });
    } catch (error) {
      console.error("Block user error:", error);
      return res.status(500).json({ message: "Foydalanuvchini bloklashda xatolik" });
    }
  });
}

export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session.user?.isAdmin) {
    return next();
  }
  return res.status(403).json({ message: "Faqat admin uchun ruxsat berilgan" });
}

export function isLoggedIn(req: Request, res: Response, next: NextFunction) {
  if (req.session.user) {
    if (req.session.user.isBlocked) {
      return res.status(403).json({ message: "Sizning hisobingiz bloklangan" });
    }
    return next();
  }
  return res.status(401).json({ message: "Tizimga kiring" });
}
