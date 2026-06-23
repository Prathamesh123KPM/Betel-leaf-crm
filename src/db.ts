/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { DatabaseSync } from "node:sqlite";
import path from "path";
import fs from "fs";
import {
  Room, RoomType, RoomStatus,
  Booking, BookingStatus,
  Employee, EmployeeRole,
  WorkAssignment, InventoryItem,
  FoodOrder, BillingInvoice, Notification, UserRole
} from "./types.js";

const DB_DIR = path.join(process.cwd(), "data");
const SQLITE_FILE = path.join(DB_DIR, "db.sqlite");
const JSON_FILE = path.join(DB_DIR, "db.json");

if (!fs.existsSync(DB_DIR)) {
  fs.mkdirSync(DB_DIR);
}

// Initialize SQLite database connection
const database = new DatabaseSync(SQLITE_FILE);

// Initialize table schemas
database.exec(`
  CREATE TABLE IF NOT EXISTS rooms (
    id TEXT PRIMARY KEY,
    roomNumber TEXT,
    type TEXT,
    status TEXT,
    price REAL,
    guestId TEXT,
    guestName TEXT,
    checkoutDate TEXT,
    notes TEXT
  );

  CREATE TABLE IF NOT EXISTS bookings (
    id TEXT PRIMARY KEY,
    guestName TEXT,
    phone TEXT,
    email TEXT,
    idProofUrl TEXT,
    idProofName TEXT,
    guestsCount INTEGER,
    roomType TEXT,
    roomNumber TEXT,
    checkInDate TEXT,
    checkOutDate TEXT,
    extraBed INTEGER,
    foodPackage TEXT,
    specialRequests TEXT,
    advancePayment REAL,
    totalAmount REAL,
    pendingAmount REAL,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS employees (
    id TEXT PRIMARY KEY,
    name TEXT,
    role TEXT,
    department TEXT,
    phone TEXT,
    salary REAL,
    joiningDate TEXT,
    shiftTiming TEXT,
    status TEXT,
    attendance TEXT
  );

  CREATE TABLE IF NOT EXISTS work_assignments (
    id TEXT PRIMARY KEY,
    taskName TEXT,
    category TEXT,
    description TEXT,
    assignedToId TEXT,
    assignedToName TEXT,
    dueTime TEXT,
    priority TEXT,
    status TEXT,
    roomNumber TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS inventory (
    id TEXT PRIMARY KEY,
    name TEXT,
    category TEXT,
    quantity REAL,
    minStock REAL,
    supplier TEXT,
    purchaseDate TEXT,
    cost REAL
  );

  CREATE TABLE IF NOT EXISTS food_orders (
    id TEXT PRIMARY KEY,
    roomNumber TEXT,
    guestName TEXT,
    items TEXT,
    total REAL,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS billing_invoices (
    id TEXT PRIMARY KEY,
    bookingId TEXT,
    guestName TEXT,
    roomNumber TEXT,
    charges TEXT,
    subTotal REAL,
    taxes REAL,
    discount REAL,
    advanceDeducted REAL,
    totalAmount REAL,
    amountPaid REAL,
    pendingBalance REAL,
    paymentMethod TEXT,
    status TEXT,
    createdAt TEXT
  );

  CREATE TABLE IF NOT EXISTS notifications (
    id TEXT PRIMARY KEY,
    title TEXT,
    message TEXT,
    type TEXT,
    createdAt TEXT,
    read INTEGER
  );
`);

