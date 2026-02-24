import {
  type Category,
  type Customer,
  type InsertCategory,
  type InsertCustomer,
  type InsertMenuItem,
  type InsertOrder,
  type InsertReservation,
  type InsertStaff,
  type InsertTask,
  type InsertUser,
  type MenuItem,
  type Order,
  type Reservation,
  type Staff,
  type Task,
  type User,
  categories,
  customers,
  menuItems,
  orders,
  reservations,
  staff,
  tasks,
  users,
} from "@shared/schema";
import { randomUUID } from "crypto";
import { desc, eq } from "drizzle-orm";
import { db, hasDatabase } from "./db";

type DashboardMetrics = {
  categories: number;
  menuItems: number;
  customers: number;
  orders: number;
  reservations: number;
  staff: number;
  tasks: number;
};

export interface IStorage {
  getDashboard(): Promise<DashboardMetrics>;
  seedDemoData(): Promise<DashboardMetrics>;
  listCategories(): Promise<Category[]>;
  createCategory(input: InsertCategory): Promise<Category>;
  listMenuItems(): Promise<MenuItem[]>;
  createMenuItem(input: InsertMenuItem): Promise<MenuItem>;
  listCustomers(): Promise<Customer[]>;
  createCustomer(input: InsertCustomer): Promise<Customer>;
  listOrders(): Promise<Order[]>;
  createOrder(input: InsertOrder): Promise<Order>;
  listReservations(): Promise<Reservation[]>;
  createReservation(input: InsertReservation): Promise<Reservation>;
  listStaff(): Promise<Staff[]>;
  createStaff(input: InsertStaff): Promise<Staff>;
  listTasks(): Promise<Task[]>;
  createTask(input: InsertTask): Promise<Task>;
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
}

class MemStorage implements IStorage {
  private users = new Map<string, User>();
  private categoryRows: Category[] = [];
  private menuRows: MenuItem[] = [];
  private customerRows: Customer[] = [];
  private orderRows: Order[] = [];
  private reservationRows: Reservation[] = [];
  private staffRows: Staff[] = [];
  private taskRows: Task[] = [];

  constructor() {
    void this.seedDemoData();
  }

  async getDashboard(): Promise<DashboardMetrics> {
    return {
      categories: this.categoryRows.length,
      menuItems: this.menuRows.length,
      customers: this.customerRows.length,
      orders: this.orderRows.length,
      reservations: this.reservationRows.length,
      staff: this.staffRows.length,
      tasks: this.taskRows.length,
    };
  }

  async seedDemoData(): Promise<DashboardMetrics> {
    if (this.categoryRows.length > 0) {
      return this.getDashboard();
    }

    const mains: Category = { id: randomUUID(), name: "Main Course", color: "#14b8a6", active: true };
    const beverages: Category = { id: randomUUID(), name: "Beverages", color: "#3b82f6", active: true };
    this.categoryRows.push(mains, beverages);

    this.menuRows.push(
      {
        id: randomUUID(),
        categoryId: mains.id,
        name: "Grilled Salmon",
        description: "With lemon butter sauce",
        price: "24.50",
        prepMinutes: 20,
        available: true,
      },
      {
        id: randomUUID(),
        categoryId: beverages.id,
        name: "Mint Mojito",
        description: "Fresh mint and lime",
        price: "7.00",
        prepMinutes: 5,
        available: true,
      },
    );

    const customer: Customer = {
      id: randomUUID(),
      name: "Nadia Rahman",
      phone: "+8801712345678",
      email: "nadia@example.com",
      tier: "Gold",
      loyaltyPoints: 220,
    };
    this.customerRows.push(customer);

    this.orderRows.push({
      id: randomUUID(),
      customerId: customer.id,
      tableId: null,
      type: "dine_in",
      status: "pending",
      total: "31.50",
      createdAt: new Date(),
    });

    this.reservationRows.push({
      id: randomUUID(),
      customerName: "Arif Hasan",
      phone: "+8801911122233",
      guests: 4,
      reservationAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
      status: "confirmed",
    });

    this.staffRows.push({
      id: randomUUID(),
      name: "Chef Imran",
      role: "Chef",
      shift: "Evening",
      salary: "55000.00",
    });

    this.taskRows.push({
      id: randomUUID(),
      title: "Restock seafood items",
      description: "Coordinate with supplier before 5PM",
      assignee: "Chef Imran",
      priority: "high",
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      completed: false,
    });

    return this.getDashboard();
  }

