/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { 
  Room, RoomType, RoomStatus, 
  Booking, BookingStatus, 
  Employee, EmployeeRole, 
  WorkAssignment, InventoryItem, 
  FoodOrder, BillingInvoice, Notification 
} from "./types.js";

export const initialRooms: Room[] = [
  { id: "101", roomNumber: "101", type: RoomType.DELUXE_AC, status: RoomStatus.OCCUPIED, price: 4500, guestId: "b-1", guestName: "Rahul Sharma", checkoutDate: "2026-06-17", notes: "Prefers morning newspaper" },
  { id: "102", roomNumber: "102", type: RoomType.DELUXE_AC, status: RoomStatus.RESERVED, price: 4500, guestId: "b-2", guestName: "Sarah Jenkins", checkoutDate: "2026-06-19", notes: "Honeymoon setup" },
  { id: "103", roomNumber: "103", type: RoomType.DELUXE_AC, status: RoomStatus.CLEANING, price: 4500, notes: "Needs deep carpet cleaning" },
  { id: "104", roomNumber: "104", type: RoomType.DELUXE_NON_AC, status: RoomStatus.AVAILABLE, price: 3500 },
  { id: "105", roomNumber: "105", type: RoomType.DELUXE_NON_AC, status: RoomStatus.MAINTENANCE, price: 3500, notes: "AC servicing in progress" },
  { id: "201", roomNumber: "201", type: RoomType.SUITE, status: RoomStatus.OCCUPIED, price: 12000, guestId: "b-3", guestName: "Aditya Goenka", checkoutDate: "2026-06-18", notes: "Extra heavy pillows in closet" },
  { id: "202", roomNumber: "202", type: RoomType.SUITE, status: RoomStatus.AVAILABLE, price: 12000 },
  { id: "203", roomNumber: "203", type: RoomType.SUITE, status: RoomStatus.RESERVED, price: 12000, guestId: "b-4", guestName: "Vikram Malhotra", checkoutDate: "2026-06-16" },
  { id: "301", roomNumber: "301", type: RoomType.COTTAGE, status: RoomStatus.CLEANING, price: 9500, notes: "Quick floor dusting" },
  { id: "302", roomNumber: "302", type: RoomType.COTTAGE, status: RoomStatus.OCCUPIED, price: 9500, guestId: "b-5", guestName: "Nisha Patel", checkoutDate: "2026-06-20", notes: "Requested early morning tea at 7:00 AM" },
  { id: "303", roomNumber: "303", type: RoomType.COTTAGE, status: RoomStatus.AVAILABLE, price: 9500 },
  { id: "304", roomNumber: "304", type: RoomType.COTTAGE, status: RoomStatus.AVAILABLE, price: 9500 },
  { id: "401", roomNumber: "401", type: RoomType.FAMILY_ROOM, status: RoomStatus.OCCUPIED, price: 8000, guestId: "b-6", guestName: "Dr. Amit Verma", checkoutDate: "2026-06-17", notes: "Needs 1 extra cot rolled in" }
];

