/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import { 
  Room, RoomType, RoomStatus,
  Booking, BookingStatus,
  Employee, EmployeeRole,
  WorkAssignment, InventoryItem,
  FoodOrder, BillingInvoice, Notification, UserRole
} from "./src/types.js";
import {
  initialRooms,
  initialBookings,
  initialEmployees,
  initialWorkAssignments,
  initialInventory,
  initialFoodOrders,
  initialBillingInvoices,
  initialNotifications
} from "./src/mockData.js";

// Initialize express app
const app = express();
const PORT = 3000;

app.use(express.json());

import { dbManager, DBState } from "./src/db.js";

// Lazy Initialize Gemini
let aiClient: GoogleGenAI | null = null;
function getGemini(): GoogleGenAI | null {
  if (aiClient) return aiClient;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn("GEMINI_API_KEY variable is missing. Running in simulated AI mode.");
    return null;
  }
  try {
    aiClient = new GoogleGenAI({
      apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        }
      }
    });
    return aiClient;
  } catch (err) {
    console.error("Failed to initialize Gemini:", err);
    return null;
  }
}

// Initial Data Seeds
const initialSeeds: DBState = {
  rooms: initialRooms,
  bookings: initialBookings,
  employees: initialEmployees,
  workAssignments: initialWorkAssignments,
  inventory: initialInventory,
  foodOrders: initialFoodOrders,
  billingInvoices: initialBillingInvoices,
  notifications: initialNotifications
};
dbManager.migrateAndSeed(initialSeeds);

/**
 * UTILITY TRIGGERS & BUSINESS LOGIC
 */
function checkInventoryAlerts() {
  const state = dbManager.getState();
  let created = false;
  state.inventory.forEach(item => {
    if (item.quantity < item.minStock) {
      // check if active warning notification already exists
      const exists = state.notifications.some(
        n => n.type === "warning" && n.title.includes(`Low Stock Alert: ${item.name}`) && !n.read
      );
      if (!exists) {
        dbManager.saveNotification({
          id: `n-inv-${Date.now()}-${item.id}`,
          title: `Low Stock Alert: ${item.name}`,
          message: `${item.name} quantity (${item.quantity}) is below the threshold of (${item.minStock}). Please purchase supply.`,
          type: "warning",
          createdAt: new Date().toISOString(),
          read: false
        });
        created = true;
      }
    }
  });
}

/**
 * EXPRESS ROUTE DEFINITIONS
 */

// Global state fetch
app.get("/api/state", (req, res) => {
  checkInventoryAlerts();
  res.json(dbManager.getState());
});

