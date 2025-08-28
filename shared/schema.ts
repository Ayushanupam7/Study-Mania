import { sqliteTable, text, integer, boolean } from "drizzle-orm/sqlite-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// User table
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
  name: text("name").notNull(),
  appColor: text("app_color").default("blue"),
  isDarkMode: integer("is_dark_mode", { mode: "boolean" }).default(false),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
  name: true,
  appColor: true,
  isDarkMode: true,
});

// Subject table
export const subjects = sqliteTable("subjects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  description: text("description"),
  colorClass: text("color_class").default("border-blue-500"),
  totalStudyTime: integer("total_study_time").default(0),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
});

export const insertSubjectSchema = createInsertSchema(subjects).pick({
  name: true,
  description: true,
  colorClass: true,
  userId: true,
});

// Flashcard table
export const flashcards = sqliteTable("flashcards", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  question: text("question").notNull(),
  answer: text("answer").notNull(),
  subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
});

export const insertFlashcardSchema = createInsertSchema(flashcards).pick({
  question: true,
  answer: true,
  subjectId: true,
  userId: true,
});

// Planner Item table
export const plannerItems = sqliteTable("planner_items", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description"),
  date: text("date").notNull(), // SQLite doesn't have a native timestamp type
  isCompleted: integer("is_completed", { mode: "boolean" }).default(false),
  timerDuration: integer("timer_duration").default(0), // Timer duration in minutes
  subjectId: integer("subject_id").references(() => subjects.id, { onDelete: "set null" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
});

export const insertPlannerItemSchema = createInsertSchema(plannerItems).pick({
  title: true,
  description: true,
  date: true,
  isCompleted: true,
  subjectId: true,
  userId: true,
  timerDuration: true,
});

// Study Session table
export const studySessions = sqliteTable("study_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  subjectId: integer("subject_id").notNull().references(() => subjects.id, { onDelete: "cascade" }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: text("date").notNull(), // SQLite doesn't have a native timestamp type
  duration: integer("duration").notNull(),
  comments: text("comments"),
});

export const insertStudySessionSchema = createInsertSchema(studySessions).pick({
  subjectId: true,
  userId: true,
  date: true,
  duration: true,
  comments: true,
});

// Export types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertSubject = z.infer<typeof insertSubjectSchema>;
export type Subject = typeof subjects.$inferSelect;

export type InsertFlashcard = z.infer<typeof insertFlashcardSchema>;
export type Flashcard = typeof flashcards.$inferSelect;

export type InsertPlannerItem = z.infer<typeof insertPlannerItemSchema>;
export type PlannerItem = typeof plannerItems.$inferSelect;

export type InsertStudySession = z.infer<typeof insertStudySessionSchema>;
export type StudySession = typeof studySessions.$inferSelect;