export const initialBookings: Booking[] = [
  {
    id: "b-1",
    guestName: "Rahul Sharma",
    phone: "+91 98765 43210",
    email: "rahul.sharma@gmail.com",
    idProofName: "Aadhaar Card (Rahul Sharma)",
    guestsCount: 2,
    roomType: RoomType.DELUXE_AC,
    roomNumber: "101",
    checkInDate: "2026-06-13",
    checkOutDate: "2026-06-17",
    extraBed: false,
    foodPackage: "Half Board (MAP)",
    specialRequests: "Needs quiet workspace, ground floor request.",
    advancePayment: 5000,
    totalAmount: 18000,
    pendingAmount: 13000,
    status: BookingStatus.CHECKED_IN,
    createdAt: "2026-06-10T12:00:00Z"
  },
  {
    id: "b-2",
    guestName: "Sarah Jenkins",
    phone: "+1 415 555 9201",
    email: "sarah.j@outlook.com",
    idProofName: "Passport (Sarah Jenkins)",
    guestsCount: 2,
    roomType: RoomType.DELUXE_AC,
    roomNumber: "102",
    checkInDate: "2026-06-16",
    checkOutDate: "2026-06-19",
    extraBed: true,
    foodPackage: "Breakfast Only",
    specialRequests: "Honeymoon decor, bouquet of lilies in room.",
    advancePayment: 10000,
    totalAmount: 14500,
    pendingAmount: 4500,
    status: BookingStatus.CONFIRMED,
    createdAt: "2026-06-12T09:30:00Z"
  },
  {
    id: "b-3",
    guestName: "Aditya Goenka",
    phone: "+91 88888 77777",
    email: "aditya@goenka-group.com",
    idProofName: "PAN Card (Aditya Goenka)",
    guestsCount: 4,
    roomType: RoomType.SUITE,
    roomNumber: "201",
    checkInDate: "2026-06-14",
    checkOutDate: "2026-06-18",
    extraBed: false,
    foodPackage: "Full Board (AP)",
    specialRequests: "VIP hosting, pickup service requested.",
    advancePayment: 25000,
    totalAmount: 48000,
    pendingAmount: 23000,
    status: BookingStatus.CHECKED_IN,
    createdAt: "2026-06-08T15:20:00Z"
  },
  {
    id: "b-4",
    guestName: "Vikram Malhotra",
    phone: "+91 99999 88888",
    email: "vikram@malhotrastores.com",
    idProofName: "Aadhaar Card (Vikram Malhotra)",
    guestsCount: 2,
    roomType: RoomType.SUITE,
    roomNumber: "203",
    checkInDate: "2026-06-15",
    checkOutDate: "2026-06-16",
    extraBed: false,
    foodPackage: "Breakfast Only",
    specialRequests: "Quick checklist, check-in by noon.",
    advancePayment: 12000,
    totalAmount: 12000,
    pendingAmount: 0,
    status: BookingStatus.CONFIRMED,
    createdAt: "2026-06-14T11:45:00Z"
  },
  {
    id: "b-5",
    guestName: "Nisha Patel",
    phone: "+91 75678 12345",
    email: "nisha.patel@yahoo.com",
    idProofName: "Aadhaar Card (Nisha Patel)",
    guestsCount: 1,
    roomType: RoomType.COTTAGE,
    roomNumber: "302",
    checkInDate: "2026-06-15",
    checkOutDate: "2026-06-20",
    extraBed: false,
    foodPackage: "Half Board (MAP)",
    specialRequests: "Wants premium view towards mountains.",
    advancePayment: 15000,
    totalAmount: 47500,
    pendingAmount: 32500,
    status: BookingStatus.CHECKED_IN,
    createdAt: "2026-06-11T13:10:00Z"
  },
  {
    id: "b-6",
    guestName: "Dr. Amit Verma",
    phone: "+91 90123 45678",
    email: "amitverma.doc@gmail.com",
    idProofName: "Driving License (Amit Verma)",
    guestsCount: 5,
    roomType: RoomType.FAMILY_ROOM,
    roomNumber: "401",
    checkInDate: "2026-06-12",
    checkOutDate: "2026-06-17",
    extraBed: true,
    foodPackage: "Full Board (AP)",
    specialRequests: "Senior citizen in group, ground accessibility check.",
    advancePayment: 15000,
    totalAmount: 43200,
    pendingAmount: 28200,
    status: BookingStatus.CHECKED_IN,
    createdAt: "2026-06-05T10:15:00Z"
  },
  {
    id: "b-7",
    guestName: "Pooja Hegde",
    phone: "+91 91234 56789",
    email: "pooja.hegde@hotmail.com",
    idProofName: "Aadhaar (Pooja Hegde)",
    guestsCount: 2,
    roomType: RoomType.COTTAGE,
    roomNumber: "301",
    checkInDate: "2026-06-17",
    checkOutDate: "2026-06-20",
    extraBed: false,
    foodPackage: "None",
    specialRequests: "Express check-in request.",
    advancePayment: 0,
    totalAmount: 28500,
    pendingAmount: 28500,
    status: BookingStatus.PENDING,
    createdAt: "2026-06-15T08:00:00Z"
  },
  {
    id: "b-8",
    guestName: "Aishwarya Sen",
    phone: "+91 98310 98310",
    email: "aishwarya.sen@outlook.com",
    idProofName: "Aadhaar Card (Aishwarya Sen)",
    guestsCount: 2,
    roomType: RoomType.COTTAGE,
    roomNumber: "303",
    checkInDate: "2026-06-18",
    checkOutDate: "2026-06-21",
    extraBed: false,
    foodPackage: "Full Board (AP)",
    specialRequests: "Needs fresh fruits, beach views.",
    advancePayment: 8000,
    totalAmount: 28500,
    pendingAmount: 20500,
    status: BookingStatus.CONFIRMED,
    createdAt: "2026-06-16T14:15:00Z"
  },
  {
    id: "b-9",
    guestName: "Marcus Aurelius",
    phone: "+39 06 555 1234",
    email: "marcus.stoic@rome.it",
    idProofName: "Passport (Marcus Aurelius)",
    guestsCount: 1,
    roomType: RoomType.SUITE,
    roomNumber: "202",
    checkInDate: "2026-06-19",
    checkOutDate: "2026-06-22",
    extraBed: false,
    foodPackage: "Breakfast Only",
    specialRequests: "Quiet room, extra writing desk.",
    advancePayment: 15000,
    totalAmount: 36000,
    pendingAmount: 21000,
    status: BookingStatus.PENDING,
    createdAt: "2026-06-17T09:40:00Z"
  },
  {
    id: "b-10",
    guestName: "Devendra Fadnavis",
    phone: "+91 90000 11111",
    email: "devendra.f@gov.in",
    idProofName: "Aadhaar Card (Devendra Fadnavis)",
    guestsCount: 4,
    roomType: RoomType.COTTAGE,
    roomNumber: "304",
    checkInDate: "2026-06-12",
    checkOutDate: "2026-06-15",
    extraBed: true,
    foodPackage: "Half Board (MAP)",
    specialRequests: "Z+ security layout, direct access path.",
    advancePayment: 20000,
    totalAmount: 33000,
    pendingAmount: 0,
    status: BookingStatus.CHECKED_OUT,
    createdAt: "2026-06-05T11:00:00Z"
  }
];