  async listCategories() { return this.categoryRows; }
  async createCategory(input: InsertCategory) {
    const row: Category = { id: randomUUID(), active: input.active ?? true, color: input.color ?? "#14b8a6", name: input.name };
    this.categoryRows.unshift(row);
    return row;
  }

  async listMenuItems() { return this.menuRows; }
  async createMenuItem(input: InsertMenuItem) {
    const row: MenuItem = {
      id: randomUUID(),
      categoryId: input.categoryId ?? null,
      name: input.name,
      description: input.description ?? null,
      price: input.price,
      prepMinutes: input.prepMinutes ?? 15,
      available: input.available ?? true,
    };
    this.menuRows.unshift(row);
    return row;
  }

  async listCustomers() { return this.customerRows; }
  async createCustomer(input: InsertCustomer) {
    const row: Customer = {
      id: randomUUID(),
      name: input.name,
      phone: input.phone,
      email: input.email ?? null,
      tier: input.tier ?? "Silver",
      loyaltyPoints: input.loyaltyPoints ?? 0,
    };
    this.customerRows.unshift(row);
    return row;
  }

  async listOrders() { return this.orderRows; }
  async createOrder(input: InsertOrder) {
    const row: Order = {
      id: randomUUID(),
      customerId: input.customerId ?? null,
      tableId: input.tableId ?? null,
      type: input.type ?? "dine_in",
      status: input.status ?? "pending",
      total: input.total ?? "0",
      createdAt: new Date(),
    };
    this.orderRows.unshift(row);
    return row;
  }

  async listReservations() { return this.reservationRows; }
  async createReservation(input: InsertReservation) {
    const row: Reservation = {
      id: randomUUID(),
      customerName: input.customerName,
      phone: input.phone,
      guests: input.guests,
      reservationAt: new Date(input.reservationAt),
      status: input.status ?? "pending",
    };
    this.reservationRows.unshift(row);
    return row;
  }

  async listStaff() { return this.staffRows; }
  async createStaff(input: InsertStaff) {
    const row: Staff = {
      id: randomUUID(),
      name: input.name,
      role: input.role,
      shift: input.shift ?? "Morning",
      salary: input.salary ?? "0",
    };
    this.staffRows.unshift(row);
    return row;
  }

  async listTasks() { return this.taskRows; }
  async createTask(input: InsertTask) {
    const row: Task = {
      id: randomUUID(),
      title: input.title,
      description: input.description ?? null,
      assignee: input.assignee ?? null,
      priority: input.priority ?? "medium",
      dueDate: input.dueDate ? new Date(input.dueDate) : null,
      completed: input.completed ?? false,
    };
    this.taskRows.unshift(row);
    return row;
  }

  async getUser(id: string) { return this.users.get(id); }
  async getUserByUsername(username: string) { return Array.from(this.users.values()).find((u) => u.username === username); }
  async createUser(input: InsertUser) {
    const row: User = { id: randomUUID(), ...input };
    this.users.set(row.id, row);
    return row;
  }
}

