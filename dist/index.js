var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// vite.config.ts
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import themePlugin from "@replit/vite-plugin-shadcn-theme-json";
import path, { dirname } from "path";
import runtimeErrorOverlay from "@replit/vite-plugin-runtime-error-modal";
import { fileURLToPath } from "url";
var __filename, __dirname, vite_config_default;
var init_vite_config = __esm({
  async "vite.config.ts"() {
    "use strict";
    __filename = fileURLToPath(import.meta.url);
    __dirname = dirname(__filename);
    vite_config_default = defineConfig({
      plugins: [
        react(),
        runtimeErrorOverlay(),
        themePlugin(),
        ...process.env.NODE_ENV !== "production" && process.env.REPL_ID !== void 0 ? [
          await import("@replit/vite-plugin-cartographer").then(
            (m) => m.cartographer()
          )
        ] : []
      ],
      resolve: {
        alias: {
          "@": path.resolve(__dirname, "client", "src"),
          "@shared": path.resolve(__dirname, "shared"),
          "@assets": path.resolve(__dirname, "attached_assets")
        }
      },
      root: path.resolve(__dirname, "client"),
      build: {
        outDir: path.resolve(__dirname, "dist/public"),
        emptyOutDir: true
      }
    });
  }
});

// server/vite.ts
import express from "express";
import fs from "fs";
import path2, { dirname as dirname2 } from "path";
import { fileURLToPath as fileURLToPath2 } from "url";
import { createServer as createViteServer, createLogger } from "vite";
import { nanoid } from "nanoid";
function log(message, source = "express") {
  const formattedTime = (/* @__PURE__ */ new Date()).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
    hour12: true
  });
  console.log(`${formattedTime} [${source}] ${message}`);
}
async function setupVite(app2, server) {
  const serverOptions = {
    middlewareMode: true,
    hmr: { server },
    allowedHosts: true
  };
  const vite = await createViteServer({
    ...vite_config_default,
    configFile: false,
    customLogger: {
      ...viteLogger,
      error: (msg, options) => {
        viteLogger.error(msg, options);
        process.exit(1);
      }
    },
    server: serverOptions,
    appType: "custom"
  });
  app2.use(vite.middlewares);
  app2.use("*", async (req, res, next) => {
    const url = req.originalUrl;
    try {
      const clientTemplate = path2.resolve(
        __dirname2,
        "..",
        "client",
        "index.html"
      );
      let template = await fs.promises.readFile(clientTemplate, "utf-8");
      template = template.replace(
        `src="/src/main.tsx"`,
        `src="/src/main.tsx?v=${nanoid()}"`
      );
      const page = await vite.transformIndexHtml(url, template);
      res.status(200).set({ "Content-Type": "text/html" }).end(page);
    } catch (e) {
      vite.ssrFixStacktrace(e);
      next(e);
    }
  });
}
function serveStatic(app2) {
  const distPath = path2.resolve(__dirname2, "public");
  if (!fs.existsSync(distPath)) {
    throw new Error(
      `Could not find the build directory: ${distPath}, make sure to build the client first`
    );
  }
  app2.use(express.static(distPath));
  app2.use("*", (_req, res) => {
    res.sendFile(path2.resolve(distPath, "index.html"));
  });
}
var __filename2, __dirname2, viteLogger;
var init_vite = __esm({
  async "server/vite.ts"() {
    "use strict";
    await init_vite_config();
    __filename2 = fileURLToPath2(import.meta.url);
    __dirname2 = dirname2(__filename2);
    viteLogger = createLogger();
  }
});