export const initialEmployees: Employee[] = [
  { id: "e-1", name: "Anand Raj", role: EmployeeRole.MANAGER, department: "Administration", phone: "+91 91111 22222", salary: 75000, joiningDate: "2024-01-10", shiftTiming: "Morning (7 AM - 3 PM)", status: "Active", attendance: { "2026-06-15": "Present" } },
  { id: "e-2", name: "Sunita Deshmukh", role: EmployeeRole.RECEPTIONIST, department: "Front Office", phone: "+91 93333 44444", salary: 32000, joiningDate: "2024-05-15", shiftTiming: "Morning (7 AM - 3 PM)", status: "Active", attendance: { "2026-06-15": "Present" } },
  { id: "e-3", name: "Suresh Gowda", role: EmployeeRole.HOUSEKEEPING, department: "Housekeeping", phone: "+91 94444 55555", salary: 18000, joiningDate: "2024-06-01", shiftTiming: "Morning (7 AM - 3 PM)", status: "Active", attendance: { "2026-06-15": "Present" } },
  { id: "e-4", name: "Chef Harpal Singh", role: EmployeeRole.CHEF, department: "Kitchen", phone: "+91 96666 77777", salary: 55000, joiningDate: "2023-11-20", shiftTiming: "Morning (7 AM - 3 PM)", status: "Active", attendance: { "2026-06-15": "Present" } },
  { id: "e-5", name: "Ramesh Kumar", role: EmployeeRole.WAITER, department: "Restaurant", phone: "+91 97777 88888", salary: 16000, joiningDate: "2025-02-12", shiftTiming: "Evening (3 PM - 11 PM)", status: "Active", attendance: { "2026-06-15": "Present" } },
  { id: "e-6", name: "Jagdish Prasad", role: EmployeeRole.SECURITY, department: "Security", phone: "+91 98888 99999", salary: 22000, joiningDate: "2023-04-01", shiftTiming: "Night (11 PM - 7 AM)", status: "Active", attendance: { "2026-06-15": "Present" } },
  { id: "e-7", name: "Vinod Joshi", role: EmployeeRole.MAINTENANCE, department: "Engineering", phone: "+91 99999 00000", salary: 26000, joiningDate: "2024-08-15", shiftTiming: "Morning (7 AM - 3 PM)", status: "Active", attendance: { "2026-06-15": "Present" } },
];