// Prepared Statements for insert/update (upsert style using REPLACE)
const saveRoomStmt = database.prepare(`
  INSERT OR REPLACE INTO rooms (id, roomNumber, type, status, price, guestId, guestName, checkoutDate, notes)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveBookingStmt = database.prepare(`
  INSERT OR REPLACE INTO bookings (
    id, guestName, phone, email, idProofUrl, idProofName, guestsCount, roomType, roomNumber,
    checkInDate, checkOutDate, extraBed, foodPackage, specialRequests, advancePayment,
    totalAmount, pendingAmount, status, createdAt
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveEmployeeStmt = database.prepare(`
  INSERT OR REPLACE INTO employees (id, name, role, department, phone, salary, joiningDate, shiftTiming, status, attendance)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveAssignmentStmt = database.prepare(`
  INSERT OR REPLACE INTO work_assignments (id, taskName, category, description, assignedToId, assignedToName, dueTime, priority, status, roomNumber, createdAt)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveInventoryStmt = database.prepare(`
  INSERT OR REPLACE INTO inventory (id, name, category, quantity, minStock, supplier, purchaseDate, cost)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveFoodOrderStmt = database.prepare(`
  INSERT OR REPLACE INTO food_orders (id, roomNumber, guestName, items, total, status, createdAt)
  VALUES (?, ?, ?, ?, ?, ?, ?)
`);

const saveBillingInvoiceStmt = database.prepare(`
  INSERT OR REPLACE INTO billing_invoices (
    id, bookingId, guestName, roomNumber, charges, subTotal, taxes, discount,
    advanceDeducted, totalAmount, amountPaid, pendingBalance, paymentMethod, status, createdAt
  ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
`);

const saveNotificationStmt = database.prepare(`
  INSERT OR REPLACE INTO notifications (id, title, message, type, createdAt, read)
  VALUES (?, ?, ?, ?, ?, ?)
`);

// State Interface
export interface DBState {
  rooms: Room[];
  bookings: Booking[];
  employees: Employee[];
  workAssignments: WorkAssignment[];
  inventory: InventoryItem[];
  foodOrders: FoodOrder[];
  billingInvoices: BillingInvoice[];
  notifications: Notification[];
}

export const dbManager = {
  // Save operations
  saveRoom(room: Room) {
    saveRoomStmt.run(
      room.id,
      room.roomNumber,
      room.type,
      room.status,
      room.price,
      room.guestId ?? null,
      room.guestName ?? null,
      room.checkoutDate ?? null,
      room.notes ?? null
    );
  },

  saveBooking(booking: Booking) {
    saveBookingStmt.run(
      booking.id,
      booking.guestName,
      booking.phone,
      booking.email,
      booking.idProofUrl ?? null,
      booking.idProofName ?? null,
      booking.guestsCount,
      booking.roomType,
      booking.roomNumber,
      booking.checkInDate,
      booking.checkOutDate,
      booking.extraBed ? 1 : 0,
      booking.foodPackage,
      booking.specialRequests ?? null,
      booking.advancePayment,
      booking.totalAmount,
      booking.pendingAmount,
      booking.status,
      booking.createdAt
    );
  },

  deleteBooking(id: string) {
    database.prepare("DELETE FROM bookings WHERE id = ?").run(id);
  },

  saveEmployee(employee: Employee) {
    saveEmployeeStmt.run(
      employee.id,
      employee.name,
      employee.role,
      employee.department,
      employee.phone,
      employee.salary,
      employee.joiningDate,
      employee.shiftTiming,
      employee.status,
      JSON.stringify(employee.attendance)
    );
  },

  saveAssignment(task: WorkAssignment) {
    saveAssignmentStmt.run(
      task.id,
      task.taskName,
      task.category,
      task.description,
      task.assignedToId,
      task.assignedToName,
      task.dueTime,
      task.priority,
      task.status,
      task.roomNumber ?? null,
      task.createdAt
    );
  },

  saveInventoryItem(item: InventoryItem) {
    saveInventoryStmt.run(
      item.id,
      item.name,
      item.category,
      item.quantity,
      item.minStock,
      item.supplier,
      item.purchaseDate,
      item.cost
    );
  },

  saveFoodOrder(order: FoodOrder) {
    saveFoodOrderStmt.run(
      order.id,
      order.roomNumber,
      order.guestName,
      JSON.stringify(order.items),
      order.total,
      order.status,
      order.createdAt
    );
  },

  saveBillingInvoice(invoice: BillingInvoice) {
    saveBillingInvoiceStmt.run(
      invoice.id,
      invoice.bookingId,
      invoice.guestName,
      invoice.roomNumber,
      JSON.stringify(invoice.charges),
      invoice.subTotal,
      invoice.taxes,
      invoice.discount,
      invoice.advanceDeducted,
      invoice.totalAmount,
      invoice.amountPaid,
      invoice.pendingBalance,
      invoice.paymentMethod ?? null,
      invoice.status,
      invoice.createdAt
    );
  },

  saveNotification(n: Notification) {
    saveNotificationStmt.run(
      n.id,
      n.title,
      n.message,
      n.type,
      n.createdAt,
      n.read ? 1 : 0
    );
  },

  markAllNotificationsRead() {
    database.prepare("UPDATE notifications SET read = 1").run();
  },

  // Fetch full state
  getState(): DBState {
    const rooms = database.prepare("SELECT * FROM rooms").all() as any[];
    const bookings = database.prepare("SELECT * FROM bookings ORDER BY createdAt DESC").all() as any[];
    const employees = database.prepare("SELECT * FROM employees").all() as any[];
    const workAssignments = database.prepare("SELECT * FROM work_assignments ORDER BY createdAt DESC").all() as any[];
    const inventory = database.prepare("SELECT * FROM inventory").all() as any[];
    const foodOrders = database.prepare("SELECT * FROM food_orders ORDER BY createdAt DESC").all() as any[];
    const billingInvoices = database.prepare("SELECT * FROM billing_invoices ORDER BY createdAt DESC").all() as any[];
    const notifications = database.prepare("SELECT * FROM notifications ORDER BY createdAt DESC").all() as any[];

    return {
      rooms: rooms.map(r => ({
        id: r.id,
        roomNumber: r.roomNumber,
        type: r.type as RoomType,
        status: r.status as RoomStatus,
        price: Number(r.price),
        ...(r.guestId ? { guestId: r.guestId } : {}),
        ...(r.guestName ? { guestName: r.guestName } : {}),
        ...(r.checkoutDate ? { checkoutDate: r.checkoutDate } : {}),
        ...(r.notes ? { notes: r.notes } : {})
      })),
      bookings: bookings.map(b => ({
        id: b.id,
        guestName: b.guestName,
        phone: b.phone,
        email: b.email,
        ...(b.idProofUrl ? { idProofUrl: b.idProofUrl } : {}),
        ...(b.idProofName ? { idProofName: b.idProofName } : {}),
        guestsCount: Number(b.guestsCount),
        roomType: b.roomType as RoomType,
        roomNumber: b.roomNumber,
        checkInDate: b.checkInDate,
        checkOutDate: b.checkOutDate,
        extraBed: b.extraBed === 1,
        foodPackage: b.foodPackage,
        ...(b.specialRequests ? { specialRequests: b.specialRequests } : {}),
        advancePayment: Number(b.advancePayment),
        totalAmount: Number(b.totalAmount),
        pendingAmount: Number(b.pendingAmount),
        status: b.status as BookingStatus,
        createdAt: b.createdAt
      })),
      employees: employees.map(e => ({
        id: e.id,
        name: e.name,
        role: e.role as EmployeeRole,
        department: e.department,
        phone: e.phone,
        salary: Number(e.salary),
        joiningDate: e.joiningDate,
        shiftTiming: e.shiftTiming as any,
        status: e.status as "Active" | "Inactive",
        attendance: JSON.parse(e.attendance || "{}")
      })),
      workAssignments: workAssignments.map(t => ({
        id: t.id,
        taskName: t.taskName,
        category: t.category as any,
        description: t.description,
        assignedToId: t.assignedToId,
        assignedToName: t.assignedToName,
        dueTime: t.dueTime,
        priority: t.priority as any,
        status: t.status as any,
        ...(t.roomNumber ? { roomNumber: t.roomNumber } : {}),
        createdAt: t.createdAt
      })),
      inventory: inventory.map(i => ({
        id: i.id,
        name: i.name,
        category: i.category as any,
        quantity: Number(i.quantity),
        minStock: Number(i.minStock),
        supplier: i.supplier,
        purchaseDate: i.purchaseDate,
        cost: Number(i.cost)
      })),
      foodOrders: foodOrders.map(fo => ({
        id: fo.id,
        roomNumber: fo.roomNumber,
        guestName: fo.guestName,
        items: JSON.parse(fo.items || "[]"),
        total: Number(fo.total),
        status: fo.status as any,
        createdAt: fo.createdAt
      })),
      billingInvoices: billingInvoices.map(inv => ({
        id: inv.id,
        bookingId: inv.bookingId,
        guestName: inv.guestName,
        roomNumber: inv.roomNumber,
        charges: JSON.parse(inv.charges || "[]"),
        subTotal: Number(inv.subTotal),
        taxes: Number(inv.taxes),
        discount: Number(inv.discount),
        advanceDeducted: Number(inv.advanceDeducted),
        totalAmount: Number(inv.totalAmount),
        amountPaid: Number(inv.amountPaid),
        pendingBalance: Number(inv.pendingBalance),
        ...(inv.paymentMethod ? { paymentMethod: inv.paymentMethod as any } : {}),
        status: inv.status as any,
        createdAt: inv.createdAt
      })),
      notifications: notifications.map(n => ({
        id: n.id,
        title: n.title,
        message: n.message,
        type: n.type as any,
        createdAt: n.createdAt,
        read: n.read === 1
      }))
    };
  },

  // Perform migration from JSON if tables are empty
  migrateAndSeed(seeds: DBState) {
    // Check if rooms table is empty to decide if seeding is needed
    const count = (database.prepare("SELECT COUNT(*) as count FROM rooms").get() as any).count;
    if (count > 0) {
      console.log("SQLite tables already seeded.");
      return;
    }

    let sourceData = seeds;

    // Check if db.json exists, if so read from it to preserve existing data
    if (fs.existsSync(JSON_FILE)) {
      try {
        const parsed = JSON.parse(fs.readFileSync(JSON_FILE, "utf-8"));
        sourceData = {
          rooms: parsed.rooms || seeds.rooms,
          bookings: parsed.bookings || seeds.bookings,
          employees: parsed.employees || seeds.employees,
          workAssignments: parsed.workAssignments || seeds.workAssignments,
          inventory: parsed.inventory || seeds.inventory,
          foodOrders: parsed.foodOrders || seeds.foodOrders,
          billingInvoices: parsed.billingInvoices || seeds.billingInvoices,
          notifications: parsed.notifications || seeds.notifications
        };
        console.log("Migrating existing data from db.json to SQLite database...");
      } catch (err) {
        console.error("Failed to parse db.json for migration, seeding defaults:", err);
      }
    } else {
      console.log("No db.json found, seeding database with defaults...");
    }

    // Seed tables inside a transaction
    database.exec("BEGIN TRANSACTION");
    try {
      sourceData.rooms.forEach(r => this.saveRoom(r));
      sourceData.bookings.forEach(b => this.saveBooking(b));
      sourceData.employees.forEach(e => this.saveEmployee(e));
      sourceData.workAssignments.forEach(w => this.saveAssignment(w));
      sourceData.inventory.forEach(i => this.saveInventoryItem(i));
      sourceData.foodOrders.forEach(fo => this.saveFoodOrder(fo));
      sourceData.billingInvoices.forEach(bi => this.saveBillingInvoice(bi));
      sourceData.notifications.forEach(n => this.saveNotification(n));
      database.exec("COMMIT");
      console.log("SQLite database successfully migrated/seeded!");
    } catch (err) {
      database.exec("ROLLBACK");
      console.error("Failed to seed database, rolled back:", err);
    }
  }
};