// Bookings endpoints
app.post("/api/bookings", (req, res) => {
  const newBooking: Booking = {
    ...req.body,
    id: req.body.id || `b-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  
  dbManager.saveBooking(newBooking);
  
  // Create system notification
  dbManager.saveNotification({
    id: `n-${Date.now()}`,
    title: "New Booking Created",
    message: `New booking ${newBooking.id} created for ${newBooking.guestName}.`,
    type: "info",
    createdAt: new Date().toISOString(),
    read: false
  });

  // If check in direct, update room status
  if (newBooking.status === BookingStatus.CHECKED_IN) {
    const state = dbManager.getState();
    const room = state.rooms.find(r => r.roomNumber === newBooking.roomNumber);
    if (room) {
      room.status = RoomStatus.OCCUPIED;
      room.guestId = newBooking.id;
      room.guestName = newBooking.guestName;
      room.checkoutDate = newBooking.checkOutDate;
      dbManager.saveRoom(room);
    }
  }

  res.json({ success: true, booking: newBooking, state: dbManager.getState() });
});

app.put("/api/bookings/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const bookingIndex = state.bookings.findIndex(b => b.id === id);
  if (bookingIndex === -1) {
    return res.status(404).json({ error: "Booking not found" });
  }

  const oldBooking = state.bookings[bookingIndex];
  const updatedBooking = { ...oldBooking, ...req.body };
  dbManager.saveBooking(updatedBooking);

  // Handle room assignment and state propagation on check-in or checkout transitions
  if (oldBooking.status !== updatedBooking.status) {
    if (updatedBooking.status === BookingStatus.CHECKED_IN) {
      const room = state.rooms.find(r => r.roomNumber === updatedBooking.roomNumber);
      if (room) {
        room.status = RoomStatus.OCCUPIED;
        room.guestId = updatedBooking.id;
        room.guestName = updatedBooking.guestName;
        room.checkoutDate = updatedBooking.checkOutDate;
        dbManager.saveRoom(room);
      }
      dbManager.saveNotification({
        id: `n-${Date.now()}`,
        title: "Guest Checked-In",
        message: `${updatedBooking.guestName} successfully checked into Room ${updatedBooking.roomNumber}.`,
        type: "success",
        createdAt: new Date().toISOString(),
        read: false
      });
    } else if (updatedBooking.status === BookingStatus.CHECKED_OUT) {
      const room = state.rooms.find(r => r.roomNumber === updatedBooking.roomNumber);
      if (room) {
        room.status = RoomStatus.CLEANING; // Ready for inspection/cleaning
        room.notes = `Checkout cleaning after ${updatedBooking.guestName}`;
        delete room.guestId;
        delete room.guestName;
        delete room.checkoutDate;
        dbManager.saveRoom(room);
      }
      // Auto-assign Cleaning Task to Housekeeping Employee
      const cleaningStaff = state.employees.find(e => e.role === EmployeeRole.HOUSEKEEPING && e.status === "Active");
      dbManager.saveAssignment({
        id: `t-${Date.now()}`,
        taskName: `Room ${updatedBooking.roomNumber} Checkout Clean`,
        category: "Room cleaning",
        description: `Perform complete floor polish, sanitary wipe-out, linen wash, and amenity replenish for guest departure.`,
        assignedToId: cleaningStaff ? cleaningStaff.id : "e-3",
        assignedToName: cleaningStaff ? cleaningStaff.name : "Suresh Gowda",
        dueTime: new Date(Date.now() + 180 * 60 * 1000).toISOString(), // 3 hours due
        priority: "High",
        status: "Pending",
        roomNumber: updatedBooking.roomNumber,
        createdAt: new Date().toISOString()
      });

      dbManager.saveNotification({
        id: `n-${Date.now()}`,
        title: "Guest Checked-Out",
        message: `${updatedBooking.guestName} checked out of Room ${updatedBooking.roomNumber}. Cleaning task spawned.`,
        type: "info",
        createdAt: new Date().toISOString(),
        read: false
      });
    }
  }

  res.json({ success: true, booking: updatedBooking, state: dbManager.getState() });
});

app.delete("/api/bookings/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const booking = state.bookings.find(b => b.id === id);
  if (booking) {
    dbManager.deleteBooking(id);
    // free room if occupied
    const room = state.rooms.find(r => r.roomNumber === booking.roomNumber && r.guestId === id);
    if (room) {
      room.status = RoomStatus.AVAILABLE;
      delete room.guestId;
      delete room.guestName;
      delete room.checkoutDate;
      dbManager.saveRoom(room);
    }
  }
  res.json({ success: true, state: dbManager.getState() });
});

// Rooms endpoints
app.post("/api/rooms/status", (req, res) => {
  const { roomNumber, status, notes } = req.body;
  const state = dbManager.getState();
  const room = state.rooms.find(r => r.roomNumber === roomNumber);
  if (!room) return res.status(404).json({ error: "Room not found" });

  room.status = status;
  if (notes !== undefined) {
    room.notes = notes;
  }
  dbManager.saveRoom(room);
  res.json({ success: true, room, state: dbManager.getState() });
});

app.put("/api/rooms/:roomNumber", (req, res) => {
  const { roomNumber } = req.params;
  const state = dbManager.getState();
  const room = state.rooms.find(r => r.roomNumber === roomNumber);
  if (!room) return res.status(404).json({ error: "Room not found" });

  const updatedRoom = { ...room, ...req.body };
  dbManager.saveRoom(updatedRoom);
  res.json({ success: true, room: updatedRoom, state: dbManager.getState() });
});

// Employee endpoints
app.post("/api/employees", (req, res) => {
  const newEmp: Employee = {
    ...req.body,
    id: `e-${Date.now()}`,
    attendance: {}
  };
  dbManager.saveEmployee(newEmp);
  res.json({ success: true, employee: newEmp, state: dbManager.getState() });
});

app.put("/api/employees/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const empIndex = state.employees.findIndex(e => e.id === id);
  if (empIndex === -1) return res.status(404).json({ error: "Employee not found" });

  const updatedEmp = { ...state.employees[empIndex], ...req.body };
  dbManager.saveEmployee(updatedEmp);
  res.json({ success: true, employee: updatedEmp, state: dbManager.getState() });
});

app.post("/api/employees/:id/attendance", (req, res) => {
  const { id } = req.params;
  const { date, status } = req.body; // e.g. status: "Present"
  const state = dbManager.getState();
  const emp = state.employees.find(e => e.id === id);
  if (!emp) return res.status(404).json({ error: "Employee not found" });

  emp.attendance[date] = status;
  dbManager.saveEmployee(emp);
  res.json({ success: true, employee: emp, state: dbManager.getState() });
});

app.post("/api/employees/attendance", (req, res) => {
  const { employeeId, date, status } = req.body;
  const state = dbManager.getState();
  const emp = state.employees.find(e => e.id === employeeId);
  if (!emp) return res.status(404).json({ error: "Employee not found" });

  emp.attendance = emp.attendance || {};
  emp.attendance[date] = status;
  dbManager.saveEmployee(emp);
  res.json({ success: true, employee: emp, state: dbManager.getState() });
});

// Tasks (Work Assignments) endpoints
app.post("/api/assignments", (req, res) => {
  const task: WorkAssignment = {
    ...req.body,
    id: `t-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  dbManager.saveAssignment(task);

  dbManager.saveNotification({
    id: `n-${Date.now()}`,
    title: "New Task Assigned",
    message: `Task: "${task.taskName}" assigned to ${task.assignedToName}.`,
    type: "info",
    createdAt: new Date().toISOString(),
    read: false
  });

  res.json({ success: true, task, state: dbManager.getState() });
});

app.put("/api/assignments/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const task = state.workAssignments.find(t => t.id === id);
  if (!task) return res.status(404).json({ error: "Work Assignment not found" });

  const updatedTask = { ...task, ...req.body };
  dbManager.saveAssignment(updatedTask);

  // If task completed and it's a room cleaning, set room to available
  if (updatedTask.status === "Completed" && updatedTask.category === "Room cleaning" && updatedTask.roomNumber) {
    const room = state.rooms.find(r => r.roomNumber === updatedTask.roomNumber);
    if (room && room.status === RoomStatus.CLEANING) {
      room.status = RoomStatus.AVAILABLE;
      room.notes = "Cleaned and sanitized - inspection approved.";
      dbManager.saveRoom(room);
    }
    dbManager.saveNotification({
      id: `n-${Date.now()}`,
      title: `Room ${updatedTask.roomNumber} Inspected & Cleaned`,
      message: `${updatedTask.assignedToName} finished clean duty. Room is now Available.`,
      type: "success",
      createdAt: new Date().toISOString(),
      read: false
    });
  }

  res.json({ success: true, task: updatedTask, state: dbManager.getState() });
});

