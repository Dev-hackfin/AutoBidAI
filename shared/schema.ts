import { sql } from "drizzle-orm";
import { boolean, integer, numeric, pgEnum, pgTable, text, timestamp, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const orderTypeEnum = pgEnum("order_type", ["dine_in", "takeaway", "delivery"]);
export const orderStatusEnum = pgEnum("order_status", ["pending", "cooking", "ready", "delivered", "cancelled"]);
export const reservationStatusEnum = pgEnum("reservation_status", ["pending", "confirmed", "seated", "cancelled"]);
export const taskPriorityEnum = pgEnum("task_priority", ["low", "medium", "high"]);

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const categories = pgTable("categories", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull().unique(),
  color: text("color").notNull().default("#14b8a6"),
  active: boolean("active").notNull().default(true),
});

export const menuItems = pgTable("menu_items", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  categoryId: varchar("category_id").references(() => categories.id),
  name: text("name").notNull(),
  description: text("description"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull(),
  prepMinutes: integer("prep_minutes").notNull().default(15),
  available: boolean("available").notNull().default(true),
});

export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  phone: text("phone").notNull(),
  email: text("email"),
  tier: text("tier").notNull().default("Silver"),
  loyaltyPoints: integer("loyalty_points").notNull().default(0),
});

export const tables = pgTable("tables", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  label: text("label").notNull(),
  zone: text("zone").notNull(),
  capacity: integer("capacity").notNull(),
  status: text("status").notNull().default("Available"),
});

export const orders = pgTable("orders", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").references(() => customers.id),
  tableId: varchar("table_id").references(() => tables.id),
  type: orderTypeEnum("type").notNull().default("dine_in"),
  status: orderStatusEnum("status").notNull().default("pending"),
  total: numeric("total", { precision: 10, scale: 2 }).notNull().default("0"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
});

export const reservations = pgTable("reservations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerName: text("customer_name").notNull(),
  phone: text("phone").notNull(),
  guests: integer("guests").notNull(),
  reservationAt: timestamp("reservation_at").notNull(),
  status: reservationStatusEnum("status").notNull().default("pending"),
});

export const staff = pgTable("staff", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  role: text("role").notNull(),
  shift: text("shift").notNull().default("Morning"),
  salary: numeric("salary", { precision: 12, scale: 2 }).notNull().default("0"),
});

export const tasks = pgTable("tasks", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  description: text("description"),
  assignee: text("assignee"),
  priority: taskPriorityEnum("priority").notNull().default("medium"),
  dueDate: timestamp("due_date"),
  completed: boolean("completed").notNull().default(false),
});

export const insertUserSchema = createInsertSchema(users).pick({ username: true, password: true });
export const insertCategorySchema = createInsertSchema(categories).pick({ name: true, color: true, active: true });
export const insertMenuItemSchema = createInsertSchema(menuItems).pick({ categoryId: true, name: true, description: true, price: true, prepMinutes: true, available: true });
export const insertCustomerSchema = createInsertSchema(customers).pick({ name: true, phone: true, email: true, tier: true, loyaltyPoints: true });
export const insertOrderSchema = createInsertSchema(orders).pick({ customerId: true, tableId: true, type: true, status: true, total: true });
export const insertReservationSchema = createInsertSchema(reservations).pick({ customerName: true, phone: true, guests: true, reservationAt: true, status: true });
export const insertStaffSchema = createInsertSchema(staff).pick({ name: true, role: true, shift: true, salary: true });
export const insertTaskSchema = createInsertSchema(tasks).pick({ title: true, description: true, assignee: true, priority: true, dueDate: true, completed: true });

export type InsertUser = z.infer<typeof insertUserSchema>;
export type InsertCategory = z.infer<typeof insertCategorySchema>;
export type InsertMenuItem = z.infer<typeof insertMenuItemSchema>;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;
export type InsertOrder = z.infer<typeof insertOrderSchema>;
export type InsertReservation = z.infer<typeof insertReservationSchema>;
export type InsertStaff = z.infer<typeof insertStaffSchema>;
export type InsertTask = z.infer<typeof insertTaskSchema>;
export type User = typeof users.$inferSelect;
export type Category = typeof categories.$inferSelect;
export type MenuItem = typeof menuItems.$inferSelect;
export type Customer = typeof customers.$inferSelect;
export type Order = typeof orders.$inferSelect;
export type Reservation = typeof reservations.$inferSelect;
export type Staff = typeof staff.$inferSelect;
export type Task = typeof tasks.$inferSelect;