// shared/schema.ts
var schema_exports = {};
__export(schema_exports, {
  flashcards: () => flashcards,
  insertFlashcardSchema: () => insertFlashcardSchema,
  insertPlannerItemSchema: () => insertPlannerItemSchema,
  insertStudySessionSchema: () => insertStudySessionSchema,
  insertSubjectSchema: () => insertSubjectSchema,
  insertUserSchema: () => insertUserSchema,
  plannerItems: () => plannerItems,
  studySessions: () => studySessions,
  subjects: () => subjects,
  users: () => users
});
import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
var users, insertUserSchema, subjects, insertSubjectSchema, flashcards, insertFlashcardSchema, plannerItems, insertPlannerItemSchema, studySessions, insertStudySessionSchema;
var init_schema = __esm({
  "shared/schema.ts"() {
    "use strict";
    users = sqliteTable("users", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      username: text("username").notNull().unique(),
      password: text("password").notNull(),
      name: text("name").notNull(),
      appColor: text("app_color").default("blue"),
      isDarkMode: integer("is_dark_mode", { mode: "boolean" }).default(false)
    });
    insertUserSchema = createInsertSchema(users).pick({
      username: true,
      password: true,
      name: true,
      appColor: true,
      isDarkMode: true
    });
    subjects = sqliteTable("subjects", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      name: text("name").notNull(),
      description: text("description"),
      colorClass: text("color_class").default("border-blue-500"),
      totalStudyTime: integer("total_study_time").default(0),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" })
    });
    insertSubjectSchema = createInsertSchema(subjects).pick({
      name: true,
      description: true,
      colorClass: true,
      userId: true
    });
    flashcards = sqliteTable("flashcards", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      question: text("question").notNull(),
      answer: text("answer").notNull(),
      subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" })
    });
    insertFlashcardSchema = createInsertSchema(flashcards).pick({
      question: true,
      answer: true,
      subjectId: true,
      userId: true
    });
    plannerItems = sqliteTable("planner_items", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      title: text("title").notNull(),
      description: text("description"),
      date: text("date").notNull(),
      // SQLite doesn't have a native timestamp type
      isCompleted: integer("is_completed", { mode: "boolean" }).default(false),
      timerDuration: integer("timer_duration").default(0),
      // Timer duration in minutes
      subjectId: integer("subject_id").references(() => subjects.id, { onDelete: "set null" }),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" })
    });
    insertPlannerItemSchema = createInsertSchema(plannerItems).pick({
      title: true,
      description: true,
      date: true,
      isCompleted: true,
      subjectId: true,
      userId: true,
      timerDuration: true
    });
    studySessions = sqliteTable("study_sessions", {
      id: integer("id").primaryKey({ autoIncrement: true }),
      subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
      userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
      date: text("date").notNull(),
      // SQLite doesn't have a native timestamp type
      duration: integer("duration").notNull(),
      comments: text("comments")
    });
    insertStudySessionSchema = createInsertSchema(studySessions).pick({
      subjectId: true,
      userId: true,
      date: true,
      duration: true,
      comments: true
    });
  }
});