// Inventory stock update
app.post("/api/inventory", (req, res) => {
  const newItem: InventoryItem = {
    ...req.body,
    id: req.body.id || `i-${Date.now()}`
  };
  dbManager.saveInventoryItem(newItem);
  res.json({ success: true, item: newItem, state: dbManager.getState() });
});

app.put("/api/inventory/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const item = state.inventory.find(i => i.id === id);
  if (!item) return res.status(404).json({ error: "Item not found" });

  const updatedItem = { ...item, ...req.body };
  dbManager.saveInventoryItem(updatedItem);
  checkInventoryAlerts();
  res.json({ success: true, item: updatedItem, state: dbManager.getState() });
});

// Food order endpoints
app.post("/api/food", (req, res) => {
  const order: FoodOrder = {
    ...req.body,
    id: `fo-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  dbManager.saveFoodOrder(order);

  dbManager.saveNotification({
    id: `n-${Date.now()}`,
    title: "New Food Order",
    message: `${order.guestName} (Room ${order.roomNumber}) ordered food. Sent to kitchen.`,
    type: "info",
    createdAt: new Date().toISOString(),
    read: false
  });

  res.json({ success: true, order, state: dbManager.getState() });
});

app.put("/api/food/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const order = state.foodOrders.find(o => o.id === id);
  if (!order) return res.status(404).json({ error: "Order not found" });

  const updatedOrder = { ...order, ...req.body };
  dbManager.saveFoodOrder(updatedOrder);

  if (updatedOrder.status === "Delivered") {
    // Add food order charge automatically into the outstanding draft invoice if exists
    const invoice = state.billingInvoices.find(inv => inv.roomNumber === updatedOrder.roomNumber && inv.status === "Draft");
    if (invoice) {
      invoice.charges.push({
        description: `Food Service Order #${updatedOrder.id.slice(-4)}`,
        amount: updatedOrder.total,
        category: "Food"
      });
      // Recalculate total
      let sub = 0;
      invoice.charges.forEach(c => { if (c.category !== "Taxes" && c.category !== "Discount") sub += c.amount; });
      invoice.subTotal = sub;
      // Tax calculation
      const gst = Number((sub * 0.18).toFixed(2));
      invoice.charges = invoice.charges.filter(c => c.category !== "Taxes");
      invoice.charges.push({ description: "CGST - 9%", amount: Number((gst/2).toFixed(2)), category: "Taxes" });
      invoice.charges.push({ description: "SGST - 9%", amount: Number((gst/2).toFixed(2)), category: "Taxes" });
      invoice.taxes = gst;
      invoice.totalAmount = Number((sub + gst - invoice.discount).toFixed(2));
      invoice.pendingBalance = Number((invoice.totalAmount - invoice.advanceDeducted - invoice.amountPaid).toFixed(2));
      dbManager.saveBillingInvoice(invoice);
    }
  }

  res.json({ success: true, order: updatedOrder, state: dbManager.getState() });
});

