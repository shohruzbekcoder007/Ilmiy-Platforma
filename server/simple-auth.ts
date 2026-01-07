import type { Express, Request, Response, NextFunction } from "express";
import session from "express-session";
import MemoryStore from "memorystore";

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || "admin@ilmiy.uz";
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "admin123";

const MemStore = MemoryStore(session);

export interface AuthUser {
  id: string;
  email: string;
  isAdmin: boolean;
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
  app.post("/api/auth/login", (req: Request, res: Response) => {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email va parol kiritilishi shart" });
    }

    if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
      req.session.user = {
        id: "admin-1",
        email: ADMIN_EMAIL,
        isAdmin: true,
      };
      return res.json({
        id: "admin-1",
        email: ADMIN_EMAIL,
        isAdmin: true,
      });
    }

    return res.status(401).json({ message: "Email yoki parol noto'g'ri" });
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
}

export function isAdmin(req: Request, res: Response, next: NextFunction) {
  if (req.session.user?.isAdmin) {
    return next();
  }
  return res.status(403).json({ message: "Faqat admin uchun ruxsat berilgan" });
}

export function isLoggedIn(req: Request, res: Response, next: NextFunction) {
  if (req.session.user) {
    return next();
  }
  return res.status(401).json({ message: "Tizimga kiring" });
}