export const initialWorkAssignments: WorkAssignment[] = [
  { id: "t-1", taskName: "Suite 103 Dusting/Sanitization", category: "Room cleaning", description: "Deep dust all tabletops, disinfect switches, arrange fresh bath linen.", assignedToId: "e-3", assignedToName: "Suresh Gowda", dueTime: "2026-06-16T12:00:00Z", priority: "High", status: "In progress", roomNumber: "103", createdAt: "2026-06-15T20:00:00Z" },
  { id: "t-2", taskName: "Cottage 301 Cleaning", category: "Room cleaning", description: "Prepare 301. Sweep balcony, mop floor, and replenish high-end bathroom amenities. Guest checked-out.", assignedToId: "e-3", assignedToName: "Suresh Gowda", dueTime: "2026-06-16T14:30:00Z", priority: "High", status: "Pending", roomNumber: "301", createdAt: "2026-06-15T21:30:00Z" },
  { id: "t-3", taskName: "Suite 201 Tea Service", category: "Food service", description: "Prepare specialized Darjeeling Tea and assorted biscuits for Room 201.", assignedToId: "e-5", assignedToName: "Ramesh Kumar", dueTime: "2026-06-16T17:00:00Z", priority: "Medium", status: "Pending", roomNumber: "201", createdAt: "2026-06-15T22:10:00Z" },
  { id: "t-4", taskName: "Pool filter clean", category: "Pool cleaning", description: "Clean standard pool debris filter and balance chlorine content.", assignedToId: "e-7", assignedToName: "Vinod Joshi", dueTime: "2026-06-16T10:00:00Z", priority: "Low", status: "Completed", createdAt: "2026-06-15T06:00:00Z" },
  { id: "t-5", taskName: "Cottage 303 Welcome Basket Setup", category: "Linen", description: "Place fresh tropical fruits, organic coconut water bottles, and hand-written welcome note.", assignedToId: "e-2", assignedToName: "Sunita Deshmukh", dueTime: "2026-06-18T14:00:00Z", priority: "Medium", status: "Pending", roomNumber: "303", createdAt: "2026-06-18T10:00:00Z" },
  { id: "t-6", taskName: "Garden Lawn Mowing", category: "Pool cleaning", description: "Trim grass around pool area and beach volleyball court before evening guests check-in.", assignedToId: "e-7", assignedToName: "Vinod Joshi", dueTime: "2026-06-18T16:00:00Z", priority: "Low", status: "In progress", createdAt: "2026-06-18T09:30:00Z" }
];

export const initialInventory: InventoryItem[] = [
  { id: "i-1", name: "Premium Basmati Rice", category: "Kitchen stock", quantity: 120, minStock: 30, supplier: "Heritage Grain Corp", purchaseDate: "2026-06-05", cost: 140 },
  { id: "i-2", name: "Soft Cotton Towel Sets", category: "Linen", quantity: 15, minStock: 25, supplier: "Luxury Linen Supplies", purchaseDate: "2026-05-18", cost: 450 },
  { id: "i-3", name: "Organic Lavender Shampoo", category: "Toiletries", quantity: 80, minStock: 20, supplier: "Clean Green Cosmeceuticals", purchaseDate: "2026-06-01", cost: 75 },
  { id: "i-4", name: "Disinfectant Spray Liters", category: "Cleaning supplies", quantity: 8, minStock: 15, supplier: "Bharat Hygienics", purchaseDate: "2026-06-04", cost: 180 },
  { id: "i-5", name: "Premium Ground Coffee (KG)", category: "Beverages", quantity: 3.5, minStock: 5.0, supplier: "Coorg Estate Direct", purchaseDate: "2026-06-11", cost: 850 },
  { id: "i-6", name: "Fresh Milk Cartons (1L)", category: "Food stock", quantity: 24, minStock: 10, supplier: "Sai Dairy Cooperative", purchaseDate: "2026-06-15", cost: 60 }
];

export const initialFoodOrders: FoodOrder[] = [
  {
    id: "fo-1",
    roomNumber: "101",
    guestName: "Rahul Sharma",
    items: [
      { name: "Butter Paneer Masala & Naan Basket", quantity: 1, price: 420 },
      { name: "Virgin Mint Mojito", quantity: 2, price: 150 }
    ],
    total: 720,
    status: "Delivered",
    createdAt: "2026-06-15T19:30:00Z"
  },
  {
    id: "fo-2",
    roomNumber: "302",
    guestName: "Nisha Patel",
    items: [
      { name: "Resort Special Club Sandwich with Fries", quantity: 1, price: 290 },
      { name: "Hot Cappuccino", quantity: 1, price: 120 }
    ],
    total: 410,
    status: "Cooking",
    createdAt: "2026-06-15T22:15:00Z"
  },
  {
    id: "fo-3",
    roomNumber: "201",
    guestName: "Aditya Goenka",
    items: [
      { name: "Resort Special Club Sandwich with Fries", quantity: 2, price: 290 },
      { name: "Fresh Pineapple Juice", quantity: 2, price: 120 }
    ],
    total: 820,
    status: "Delivered",
    createdAt: "2026-06-15T20:15:00Z"
  },
  {
    id: "fo-4",
    roomNumber: "401",
    guestName: "Dr. Amit Verma",
    items: [
      { name: "Butter Paneer Masala & Naan Basket", quantity: 1, price: 420 },
      { name: "Hot Cappuccino", quantity: 1, price: 120 }
    ],
    total: 540,
    status: "Cooking",
    createdAt: "2026-06-16T08:30:00Z"
  }
];