// Invoices
app.post("/api/billing", (req, res) => {
  const newInvoice: BillingInvoice = {
    ...req.body,
    id: `inv-${Date.now()}`,
    createdAt: new Date().toISOString()
  };
  dbManager.saveBillingInvoice(newInvoice);
  res.json({ success: true, invoice: newInvoice, state: dbManager.getState() });
});

app.put("/api/billing/:id", (req, res) => {
  const { id } = req.params;
  const state = dbManager.getState();
  const invoice = state.billingInvoices.find(i => i.id === id);
  if (!invoice) return res.status(404).json({ error: "Invoice not found" });

  const updatedInvoice = { ...invoice, ...req.body };
  dbManager.saveBillingInvoice(updatedInvoice);

  if (updatedInvoice.status === "Paid") {
    // Also mark the original booking's pending balance as cleared
    const booking = state.bookings.find(b => b.id === updatedInvoice.bookingId);
    if (booking) {
      booking.pendingAmount = updatedInvoice.pendingBalance;
      dbManager.saveBooking(booking);
    }
  }

  res.json({ success: true, invoice: updatedInvoice, state: dbManager.getState() });
});

// Notifications read
app.post("/api/notifications/read-all", (req, res) => {
  dbManager.markAllNotificationsRead();
  res.json({ success: true, state: dbManager.getState() });
});

app.post("/api/notifications/read", (req, res) => {
  dbManager.markAllNotificationsRead();
  res.json({ success: true, state: dbManager.getState() });
});

/**
 * AI ENHANCED OPERATIONS & GENERAL BRIEFING ENDPOINTS
 */
