import express from "express";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { storage } from "./storage";

declare module "express-session" {
  interface SessionData {
    userId: string;
    email: string;
  }
}

const router = express.Router();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
  fullName: z.string().min(2),
  phone: z.string().optional(),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/auth/register", async (req, res) => {
  try {
    const data = registerSchema.parse(req.body);
    
    const existingProfile = await storage.getProfileByEmail(data.email);
    if (existingProfile) {
      return res.status(400).json({ error: "Email already registered" });
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const userId = crypto.randomUUID();
    
    const profile = await storage.createProfile({
      id: userId,
      email: data.email,
      fullName: data.fullName,
      phone: data.phone,
    });

    await storage.createUserRole({
      userId: profile.id,
      role: "user",
    });

    (req.session as any).userId = profile.id;
    (req.session as any).email = profile.email!;

    res.json({ user: profile });
  } catch (error: any) {
    console.error("Registration error:", error);
    res.status(400).json({ error: error.message || "Registration failed" });
  }
});

router.post("/auth/login", async (req, res) => {
  try {
    const data = loginSchema.parse(req.body);
    
    const profile = await storage.getProfileByEmail(data.email);
    if (!profile) {
      return res.status(401).json({ error: "Invalid credentials" });
    }

    (req.session as any).userId = profile.id;
    (req.session as any).email = profile.email!;

    const userRole = await storage.getUserRole(profile.id);

    res.json({ 
      user: profile,
      role: userRole?.role || "user",
    });
  } catch (error: any) {
    console.error("Login error:", error);
    res.status(400).json({ error: error.message || "Login failed" });
  }
});

router.post("/auth/logout", (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: "Logout failed" });
    }
    res.json({ success: true });
  });
});

router.get("/auth/session", async (req, res) => {
  const userId = (req.session as any).userId;
  if (!userId) {
    return res.json({ user: null });
  }

  try {
    const profile = await storage.getProfile(userId);
    if (!profile) {
      req.session.destroy(() => {});
      return res.json({ user: null });
    }

    const userRole = await storage.getUserRole(profile.id);

    res.json({ 
      user: profile,
      role: userRole?.role || "user",
    });
  } catch (error) {
    console.error("Session error:", error);
    res.json({ user: null });
  }
});

export default router;
