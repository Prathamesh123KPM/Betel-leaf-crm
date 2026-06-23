/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import Layout from "./components/Layout.js";
import Dashboard from "./components/Dashboard.js";
import logo from "../assets/betelleaf.png";
import BookingManager from "./components/BookingManager.js";
import RoomManager from "./components/RoomManager.js";
import EmployeeManager from "./components/EmployeeManager.js";
import WorkAssignments from "./components/WorkAssignments.js";
import Housekeeping from "./components/Housekeeping.js";
import InventoryManager from "./components/InventoryManager.js";
import RestaurantManager from "./components/RestaurantManager.js";
import BillingPayments from "./components/BillingPayments.js";
import ReportsInsights from "./components/ReportsInsights.js";

import { 
  Booking, Room, Employee, WorkAssignment, InventoryItem, 
  FoodOrder, BillingInvoice, Notification, UserRole, 
  RoomStatus 
} from "./types.js";
import {
  initialRooms,
  initialBookings,
  initialEmployees,
  initialWorkAssignments,
  initialInventory,
  initialFoodOrders,
  initialBillingInvoices,
  initialNotifications
} from "./mockData.js";

export default function App() {
  const [activeTab, setActiveTab] = useState("dashboard");
  const [userRole, setUserRole] = useState<UserRole>(UserRole.MANAGER);

  // Core CRM state synchronized from Express JSON DB proxy or localStorage
  const [rooms, setRooms] = useState<Room[]>([]);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [workAssignments, setWorkAssignments] = useState<WorkAssignment[]>([]);
  const [inventory, setInventory] = useState<InventoryItem[]>([]);
  const [foodOrders, setFoodOrders] = useState<FoodOrder[]>([]);
  const [billingInvoices, setBillingInvoices] = useState<BillingInvoice[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);

  const [loading, setLoading] = useState(true);
  const [isOffline, setIsOffline] = useState(false);

  const LOCAL_STORAGE_DB_KEY = "betelleaf_resort_crm_offline_db";

  interface OfflineDB {
    rooms: Room[];
    bookings: Booking[];
    employees: Employee[];
    assignments: WorkAssignment[];
    inventory: InventoryItem[];
    foodOrders: FoodOrder[];
    billingInvoices: BillingInvoice[];
    notifications: Notification[];
  }

  const getOfflineDB = (): OfflineDB => {
    const data = localStorage.getItem(LOCAL_STORAGE_DB_KEY);
    if (!data) {
      const defaultDB: OfflineDB = {
        rooms: initialRooms,
        bookings: initialBookings,
        employees: initialEmployees,
        assignments: initialWorkAssignments,
        inventory: initialInventory,
        foodOrders: initialFoodOrders,
        billingInvoices: initialBillingInvoices,
        notifications: initialNotifications
      };
      localStorage.setItem(LOCAL_STORAGE_DB_KEY, JSON.stringify(defaultDB));
      return defaultDB;
    }
    try {
      return JSON.parse(data);
    } catch (e) {
      console.error("Error parsing localStorage DB, using seeds", e);
      return {
        rooms: initialRooms,
        bookings: initialBookings,
        employees: initialEmployees,
        assignments: initialWorkAssignments,
        inventory: initialInventory,
        foodOrders: initialFoodOrders,
        billingInvoices: initialBillingInvoices,
        notifications: initialNotifications
      };
    }
  };

  const saveOfflineDB = (db: OfflineDB) => {
    localStorage.setItem(LOCAL_STORAGE_DB_KEY, JSON.stringify(db));
  };

  // Mount effect to fetch starting dataset
  useEffect(() => {
    fetchState(false, true); // force online check on mount
  }, []);

  const fetchState = async (forceCheck = false, isMount = false) => {
    // If we already detected offline mode and are not forcing a check, read straight from localStorage
    if (!isMount && !forceCheck && (isOffline || !navigator.onLine)) {
      const db = getOfflineDB();
      setRooms(db.rooms);
      setBookings(db.bookings);
      setEmployees(db.employees);
      setWorkAssignments(db.assignments);
      setInventory(db.inventory);
      setFoodOrders(db.foodOrders);
      setBillingInvoices(db.billingInvoices);
      setNotifications(db.notifications);
      setLoading(false);
      return;
    }

    try {
      const response = await fetch("/api/state");
      const contentType = response.headers.get("content-type") || "";
      if (!response.ok || contentType.includes("text/html")) {
        throw new Error("Non-JSON or non-ok response from server");
      }
      const data = await response.json();
      setRooms(data.rooms || []);
      setBookings(data.bookings || []);
      setEmployees(data.employees || []);
      setWorkAssignments(data.assignments || []);
      setInventory(data.inventory || []);
      setFoodOrders(data.foodOrders || []);
      setBillingInvoices(data.billingInvoices || []);
      setNotifications(data.notifications || []);
      setIsOffline(false);
    } catch (error) {
      console.warn("Using offline localStorage fallback state:", error);
      setIsOffline(true);
      const db = getOfflineDB();
      setRooms(db.rooms);
      setBookings(db.bookings);
      setEmployees(db.employees);
      setWorkAssignments(db.assignments);
      setInventory(db.inventory);
      setFoodOrders(db.foodOrders);
      setBillingInvoices(db.billingInvoices);
      setNotifications(db.notifications);
    } finally {
      setLoading(false);
    }
  };

  // 1. Create Booking
  const handleCreateBooking = async (bookingData: Partial<Booking>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const newBooking: Booking = {
        guestName: "",
        phone: "",
        email: "",
        guestsCount: 1,
        roomType: RoomType.DELUXE_AC,
        roomNumber: "",
        checkInDate: "",
        checkOutDate: "",
        extraBed: false,
        foodPackage: "None",
        advancePayment: 0,
        totalAmount: 0,
        pendingAmount: 0,
        status: BookingStatus.PENDING,
        ...bookingData,
        id: bookingData.id || `b-${Date.now()}`,
        createdAt: new Date().toISOString()
      };
      
      db.bookings.unshift(newBooking);
      
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        title: "New Booking Created",
        message: `New booking ${newBooking.id} created for ${newBooking.guestName}.`,
        type: "info",
        createdAt: new Date().toISOString(),
        read: false
      });

      if (newBooking.status === BookingStatus.CHECKED_IN) {
        const room = db.rooms.find(r => r.roomNumber === newBooking.roomNumber);
        if (room) {
          room.status = RoomStatus.OCCUPIED;
          room.guestId = newBooking.id;
          room.guestName = newBooking.guestName;
          room.checkoutDate = newBooking.checkOutDate;
        }
      }
      
      saveOfflineDB(db);
      fetchState();
      return;
    }

    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 2. Update Booking
  const handleUpdateBooking = async (id: string, updates: Partial<Booking>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const idx = db.bookings.findIndex(b => b.id === id);
      if (idx !== -1) {
        const oldBooking = db.bookings[idx];
        const updatedBooking = { ...oldBooking, ...updates };
        db.bookings[idx] = updatedBooking;
        
        if (oldBooking.status !== updatedBooking.status) {
          if (updatedBooking.status === BookingStatus.CHECKED_IN) {
            const room = db.rooms.find(r => r.roomNumber === updatedBooking.roomNumber);
            if (room) {
              room.status = RoomStatus.OCCUPIED;
              room.guestId = updatedBooking.id;
              room.guestName = updatedBooking.guestName;
              room.checkoutDate = updatedBooking.checkOutDate;
            }
            db.notifications.unshift({
              id: `n-${Date.now()}`,
              title: "Guest Checked-In",
              message: `${updatedBooking.guestName} successfully checked into Room ${updatedBooking.roomNumber}.`,
              type: "success",
              createdAt: new Date().toISOString(),
              read: false
            });
          } else if (updatedBooking.status === BookingStatus.CHECKED_OUT) {
            const room = db.rooms.find(r => r.roomNumber === updatedBooking.roomNumber);
            if (room) {
              room.status = RoomStatus.CLEANING;
              room.notes = `Checkout cleaning after ${updatedBooking.guestName}`;
              delete room.guestId;
              delete room.guestName;
              delete room.checkoutDate;
            }
            const cleaningStaff = db.employees.find(e => e.role === EmployeeRole.HOUSEKEEPING && e.status === "Active");
            db.assignments.unshift({
              id: `t-${Date.now()}`,
              taskName: `Room ${updatedBooking.roomNumber} Checkout Clean`,
              category: "Room cleaning",
              description: `Perform complete floor polish, sanitary wipe-out, linen wash, and amenity replenish for guest departure.`,
              assignedToId: cleaningStaff ? cleaningStaff.id : "e-3",
              assignedToName: cleaningStaff ? cleaningStaff.name : "Suresh Gowda",
              dueTime: new Date(Date.now() + 180 * 60 * 1000).toISOString(),
              priority: "High",
              status: "Pending",
              roomNumber: updatedBooking.roomNumber,
              createdAt: new Date().toISOString()
            });
            
            db.notifications.unshift({
              id: `n-${Date.now()}`,
              title: "Guest Checked-Out",
              message: `${updatedBooking.guestName} checked out of Room ${updatedBooking.roomNumber}. Cleaning task spawned.`,
              type: "info",
              createdAt: new Date().toISOString(),
              read: false
            });
          }
        }
        
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/bookings/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 3. Delete Booking
  const handleDeleteBooking = async (id: string) => {
    if (isOffline) {
      const db = getOfflineDB();
      const booking = db.bookings.find(b => b.id === id);
      if (booking) {
        db.bookings = db.bookings.filter(b => b.id !== id);
        const room = db.rooms.find(r => r.roomNumber === booking.roomNumber && r.guestId === id);
        if (room) {
          room.status = RoomStatus.AVAILABLE;
          delete room.guestId;
          delete room.guestName;
          delete room.checkoutDate;
        }
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/bookings/${id}`, { method: "DELETE" });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 4. Update Room Status
  const handleUpdateRoomStatus = async (roomNumber: string, status: RoomStatus, notes?: string) => {
    if (isOffline) {
      const db = getOfflineDB();
      const room = db.rooms.find(r => r.roomNumber === roomNumber);
      if (room) {
        room.status = status;
        if (notes !== undefined) {
          room.notes = notes;
        }
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch("/api/rooms/status", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ roomNumber, status, notes })
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 5. Add Employee
  const handleAddEmployee = async (emp: Partial<Employee>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const newEmp: Employee = {
        name: "",
        role: EmployeeRole.HOUSEKEEPING,
        department: "",
        phone: "",
        salary: 0,
        joiningDate: new Date().toISOString().split("T")[0],
        shiftTiming: "Morning (7 AM - 3 PM)" as any,
        status: "Active",
        ...emp,
        id: emp.id || `e-${Date.now()}`,
        attendance: {}
      };
      db.employees.push(newEmp);
      saveOfflineDB(db);
      fetchState();
      return;
    }

    try {
      const res = await fetch("/api/employees", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(emp)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 6. Update Employee details
  const handleUpdateEmployee = async (id: string, updates: Partial<Employee>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const idx = db.employees.findIndex(e => e.id === id);
      if (idx !== -1) {
        db.employees[idx] = { ...db.employees[idx], ...updates };
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/employees/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 7. Mark daily attendance
  const handleMarkAttendance = async (id: string, date: string, status: "Present" | "Absent" | "Half-day" | "Leave") => {
    if (isOffline) {
      const db = getOfflineDB();
      const emp = db.employees.find(e => e.id === id);
      if (emp) {
        emp.attendance = emp.attendance || {};
        emp.attendance[date] = status;
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch("/api/employees/attendance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ employeeId: id, date, status })
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 8. Create operational assignment task
  const handleCreateAssignment = async (task: Partial<WorkAssignment>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const newAssignment: WorkAssignment = {
        taskName: "",
        category: "Room cleaning" as any,
        description: "",
        assignedToId: "",
        assignedToName: "",
        dueTime: new Date().toISOString(),
        priority: "Medium" as any,
        status: "Pending" as any,
        createdAt: new Date().toISOString(),
        ...task,
        id: task.id || `t-${Date.now()}`
      };
      db.assignments.unshift(newAssignment);
      
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        title: "New Task Assigned",
        message: `Task: "${newAssignment.taskName}" assigned to ${newAssignment.assignedToName}.`,
        type: "info",
        createdAt: new Date().toISOString(),
        read: false
      });
      
      saveOfflineDB(db);
      fetchState();
      return;
    }

    try {
      const res = await fetch("/api/assignments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(task)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 9. Update task assignment
  const handleUpdateAssignment = async (id: string, updates: Partial<WorkAssignment>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const idx = db.assignments.findIndex(t => t.id === id);
      if (idx !== -1) {
        const oldTask = db.assignments[idx];
        const updatedTask = { ...oldTask, ...updates };
        db.assignments[idx] = updatedTask;
        
        if (updatedTask.status === "Completed" && updatedTask.category === "Room cleaning" && updatedTask.roomNumber) {
          const room = db.rooms.find(r => r.roomNumber === updatedTask.roomNumber);
          if (room && room.status === RoomStatus.CLEANING) {
            room.status = RoomStatus.AVAILABLE;
            room.notes = "Cleaned and sanitized - inspection approved.";
          }
          db.notifications.unshift({
            id: `n-${Date.now()}`,
            title: `Room ${updatedTask.roomNumber} Inspected & Cleaned`,
            message: `${updatedTask.assignedToName} finished clean duty. Room is now Available.`,
            type: "success",
            createdAt: new Date().toISOString(),
            read: false
          });
        }
        
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/assignments/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 10. Add supply stock item
  const handleAddInventoryItem = async (item: Partial<InventoryItem>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const newItem: InventoryItem = {
        name: "",
        category: "Cleaning supplies" as any,
        quantity: 0,
        minStock: 0,
        supplier: "",
        purchaseDate: new Date().toISOString().split("T")[0],
        cost: 0,
        ...item,
        id: item.id || `i-${Date.now()}`
      };
      db.inventory.push(newItem);
      
      if (newItem.quantity < newItem.minStock) {
        const exists = db.notifications.some(
          n => n.type === "warning" && n.title.includes(`Low Stock Alert: ${newItem.name}`) && !n.read
        );
        if (!exists) {
          db.notifications.unshift({
            id: `n-inv-${Date.now()}-${newItem.id}`,
            title: `Low Stock Alert: ${newItem.name}`,
            message: `${newItem.name} quantity (${newItem.quantity}) is below the threshold of (${newItem.minStock}). Please purchase supply.`,
            type: "warning",
            createdAt: new Date().toISOString(),
            read: false
          });
        }
      }
      
      saveOfflineDB(db);
      fetchState();
      return;
    }

    try {
      const res = await fetch("/api/inventory", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(item)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 11. Update supply stock quantity
  const handleUpdateInventoryItem = async (id: string, updates: Partial<InventoryItem>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const idx = db.inventory.findIndex(i => i.id === id);
      if (idx !== -1) {
        const updatedItem = { ...db.inventory[idx], ...updates };
        db.inventory[idx] = updatedItem;
        
        if (updatedItem.quantity < updatedItem.minStock) {
          const exists = db.notifications.some(
            n => n.type === "warning" && n.title.includes(`Low Stock Alert: ${updatedItem.name}`) && !n.read
          );
          if (!exists) {
            db.notifications.unshift({
              id: `n-inv-${Date.now()}-${updatedItem.id}`,
              title: `Low Stock Alert: ${updatedItem.name}`,
              message: `${updatedItem.name} quantity (${updatedItem.quantity}) is below the threshold of (${updatedItem.minStock}). Please purchase supply.`,
              type: "warning",
              createdAt: new Date().toISOString(),
              read: false
            });
          }
        }
        
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/inventory/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 12. Create food order dining KOT
  const handleCreateFoodOrder = async (order: Partial<FoodOrder>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const newOrder: FoodOrder = {
        roomNumber: "",
        guestName: "",
        items: [],
        total: 0,
        status: "Cooking" as any,
        createdAt: new Date().toISOString(),
        ...order,
        id: order.id || `fo-${Date.now()}`
      };
      db.foodOrders.unshift(newOrder);
      
      db.notifications.unshift({
        id: `n-${Date.now()}`,
        title: "New Food Order",
        message: `${newOrder.guestName} (Room ${newOrder.roomNumber}) ordered food. Sent to kitchen.`,
        type: "info",
        createdAt: new Date().toISOString(),
        read: false
      });
      
      saveOfflineDB(db);
      fetchState();
      return;
    }

    try {
      const res = await fetch("/api/food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 13. Update food order status cooking delivered
  const handleUpdateFoodOrder = async (id: string, updates: Partial<FoodOrder>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const idx = db.foodOrders.findIndex(o => o.id === id);
      if (idx !== -1) {
        const oldOrder = db.foodOrders[idx];
        const updatedOrder = { ...oldOrder, ...updates };
        db.foodOrders[idx] = updatedOrder;
        
        if (updatedOrder.status === "Delivered" && oldOrder.status !== "Delivered") {
          const invoice = db.billingInvoices.find(inv => inv.roomNumber === updatedOrder.roomNumber && inv.status === "Draft");
          if (invoice) {
            invoice.charges.push({
              description: `Food Service Order #${updatedOrder.id.slice(-4)}`,
              amount: updatedOrder.total,
              category: "Food"
            });
            let sub = 0;
            invoice.charges.forEach(c => { if (c.category !== "Taxes" && c.category !== "Discount") sub += c.amount; });
            invoice.subTotal = sub;
            const gst = Number((sub * 0.18).toFixed(2));
            invoice.charges = invoice.charges.filter(c => c.category !== "Taxes");
            invoice.charges.push({ description: "CGST - 9%", amount: Number((gst/2).toFixed(2)), category: "Taxes" });
            invoice.charges.push({ description: "SGST - 9%", amount: Number((gst/2).toFixed(2)), category: "Taxes" });
            invoice.taxes = gst;
            invoice.totalAmount = Number((sub + gst - invoice.discount).toFixed(2));
            invoice.pendingBalance = Number((invoice.totalAmount - invoice.advanceDeducted - invoice.amountPaid).toFixed(2));
          }
        }
        
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/food/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 14. Create draft stay invoice
  const handleCreateInvoice = async (inv: Partial<BillingInvoice>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const newInvoice: BillingInvoice = {
        bookingId: "",
        guestName: "",
        roomNumber: "",
        charges: [],
        subTotal: 0,
        taxes: 0,
        discount: 0,
        advanceDeducted: 0,
        totalAmount: 0,
        amountPaid: 0,
        pendingBalance: 0,
        status: "Draft" as any,
        createdAt: new Date().toISOString(),
        ...inv,
        id: inv.id || `inv-${Date.now()}`
      };
      db.billingInvoices.unshift(newInvoice);
      saveOfflineDB(db);
      fetchState();
      return;
    }

    try {
      const res = await fetch("/api/billing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(inv)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // 15. Settle invoice transaction payment
  const handleUpdateInvoice = async (id: string, updates: Partial<BillingInvoice>) => {
    if (isOffline) {
      const db = getOfflineDB();
      const idx = db.billingInvoices.findIndex(i => i.id === id);
      if (idx !== -1) {
        const updatedInvoice = { ...db.billingInvoices[idx], ...updates };
        db.billingInvoices[idx] = updatedInvoice;
        
        if (updatedInvoice.status === "Paid") {
          const booking = db.bookings.find(b => b.id === updatedInvoice.bookingId);
          if (booking) {
            booking.pendingAmount = updatedInvoice.pendingBalance;
          }
        }
        
        saveOfflineDB(db);
        fetchState();
      }
      return;
    }

    try {
      const res = await fetch(`/api/billing/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates)
      });
      if (res.ok) await fetchState();
    } catch (e) {
      console.error(e);
    }
  };

  // Click clear notification
  const handleClearNotification = async (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (isOffline) {
      const db = getOfflineDB();
      db.notifications = db.notifications.filter(n => n.id !== id);
      saveOfflineDB(db);
    }
  };

  // Main loader view before mounting sync is complete
  if (loading) {
    return (
      <div className="min-h-screen bg-brand-cream flex flex-col items-center justify-center space-y-4">
        <img src={logo} alt="Betel Leaf Resort Logo" className="h-20 w-auto object-contain mb-2 animate-pulse" />
        <div className="h-8 w-8 border-3 border-brand-orange border-t-transparent rounded-full animate-spin" />
        <p className="text-[10px] text-gray-400 font-sans tracking-wide font-medium">Syncing local JSON databases over live Node containers...</p>
      </div>
    );
  }

  const handleReadAllNotifications = async () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    if (isOffline) {
      const db = getOfflineDB();
      db.notifications = db.notifications.map(n => ({ ...n, read: true }));
      saveOfflineDB(db);
      return;
    }
    try {
      await fetch("/api/notifications/read", { method: "POST" });
    } catch (e) {
      console.error(e);
    }
  };

  // Active page router
  const renderActiveComponent = () => {
    switch (activeTab) {
      case "dashboard":
        return (
          <Dashboard 
            bookings={bookings} 
            rooms={rooms} 
            employees={employees}
            inventory={inventory}
            workAssignments={workAssignments}
            foodOrders={foodOrders} 
          />
        );
      case "bookings":
        return (
          <BookingManager 
            bookings={bookings} 
            rooms={rooms} 
            foodOrders={foodOrders}
            onCreateBooking={handleCreateBooking}
            onUpdateBooking={handleUpdateBooking}
            onDeleteBooking={handleDeleteBooking}
          />
        );
      case "rooms":
        return (
          <RoomManager 
            rooms={rooms} 
            onUpdateRoomStatus={handleUpdateRoomStatus} 
          />
        );
      case "employees":
        return (
          <EmployeeManager 
            employees={employees} 
            onAddEmployee={handleAddEmployee}
            onUpdateEmployee={handleUpdateEmployee}
            onMarkAttendance={handleMarkAttendance}
          />
        );
      case "assignments":
        return (
          <WorkAssignments 
            workAssignments={workAssignments} 
            employees={employees} 
            onCreateAssignment={handleCreateAssignment}
            onUpdateAssignment={handleUpdateAssignment}
          />
        );
      case "housekeeping":
        return (
          <Housekeeping 
            rooms={rooms} 
            employees={employees} 
            onUpdateRoomStatus={handleUpdateRoomStatus}
          />
        );
      case "inventory":
        return (
          <InventoryManager 
            inventory={inventory} 
            bookings={bookings}
            onAddInventoryItem={handleAddInventoryItem}
            onUpdateInventoryItem={handleUpdateInventoryItem}
          />
        );
      case "restaurant":
        return (
          <RestaurantManager 
            foodOrders={foodOrders} 
            rooms={rooms} 
            onCreateFoodOrder={handleCreateFoodOrder}
            onUpdateFoodOrder={handleUpdateFoodOrder}
          />
        );
      case "billing":
        return (
          <BillingPayments 
            billingInvoices={billingInvoices} 
            bookings={bookings} 
            foodOrders={foodOrders}
            onCreateInvoice={handleCreateInvoice}
            onUpdateInvoice={handleUpdateInvoice}
          />
        );
      case "food-calculator":
        return (
          <ReportsInsights 
            bookings={bookings} 
            rooms={rooms} 
            foodOrders={foodOrders} 
            inventory={inventory} 
            onlyShowCalculator={true}
          />
        );
      case "reports":
        return (
          <ReportsInsights 
            bookings={bookings} 
            rooms={rooms} 
            foodOrders={foodOrders} 
            inventory={inventory} 
          />
        );
      default:
        return <div className="text-sm font-serif">Option Segment is being developed</div>;
    }
  };

  return (
    <Layout 
      activeTab={activeTab} 
      setActiveTab={setActiveTab} 
      userRole={userRole} 
      setUserRole={setUserRole}
      notifications={notifications}
      onReadAllNotifications={handleReadAllNotifications}
    >
      {renderActiveComponent()}
    </Layout>
  );
}