class DatabaseStorage extends MemStorage {
  async listCategories() { return (await db!.select().from(categories)).reverse(); }
  async createCategory(input: InsertCategory) { return (await db!.insert(categories).values(input).returning())[0]; }
  async listMenuItems() { return await db!.select().from(menuItems); }
  async createMenuItem(input: InsertMenuItem) { return (await db!.insert(menuItems).values(input).returning())[0]; }
  async listCustomers() { return await db!.select().from(customers); }
  async createCustomer(input: InsertCustomer) { return (await db!.insert(customers).values(input).returning())[0]; }
  async listOrders() { return await db!.select().from(orders).orderBy(desc(orders.createdAt)); }
  async createOrder(input: InsertOrder) { return (await db!.insert(orders).values(input).returning())[0]; }
  async listReservations() { return await db!.select().from(reservations).orderBy(desc(reservations.reservationAt)); }
  async createReservation(input: InsertReservation) { return (await db!.insert(reservations).values(input).returning())[0]; }
  async listStaff() { return await db!.select().from(staff); }
  async createStaff(input: InsertStaff) { return (await db!.insert(staff).values(input).returning())[0]; }
  async listTasks() { return await db!.select().from(tasks); }
  async createTask(input: InsertTask) { return (await db!.insert(tasks).values(input).returning())[0]; }

  async seedDemoData(): Promise<DashboardMetrics> {
    const metrics = await this.getDashboard();
    if (metrics.categories > 0) {
      return metrics;
    }

    const [main] = await db!.insert(categories).values({ name: "Main Course", color: "#14b8a6", active: true }).returning();
    const [drink] = await db!.insert(categories).values({ name: "Beverages", color: "#3b82f6", active: true }).returning();

    await db!.insert(menuItems).values([
      { categoryId: main.id, name: "Grilled Salmon", description: "With lemon butter sauce", price: "24.50", prepMinutes: 20, available: true },
      { categoryId: drink.id, name: "Mint Mojito", description: "Fresh mint and lime", price: "7.00", prepMinutes: 5, available: true },
    ]);

    const [customer] = await db!.insert(customers).values({
      name: "Nadia Rahman",
      phone: "+8801712345678",
      email: "nadia@example.com",
      tier: "Gold",
      loyaltyPoints: 220,
    }).returning();

    await db!.insert(orders).values({
      customerId: customer.id,
      type: "dine_in",
      status: "pending",
      total: "31.50",
    });

    await db!.insert(reservations).values({
      customerName: "Arif Hasan",
      phone: "+8801911122233",
      guests: 4,
      reservationAt: new Date(Date.now() + 2 * 60 * 60 * 1000),
      status: "confirmed",
    });

    await db!.insert(staff).values({ name: "Chef Imran", role: "Chef", shift: "Evening", salary: "55000.00" });
    await db!.insert(tasks).values({
      title: "Restock seafood items",
      description: "Coordinate with supplier before 5PM",
      assignee: "Chef Imran",
      priority: "high",
      dueDate: new Date(Date.now() + 24 * 60 * 60 * 1000),
      completed: false,
    });

    return this.getDashboard();
  }

  async getDashboard(): Promise<DashboardMetrics> {
    const [categoryRows, menuRows, customerRows, orderRows, reservationRows, staffRows, taskRows] = await Promise.all([
      this.listCategories(),
      this.listMenuItems(),
      this.listCustomers(),
      this.listOrders(),
      this.listReservations(),
      this.listStaff(),
      this.listTasks(),
    ]);

    return {
      categories: categoryRows.length,
      menuItems: menuRows.length,
      customers: customerRows.length,
      orders: orderRows.length,
      reservations: reservationRows.length,
      staff: staffRows.length,
      tasks: taskRows.length,
    };
  }

  async getUser(id: string) { return (await db!.select().from(users).where(eq(users.id, id)))[0]; }
  async getUserByUsername(username: string) { return (await db!.select().from(users).where(eq(users.username, username)))[0]; }
  async createUser(input: InsertUser) { return (await db!.insert(users).values(input).returning())[0]; }
}

export const storage: IStorage = hasDatabase ? new DatabaseStorage() : new MemStorage();
