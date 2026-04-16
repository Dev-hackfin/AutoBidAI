import type { Express } from "express";
import { createServer, type Server } from "http";
import {
  insertCategorySchema,
  insertCustomerSchema,
  insertMenuItemSchema,
  insertOrderSchema,
  insertReservationSchema,
  insertStaffSchema,
  insertTaskSchema,
} from "@shared/schema";
import { storage } from "./storage";
import { hasDatabase } from "./db";

const MODULES = [
  "Command Center", "POS Terminal", "Kitchen Display System", "Order Ledger", "Menu Management", "CRM", "Inventory Hub", "Floor Topology",
  "Reservations", "HRM Center", "Vault", "Marketing Suite", "Task Management", "Strategic BI", "Partner Dashboard", "Data Terminal",
  "Role Management", "Access Control", "System Settings", "Domain Management", "Social Media Integration",
];

export async function registerRoutes(app: Express): Promise<Server> {
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", database: hasDatabase ? "postgres" : "memory" });
  });

  app.post("/api/bootstrap/seed", async (_req, res) => {
    const metrics = await storage.seedDemoData();
    res.json({ seeded: true, metrics });
  });

  app.get("/api/bootstrap", async (_req, res) => {
    const metrics = await storage.getDashboard();
    res.json({
      appName: "Restaurant ERP V3.5 BI Enterprise",
      modules: MODULES,
      metrics,
      endpoints: [
        "/api/menu/categories",
        "/api/menu/items",
        "/api/customers",
        "/api/orders",
        "/api/reservations",
        "/api/staff",
        "/api/tasks",
      ],
    });
  });

  app.get("/api/menu/categories", async (_req, res) => res.json(await storage.listCategories()));
  app.post("/api/menu/categories", async (req, res) => {
    const parsed = insertCategorySchema.parse(req.body);
    res.status(201).json(await storage.createCategory(parsed));
  });

  app.get("/api/menu/items", async (_req, res) => res.json(await storage.listMenuItems()));
  app.post("/api/menu/items", async (req, res) => {
    const parsed = insertMenuItemSchema.parse(req.body);
    res.status(201).json(await storage.createMenuItem(parsed));
  });

  app.get("/api/customers", async (_req, res) => res.json(await storage.listCustomers()));
  app.post("/api/customers", async (req, res) => {
    const parsed = insertCustomerSchema.parse(req.body);
    res.status(201).json(await storage.createCustomer(parsed));
  });

  app.get("/api/orders", async (_req, res) => res.json(await storage.listOrders()));
  app.post("/api/orders", async (req, res) => {
    const parsed = insertOrderSchema.parse(req.body);
    res.status(201).json(await storage.createOrder(parsed));
  });

  app.get("/api/reservations", async (_req, res) => res.json(await storage.listReservations()));
  app.post("/api/reservations", async (req, res) => {
    const parsed = insertReservationSchema.parse(req.body);
    res.status(201).json(await storage.createReservation(parsed));
  });

  app.get("/api/staff", async (_req, res) => res.json(await storage.listStaff()));
  app.post("/api/staff", async (req, res) => {
    const parsed = insertStaffSchema.parse(req.body);
    res.status(201).json(await storage.createStaff(parsed));
  });

  app.get("/api/tasks", async (_req, res) => res.json(await storage.listTasks()));
  app.post("/api/tasks", async (req, res) => {
    const parsed = insertTaskSchema.parse(req.body);
    res.status(201).json(await storage.createTask(parsed));
  });

  return createServer(app);
}
