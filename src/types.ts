/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum RoomType {
  DELUXE_AC = "Deluxe AC",
  DELUXE_NON_AC = "Deluxe Non-AC",
  SUITE = "Suite",
  COTTAGE = "Cottage",
  FAMILY_ROOM = "Family Room"
}

export enum RoomStatus {
  AVAILABLE = "Available", // Green
  OCCUPIED = "Occupied",   // Red
  CLEANING = "Cleaning",   // Yellow
  RESERVED = "Reserved",   // Blue
  MAINTENANCE = "Maintenance" // Grey
}

export interface Room {
  id: string; // matches roomNumber
  roomNumber: string;
  type: RoomType;
  status: RoomStatus;
  price: number;
  guestId?: string;
  guestName?: string;
  checkoutDate?: string;
  notes?: string;
}

export enum BookingStatus {
  CONFIRMED = "Confirmed",
  PENDING = "Pending",
  CHECKED_IN = "Checked-in",
  CHECKED_OUT = "Checked-out",
  CANCELLED = "Cancelled"
}

export interface Booking {
  id: string;
  guestName: string;
  phone: string;
  email: string;
  idProofUrl?: string; // Aadhaar / passport info
  idProofName?: string;
  guestsCount: number;
  roomType: RoomType;
  roomNumber: string;
  checkInDate: string;
  checkOutDate: string;
  extraBed: boolean;
  foodPackage: string; // "None", "Breakfast Only", "Half Board (MAP)", "Full Board (AP)"
  specialRequests?: string;
  advancePayment: number;
  totalAmount: number;
  pendingAmount: number;
  status: BookingStatus;
  createdAt: string;
}

export enum EmployeeRole {
  RECEPTIONIST = "Receptionist",
  HOUSEKEEPING = "Housekeeping",
  MANAGER = "Manager",
  CHEF = "Chef",
  WAITER = "Waiter",
  SECURITY = "Security",
  MAINTENANCE = "Maintenance"
}

export interface Employee {
  id: string;
  name: string;
  role: EmployeeRole;
  department: string;
  phone: string;
  salary: number;
  joiningDate: string;
  shiftTiming: "Morning (7 AM - 3 PM)" | "Evening (3 PM - 11 PM)" | "Night (11 PM - 7 AM)";
  status: "Active" | "Inactive";
  attendance: { [date: string]: "Present" | "Absent" | "Half-day" | "Leave" };
}

export interface WorkAssignment {
  id: string;
  taskName: string;
  category: "Room cleaning" | "Guest luggage" | "Food service" | "Pool cleaning" | "Garden maintenance" | "Event setup" | "Misc";
  description: string;
  assignedToId: string; // Employee ID
  assignedToName: string;
  dueTime: string;
  priority: "High" | "Medium" | "Low";
  status: "Pending" | "In progress" | "Completed";
  roomNumber?: string;
  createdAt: string;
}

export interface InventoryItem {
  id: string;
  name: string;
  category: "Kitchen stock" | "Cleaning supplies" | "Room amenities" | "Food stock" | "Beverages" | "Linen" | "Toiletries";
  quantity: number;
  minStock: number;
  supplier: string;
  purchaseDate: string;
  cost: number;
}

export interface FoodOrderItem {
  name: string;
  quantity: number;
  price: number;
}

export interface FoodOrder {
  id: string;
  roomNumber: string;
  guestName: string;
  items: FoodOrderItem[];
  total: number;
  status: "Pending" | "Cooking" | "Delivered" | "Cancelled";
  createdAt: string;
}

export interface ChargeItem {
  description: string;
  amount: number;
  category: "Room" | "Food" | "Services" | "Extra Bed" | "Taxes" | "Discount";
}

export interface BillingInvoice {
  id: string;
  bookingId: string;
  guestName: string;
  roomNumber: string;
  charges: ChargeItem[];
  subTotal: number;
  taxes: number;
  discount: number;
  advanceDeducted: number;
  totalAmount: number;
  amountPaid: number;
  pendingBalance: number;
  paymentMethod?: "Cash" | "UPI" | "Card" | "Bank Transfer";
  status: "Draft" | "Paid" | "Unpaid";
  createdAt: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  type: "info" | "warning" | "success" | "danger";
  createdAt: string;
  read: boolean;
}

export enum UserRole {
  ADMIN = "Admin",
  MANAGER = "Manager",
  RECEPTION = "Reception",
  STAFF = "Staff"
}