// server/migrate.ts
var migrate_exports = {};
__export(migrate_exports, {
  main: () => main
});
import { eq } from "drizzle-orm";
async function copyData() {
  try {
    const existingUser = await db.select().from(users).where(eq(users.username, "defaultuser")).limit(1);
    if (existingUser.length === 0) {
      log("Creating default user...");
      const [user] = await db.insert(users).values({
        username: "defaultuser",
        password: "password123",
        // In a real app, this would be hashed
        name: "Student",
        appColor: "#4f46e5",
        isDarkMode: false
      }).returning();
      log("Creating default subjects...");
      const [mathSubject] = await db.insert(subjects).values({
        name: "Mathematics",
        description: "Algebra, Calculus, and Geometry",
        colorClass: "blue",
        totalStudyTime: 7200,
        // 2 hours in seconds
        userId: user.id
      }).returning();
      const [physicsSubject] = await db.insert(subjects).values({
        name: "Physics",
        description: "Mechanics, Thermodynamics, and Electromagnetism",
        colorClass: "green",
        totalStudyTime: 3600,
        // 1 hour in seconds
        userId: user.id
      }).returning();
      const [csSubject] = await db.insert(subjects).values({
        name: "Computer Science",
        description: "Programming, Algorithms, and Data Structures",
        colorClass: "purple",
        totalStudyTime: 5400,
        // 1.5 hours in seconds
        userId: user.id
      }).returning();
      log("Creating default flashcards...");
      await db.insert(flashcards).values([
        {
          question: "What is the quadratic formula?",
          answer: "x = (-b \xB1 \u221A(b\xB2 - 4ac)) / 2a",
          subjectId: mathSubject.id,
          userId: user.id
        },
        {
          question: "What is Newton's second law of motion?",
          answer: "F = ma (Force equals mass times acceleration)",
          subjectId: physicsSubject.id,
          userId: user.id
        }
      ]);
      log("Creating default planner items...");
      const tomorrow = new Date((/* @__PURE__ */ new Date()).setDate((/* @__PURE__ */ new Date()).getDate() + 1)).toISOString();
      const threeDaysFromNow = new Date((/* @__PURE__ */ new Date()).setDate((/* @__PURE__ */ new Date()).getDate() + 3)).toISOString();
      await db.insert(plannerItems).values([
        {
          title: "Complete Math Homework",
          description: "Exercises 1-10 from Chapter 5",
          date: tomorrow,
          // Store as ISO string for SQLite
          isCompleted: false,
          subjectId: mathSubject.id,
          userId: user.id
        },
        {
          title: "Physics Lab Report",
          description: "Write up results from the pendulum experiment",
          date: threeDaysFromNow,
          // Store as ISO string for SQLite
          isCompleted: false,
          subjectId: physicsSubject.id,
          userId: user.id
        }
      ]);
      log("Creating default study sessions...");
      const yesterday = new Date((/* @__PURE__ */ new Date()).setDate((/* @__PURE__ */ new Date()).getDate() - 1)).toISOString();
      await db.insert(studySessions).values([
        {
          subjectId: mathSubject.id,
          userId: user.id,
          date: yesterday,
          // Store as ISO string for SQLite
          duration: 3600,
          // 1 hour in seconds
          comments: "Reviewed calculus concepts"
        }
      ]);
      log("Default data created successfully!");
      return true;
    } else {
      log("Default data already exists. Skipping initialization.");
      return true;
    }
  } catch (error) {
    console.error("Error creating default data:", error);
    return false;
  }
}
async function main() {
  log("Checking database...");
  try {
    const result = await copyData();
    return result;
  } catch (error) {
    console.error("Error initializing database:", error);
    return false;
  }
  sqlite.exec("ALTER TABLE planner_items ADD COLUMN timer_duration INTEGER DEFAULT 0;");
}
var init_migrate = __esm({
  async "server/migrate.ts"() {
    "use strict";
    init_db();
    init_schema();
    await init_vite();
  }
});

// server/db.ts
import { drizzle } from "drizzle-orm/better-sqlite3";
import Database from "better-sqlite3";
async function initializeDatabase() {
  try {
    console.log("Testing database connection...");
    sqlite2.prepare("SELECT 1").get();
    console.log("Database connection successful.");
    const { main: main2 } = await init_migrate().then(() => migrate_exports);
    const result = await main2();
    return result;
  } catch (error) {
    console.error("Database initialization error:", error);
    throw error;
  }
}
var sqlite2, db;
var init_db = __esm({
  "server/db.ts"() {
    "use strict";
    init_schema();
    sqlite2 = new Database("sqlite.db");
    db = drizzle(sqlite2, { schema: schema_exports });
  }
});

// server/index.ts
import express2 from "express";

// server/routes.ts
import { Server } from "http";

// server/api/study-time.ts
import { startOfDay, endOfDay, startOfWeek, endOfWeek, startOfMonth, endOfMonth, startOfYear, endOfYear } from "date-fns";
async function getStudyTimeData(view, storage) {
  const now = /* @__PURE__ */ new Date();
  let start;
  let end;
  switch (view) {
    case "daily":
      start = startOfWeek(now);
      end = endOfWeek(now);
      break;
    case "weekly":
      start = startOfMonth(now);
      end = endOfMonth(now);
      break;
    case "monthly":
      start = startOfMonth(now);
      end = endOfMonth(now);
      break;
    case "yearly":
      start = startOfYear(now);
      end = endOfYear(now);
      break;
    default:
      start = startOfDay(now);
      end = endOfDay(now);
  }
  const sessions = await storage.getStudySessions();
  const filteredSessions = sessions.filter((session) => {
    const sessionDate = new Date(session.date);
    return sessionDate >= start && sessionDate <= end;
  });
  const groupedData = filteredSessions.reduce((acc, session) => {
    const date = startOfDay(new Date(session.date)).toISOString();
    const existingEntry = acc.find((entry) => entry.date === date);
    if (existingEntry) {
      existingEntry.duration += session.duration;
    } else {
      acc.push({ date, duration: session.duration });
    }
    return acc;
  }, []);
  return groupedData.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
}