app.post("/api/ai-briefing", async (req, res) => {
  const state = dbManager.getState();
  const ai = getGemini();
  const summaryText = `
    Occupancy Details:
    - Active Bookings: ${state.bookings.filter(b => b.status === BookingStatus.CHECKED_IN).length}
    - Reserved/Upcoming: ${state.bookings.filter(b => b.status === BookingStatus.CONFIRMED).length}
    - Available Rooms: ${state.rooms.filter(r => r.status === RoomStatus.AVAILABLE).length}
    - Low-Stock Inventory Alerts: ${state.inventory.filter(i => i.quantity < i.minStock).map(i => `${i.name} (Qty: ${itemQuantity(i)})`).join(", ")}
    - Pending Tasks: ${state.workAssignments.filter(t => t.status === "Pending").length}
  `;

  // Helper inside template
  function itemQuantity(i: InventoryItem) {
    return i.quantity;
  }

  if (!ai) {
    // Elegant fallback simulation
    const fallbackText = `### Daily Executive Briefing - Betel Leaf Resort
**Occupancy Status:** Today we houses ${state.bookings.filter(b => b.status === BookingStatus.CHECKED_IN).length} occupied rooms with a total of ${state.rooms.filter(r => r.status === RoomStatus.AVAILABLE).length} rooms ready for check-in.
**Housekeeping & Maintenance:** We have ${state.workAssignments.filter(t => t.status === "Pending").length} duties pending allocation. Suresh and team are actively completing checkout cleaning checklist for suite rooms.
**Supply chain alerts:** Review stocks for **Soft Cotton Towel Sets** and **Disinfectant**.
*AI Note: Add a GEMINI_API_KEY to secrets to generate custom real-time predictive staffing and luxury feedback briefings.*`;
    return res.json({ text: fallbackText });
  }

  try {
    const prompt = `
      You are the luxury AI concierge and operations director for "Betel Leaf Resort" (a premium beachfront resort in Kelva Beach, Palghar, Maharashtra). 
      Review current resort operational data and generate an elegant, expert-level Executive briefing for the Resort Owner.
      The metrics are:
      ${summaryText}
      Keep your response formatted in clean Markdown, with professional tone, and offer three high-quality, actionable, highly relevant suggestions based on Indian luxury resort hospitality guidelines (guest comfort, coastal luxury branding, staff alignment). Keep it within 180 words.
    `;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });
    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini briefing failed:", err);
    res.json({ text: `Failed to compile live AI report. ${err?.message || ""}` });
  }
});

app.post("/api/ai-suggest-price", async (req, res) => {
  const state = dbManager.getState();
  const ai = getGemini();
  const occCount = state.bookings.filter(b => b.status === BookingStatus.CHECKED_IN).length;
  const totalR = state.rooms.length;
  const activePrompt = `
    Occupancy: ${occCount}/${totalR} rooms (${Math.round((occCount/totalR) * 100)}% occupied).
    Active Room list prices: Deluxe AC: INR 4500, Cottage: INR 9500, Suite: INR 12000.
    Current Date: June 15, 2026 (Monsoon buffer season starting in coastal Maharashtra/India).
  `;

  if (!ai) {
    const fallbackPrice = `### Betel Leaf Resort Price-Optimization Recommendations
**Dynamic Season Pricing Strategy (Simulated Mode):**
*   **Beachfront Cottages (Occupied):** Occupancy is strong. Suggest boosting list rate to **₹10,250** per night for walk-ins.
*   **Executive Suites:** 2 out of 3 occupied. Maintain ₹12,000 but pitch complimentary *Seaside High-Tea Session* for corporate books.
*   **Deluxe AC Rooms:** Low mid-week booking. Offer an online standard corporate discount of 12% (~₹3,960) to drive immediate volume.
*Note: To unlock live predictive monsoon and regional festival demand pricing, configure GEMINI_API_KEY in the secrets tab.*`;
    return res.json({ text: fallbackPrice });
  }

  try {
    const prompt = `
      You are the chief yield and revenue management officer for Betel Leaf Resort.
      Analyze our live rates vs occupancy:
      ${activePrompt}
      Suggest a short premium strategy (Markdown format) optimizing our Deluxe rooms, executive Suites, and luxury Cottages. 
      Keep it short, direct, with real rates in INR, tailored to the monsoon or off-peak beachfront season in Maharashtra. Limit to 150 words.
    `;
    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: prompt,
    });
    res.json({ text: response.text });
  } catch (err: any) {
    console.error("Gemini pricing recommendations failed:", err);
    res.json({ text: `Failed to fetch dynamic recommendations. ${err?.message || ""}` });
  }
});

// Configure Vite or production file server middleware and start server
async function start() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Betel Leaf Resort server running on port ${PORT}`);
  });
}

start().catch((err) => {
  console.error("Failed to start Betel Leaf Resort CRM Server:", err);
});