export const initialBillingInvoices: BillingInvoice[] = [
  {
    id: "inv-1001",
    bookingId: "b-1",
    guestName: "Rahul Sharma",
    roomNumber: "101",
    charges: [
      { description: "Room Charge (Deluxe AC) - 4 Nights", amount: 18000, category: "Room" },
      { description: "Butter Paneer & Mojito Dinner (fo-1)", amount: 720, category: "Food" },
      { description: "CGST - 9%", amount: 1684.8, category: "Taxes" },
      { description: "SGST - 9%", amount: 1684.8, category: "Taxes" }
    ],
    subTotal: 18720,
    taxes: 3369.6,
    discount: 0,
    advanceDeducted: 5000,
    totalAmount: 22089.6,
    amountPaid: 5000,
    pendingBalance: 17089.6,
    status: "Draft",
    createdAt: "2026-06-15T20:00:00Z"
  },
  {
    id: "inv-1002",
    bookingId: "b-2",
    guestName: "Sarah Jenkins",
    roomNumber: "102",
    charges: [
      { description: "Room Charge (Deluxe AC) - 3 Nights", amount: 13500, category: "Room" },
      { description: "Royal Extra Bed Roll Charge", amount: 1000, category: "Room" },
      { description: "CGST - 9%", amount: 1305, category: "Taxes" },
      { description: "SGST - 9%", amount: 1305, category: "Taxes" }
    ],
    subTotal: 14500,
    taxes: 2610,
    discount: 500,
    advanceDeducted: 10000,
    totalAmount: 16610,
    amountPaid: 16610,
    pendingBalance: 0,
    status: "Paid",
    createdAt: "2026-06-16T10:00:00Z"
  },
  {
    id: "inv-1003",
    bookingId: "b-4",
    guestName: "Vikram Malhotra",
    roomNumber: "203",
    charges: [
      { description: "Room Charge (Suite Luxury) - 1 Night", amount: 12000, category: "Room" },
      { description: "CGST - 9%", amount: 1080, category: "Taxes" },
      { description: "SGST - 9%", amount: 1080, category: "Taxes" }
    ],
    subTotal: 12000,
    taxes: 2160,
    discount: 0,
    advanceDeducted: 12000,
    totalAmount: 14160,
    amountPaid: 14160,
    pendingBalance: 0,
    status: "Paid",
    createdAt: "2026-06-16T11:00:00Z"
  },
  {
    id: "inv-1004",
    bookingId: "b-10",
    guestName: "Devendra Fadnavis",
    roomNumber: "304",
    charges: [
      { description: "Room Charge (Cottage) - 3 Nights", amount: 28500, category: "Room" },
      { description: "Royal Extra Bed Roll Charge", amount: 4500, category: "Room" },
      { description: "CGST - 9%", amount: 2970, category: "Taxes" },
      { description: "SGST - 9%", amount: 2970, category: "Taxes" }
    ],
    subTotal: 33000,
    taxes: 5940,
    discount: 1000,
    advanceDeducted: 20000,
    totalAmount: 37940,
    amountPaid: 37940,
    pendingBalance: 0,
    status: "Paid",
    createdAt: "2026-06-15T09:00:00Z"
  }
];

export const initialNotifications: Notification[] = [
  { id: "n-1", title: "New Booking Created", message: "Guest Pooja Hegde created booking b-7 for Cottage.", type: "info", createdAt: "2026-06-15T08:00:00Z", read: false },
  { id: "n-2", title: "Low Stock Alert: Towels", message: "Soft Cotton Towel Sets count (15) is below minimum required stock (25).", type: "warning", createdAt: "2026-06-15T10:00:00Z", read: false },
  { id: "n-3", title: "Low Stock Alert: Disinfectant", message: "Disinfectant Spray Liters count (8) is below minimum of (15).", type: "warning", createdAt: "2026-06-15T12:00:00Z", read: false },
  { id: "n-4", title: "Check-in Complete", message: "Nisha Patel checked into Cottage Room 302.", type: "success", createdAt: "2026-06-15T13:10:00Z", read: true }
];