// server/routes.ts
async function registerRoutes(app2) {
  const server = new Server(app2);
  app2.get("/api/user", async (req, res) => {
    try {
      const user = await storageImplementation.getUser(1);
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ error: "Failed to fetch user" });
    }
  });
  app2.get("/api/subjects", async (req, res) => {
    try {
      const subjects2 = await storageImplementation.getSubjects();
      res.json(subjects2);
    } catch (error) {
      console.error("Error fetching subjects:", error);
      res.status(500).json({ error: "Failed to fetch subjects" });
    }
  });
  app2.post("/api/subjects", async (req, res) => {
    try {
      const subject = await storageImplementation.createSubject(req.body);
      res.status(201).json(subject);
    } catch (error) {
      console.error("Error creating subject:", error);
      res.status(500).json({ error: "Failed to create subject" });
    }
  });
  app2.patch("/api/subjects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const subject = await storageImplementation.updateSubject(id, req.body);
      if (!subject) {
        return res.status(404).json({ error: "Subject not found" });
      }
      res.json(subject);
    } catch (error) {
      console.error("Error updating subject:", error);
      res.status(500).json({ error: "Failed to update subject" });
    }
  });
  app2.delete("/api/subjects/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storageImplementation.deleteSubject(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting subject:", error);
      res.status(500).json({ error: "Failed to delete subject" });
    }
  });
  app2.get("/api/flashcards", async (req, res) => {
    try {
      const flashcards2 = await storageImplementation.getFlashcards();
      res.json(flashcards2);
    } catch (error) {
      console.error("Error fetching flashcards:", error);
      res.status(500).json({ error: "Failed to fetch flashcards" });
    }
  });
  app2.get("/api/subjects/:id/flashcards", async (req, res) => {
    try {
      const subjectId = parseInt(req.params.id);
      const flashcards2 = await storageImplementation.getFlashcardsBySubject(subjectId);
      res.json(flashcards2);
    } catch (error) {
      console.error("Error fetching flashcards by subject:", error);
      res.status(500).json({ error: "Failed to fetch flashcards" });
    }
  });
  app2.post("/api/flashcards", async (req, res) => {
    try {
      const flashcard = await storageImplementation.createFlashcard(req.body);
      res.status(201).json(flashcard);
    } catch (error) {
      console.error("Error creating flashcard:", error);
      res.status(500).json({ error: "Failed to create flashcard" });
    }
  });
  app2.patch("/api/flashcards/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const flashcard = await storageImplementation.updateFlashcard(id, req.body);
      if (!flashcard) {
        return res.status(404).json({ error: "Flashcard not found" });
      }
      res.json(flashcard);
    } catch (error) {
      console.error("Error updating flashcard:", error);
      res.status(500).json({ error: "Failed to update flashcard" });
    }
  });
  app2.delete("/api/flashcards/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storageImplementation.deleteFlashcard(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting flashcard:", error);
      res.status(500).json({ error: "Failed to delete flashcard" });
    }
  });
  app2.get("/api/planner", async (req, res) => {
    try {
      const plannerItems2 = await storageImplementation.getPlannerItems();
      res.json(plannerItems2);
    } catch (error) {
      console.error("Error fetching planner items:", error);
      res.status(500).json({ error: "Failed to fetch planner items" });
    }
  });
  app2.get("/api/planner/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const plannerItem = await storageImplementation.getPlannerItem(id);
      if (!plannerItem) {
        return res.status(404).json({ error: "Planner item not found" });
      }
      res.json(plannerItem);
    } catch (error) {
      console.error("Error fetching planner item:", error);
      res.status(500).json({ error: "Failed to fetch planner item" });
    }
  });
  app2.post("/api/planner", async (req, res) => {
    try {
      const plannerItem = await storageImplementation.createPlannerItem(req.body);
      res.status(201).json(plannerItem);
    } catch (error) {
      console.error("Error creating planner item:", error);
      res.status(500).json({ error: "Failed to create planner item" });
    }
  });
  app2.patch("/api/planner/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      const plannerItem = await storageImplementation.updatePlannerItem(id, req.body);
      if (!plannerItem) {
        return res.status(404).json({ error: "Planner item not found" });
      }
      res.json(plannerItem);
    } catch (error) {
      console.error("Error updating planner item:", error);
      res.status(500).json({ error: "Failed to update planner item" });
    }
  });
  app2.delete("/api/planner/:id", async (req, res) => {
    try {
      const id = parseInt(req.params.id);
      await storageImplementation.deletePlannerItem(id);
      res.status(204).send();
    } catch (error) {
      console.error("Error deleting planner item:", error);
      res.status(500).json({ error: "Failed to delete planner item" });
    }
  });
  app2.get("/api/study-sessions", async (req, res) => {
    try {
      const studySessions2 = await storageImplementation.getStudySessions();
      res.json(studySessions2);
    } catch (error) {
      console.error("Error fetching study sessions:", error);
      res.status(500).json({ error: "Failed to fetch study sessions" });
    }
  });
  app2.post("/api/study-sessions", async (req, res) => {
    try {
      const studySession = await storageImplementation.createStudySession(req.body);
      res.status(201).json(studySession);
    } catch (error) {
      console.error("Error creating study session:", error);
      res.status(500).json({ error: "Failed to create study session" });
    }
  });
  app2.get("/api/study-time/:view", async (req, res) => {
    try {
      const view = req.params.view;
      const data = await getStudyTimeData(view, storageImplementation);
      res.json(data);
    } catch (error) {
      console.error("Error fetching study time data:", error);
      res.status(500).json({ error: "Failed to fetch study time data" });
    }
  });
  return server;
}

// server/index.ts
await init_vite();
init_db();

// server/DatabaseStorage.ts
init_db();
init_schema();
import { eq as eq2, desc } from "drizzle-orm";
var DatabaseStorage = class {
  // User operations
  async getUser(id) {
    const results = await db.select().from(users).where(eq2(users.id, id));
    return results[0];
  }
  async getUserByUsername(username) {
    const results = await db.select().from(users).where(eq2(users.username, username));
    return results[0];
  }
  async createUser(user) {
    const results = await db.insert(users).values(user).returning();
    return results[0];
  }
  async updateUser(id, userData) {
    const results = await db.update(users).set(userData).where(eq2(users.id, id)).returning();
    return results[0];
  }
  async getDefaultUser() {
    const results = await db.select().from(users).limit(1);
    return results[0];
  }
  // Subject operations
  async getSubjects() {
    return await db.select().from(subjects).orderBy(subjects.name);
  }
  async getSubject(id) {
    const results = await db.select().from(subjects).where(eq2(subjects.id, id));
    return results[0];
  }
  async createSubject(subject) {
    const results = await db.insert(subjects).values(subject).returning();
    return results[0];
  }
  async updateSubject(id, subjectData) {
    const results = await db.update(subjects).set(subjectData).where(eq2(subjects.id, id)).returning();
    return results[0];
  }
  async deleteSubject(id) {
    await db.delete(subjects).where(eq2(subjects.id, id));
  }
  async incrementSubjectStudyTime(id, duration) {
    const subject = await this.getSubject(id);
    if (!subject) return void 0;
    const updatedSubject = await this.updateSubject(id, {
      totalStudyTime: (subject.totalStudyTime || 0) + duration
    });
    return updatedSubject;
  }
  // Flashcard operations
  async getFlashcards() {
    return await db.select().from(flashcards);
  }
  async getFlashcard(id) {
    const results = await db.select().from(flashcards).where(eq2(flashcards.id, id));
    return results[0];
  }
  async getFlashcardsBySubject(subjectId) {
    return await db.select().from(flashcards).where(eq2(flashcards.subjectId, subjectId));
  }
  async createFlashcard(flashcard) {
    const results = await db.insert(flashcards).values(flashcard).returning();
    return results[0];
  }
  async updateFlashcard(id, flashcardData) {
    const results = await db.update(flashcards).set(flashcardData).where(eq2(flashcards.id, id)).returning();
    return results[0];
  }
  async deleteFlashcard(id) {
    await db.delete(flashcards).where(eq2(flashcards.id, id));
  }
  // Planner Item operations
  async getPlannerItems() {
    return await db.select().from(plannerItems);
  }
  async getPlannerItem(id) {
    const results = await db.select().from(plannerItems).where(eq2(plannerItems.id, id));
    return results[0];
  }
  async getPlannerItemsByDate(date) {
    const items = await this.getPlannerItems();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    return items.filter((item) => {
      const itemDate = new Date(item.date);
      itemDate.setHours(0, 0, 0, 0);
      return itemDate.getTime() === targetDate.getTime();
    });
  }
  async createPlannerItem(plannerItem) {
    const results = await db.insert(plannerItems).values(plannerItem).returning();
    return results[0];
  }
  async updatePlannerItem(id, plannerItemData) {
    const results = await db.update(plannerItems).set(plannerItemData).where(eq2(plannerItems.id, id)).returning();
    return results[0];
  }
  async deletePlannerItem(id) {
    await db.delete(plannerItems).where(eq2(plannerItems.id, id));
  }
  // Study Session operations
  async getStudySessions() {
    return await db.select().from(studySessions).orderBy(desc(studySessions.date));
  }
  async getStudySession(id) {
    const results = await db.select().from(studySessions).where(eq2(studySessions.id, id));
    return results[0];
  }
  async getStudySessionsBySubject(subjectId) {
    return await db.select().from(studySessions).where(eq2(studySessions.subjectId, subjectId)).orderBy(desc(studySessions.date));
  }
  async getStudySessionsByDate(date) {
    const sessions = await this.getStudySessions();
    const targetDate = new Date(date);
    targetDate.setHours(0, 0, 0, 0);
    return sessions.filter((session) => {
      const sessionDate = new Date(session.startTime);
      sessionDate.setHours(0, 0, 0, 0);
      return sessionDate.getTime() === targetDate.getTime();
    });
  }
  async createStudySession(studySession) {
    const results = await db.insert(studySessions).values(studySession).returning();
    return results[0];
  }
  async updateStudySession(id, studySessionData) {
    const results = await db.update(studySessions).set(studySessionData).where(eq2(studySessions.id, id)).returning();
    return results[0];
  }
  async deleteStudySession(id) {
    await db.delete(studySessions).where(eq2(studySessions.id, id));
  }
};

// server/index.ts
import dotenv from "dotenv";
dotenv.config();
var storageImplementation = new DatabaseStorage();
log("Using SQLite storage implementation with DatabaseStorage");
log(`Storage implementation type: ${storageImplementation.constructor.name}`);
var app = express2();
app.use(express2.json());
app.use(express2.urlencoded({ extended: false }));
app.use((req, res, next) => {
  const start = Date.now();
  const path3 = req.path;
  let capturedJsonResponse = void 0;
  const originalResJson = res.json;
  res.json = function(bodyJson, ...args) {
    capturedJsonResponse = bodyJson;
    return originalResJson.apply(res, [bodyJson, ...args]);
  };
  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path3.startsWith("/api")) {
      let logLine = `${req.method} ${path3} ${res.statusCode} in ${duration}ms`;
      if (capturedJsonResponse) {
        logLine += ` :: ${JSON.stringify(capturedJsonResponse)}`;
      }
      if (logLine.length > 80) {
        logLine = logLine.slice(0, 79) + "\u2026";
      }
      log(logLine);
    }
  });
  next();
});
(async () => {
  try {
    const dbInitialized = await initializeDatabase();
    if (!dbInitialized) {
      log("WARNING: Database initialization failed, but continuing with DatabaseStorage.");
    }
  } catch (error) {
    log("ERROR: Database initialization failed, but continuing with DatabaseStorage:", error);
  }
  const server = await registerRoutes(app);
  app.use((err, _req, res, _next) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
    throw err;
  });
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }
  const port = 3e3;
  server.listen(port, "127.0.0.1", () => {
    log(`serving on port ${port}`);
  });
})();
export {
  storageImplementation as storage
};
