/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Plus, Search, User, Phone, Mail, FileText, Calendar, 
  Users, Layers, Bed, CreditCard, ChevronRight, CheckCircle2, 
  X, Trash2, Printer, Send 
} from "lucide-react";
import { 
  Booking, BookingStatus, Room, RoomType, RoomStatus, FoodOrder 
} from "../types.js";

interface BookingManagerProps {
  bookings: Booking[];
  rooms: Room[];
  foodOrders: FoodOrder[];
  onCreateBooking: (booking: Partial<Booking>) => void;
  onUpdateBooking: (id: string, updates: Partial<Booking>) => void;
  onDeleteBooking: (id: string) => void;
}

export default function BookingManager({
  bookings,
  rooms,
  foodOrders,
  onCreateBooking,
  onUpdateBooking,
  onDeleteBooking
}: BookingManagerProps) {
  const [filterStatus, setFilterStatus] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [newBookingFormOpen, setNewBookingFormOpen] = useState(false);
  const [selectedBookingForInvoice, setSelectedBookingForInvoice] = useState<Booking | null>(null);
  const [waModalData, setWaModalData] = useState<{ open: boolean; phone: string; message: string; template: string } | null>(null);

  // Guest loyalty and lifetime value statistics helper
  const getGuestLoyalty = (phone: string, email: string) => {
    const normalizedPhone = phone.replace(/\s+/g, "").replace(/[+\-()]/g, "");
    const matched = bookings.filter(b => {
      const p = b.phone.replace(/\s+/g, "").replace(/[+\-()]/g, "");
      const phoneMatch = p && p.length > 5 && normalizedPhone && normalizedPhone.length > 5 && p === normalizedPhone;
      const emailMatch = b.email && email && b.email.toLowerCase().trim() === email.toLowerCase().trim();
      return phoneMatch || emailMatch;
    });

    const count = matched.length;
    const ltv = matched.reduce((sum, b) => sum + b.totalAmount, 0);

    let tier = "New Guest";
    let color = "bg-slate-50 text-slate-600 border-slate-200";
    if (count >= 3) {
      tier = "VIP Patron";
      color = "bg-amber-50 text-amber-700 border-amber-300 font-bold shadow-sm";
    } else if (count >= 2) {
      tier = "Repeat Guest";
      color = "bg-blue-50 text-blue-700 border-blue-200 font-bold";
    }

    return { tier, color, count, ltv };
  };

  // Form Fields State
  const [guestName, setGuestName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [idProofName, setIdProofName] = useState("Aadhaar Card");
  const [guestsCount, setGuestsCount] = useState(2);
  const [roomType, setRoomType] = useState<RoomType>(RoomType.DELUXE_AC);
  const [roomNumber, setRoomNumber] = useState("");
  const [checkInDate, setCheckInDate] = useState("2026-06-16");
  const [checkOutDate, setCheckOutDate] = useState("2026-06-19");
  const [extraBed, setExtraBed] = useState(false);
  const [foodPackage, setFoodPackage] = useState("Breakfast Only");
  const [specialRequests, setSpecialRequests] = useState("");
  const [advancePayment, setAdvancePayment] = useState(0);

  // Dynamic values based on inputs
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [totalAmount, setTotalAmount] = useState(0);

  // Room type default prices
  const roomPrices: Record<RoomType, number> = {
    [RoomType.DELUXE_AC]: 4500,
    [RoomType.DELUXE_NON_AC]: 3500,
    [RoomType.SUITE]: 12000,
    [RoomType.COTTAGE]: 9500,
    [RoomType.FAMILY_ROOM]: 8000
  };

  // Recalculate Available Rooms for form
  useEffect(() => {
    const matching = rooms.filter(r => r.type === roomType && (r.status === RoomStatus.AVAILABLE || r.status === RoomStatus.CLEANING));
    setAvailableRooms(matching);
    if (matching.length > 0) {
      setRoomNumber(matching[0].roomNumber);
    } else {
      setRoomNumber("");
    }
  }, [roomType, rooms]);

  // Recalculate Booking Total Price
  useEffect(() => {
    // calculate nights
    const d1 = new Date(checkInDate);
    const d2 = new Date(checkOutDate);
    const diffTime = d2.getTime() - d1.getTime();
    const nights = Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
    
    let baseRate = roomPrices[roomType] * nights;
    if (extraBed) {
      baseRate += 1500 * nights; // INR 1500 per extra bed night
    }
    // food packages additions
    if (foodPackage === "Half Board (MAP)") baseRate += 1000 * guestsCount * nights;
    if (foodPackage === "Full Board (AP)") baseRate += 2000 * guestsCount * nights;

    setTotalAmount(baseRate);
  }, [checkInDate, checkOutDate, roomType, extraBed, foodPackage, guestsCount]);

  // Submission handler
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestName || !phone || !email || !roomNumber) {
      alert("Please complete guest name, telephone, email address and room selection.");
      return;
    }

    const payload: Partial<Booking> = {
      guestName,
      phone,
      email,
      idProofName: `${idProofName} (Registered)`,
      guestsCount,
      roomType,
      roomNumber,
      checkInDate,
      checkOutDate,
      extraBed,
      foodPackage,
      specialRequests,
      advancePayment: Number(advancePayment),
      totalAmount,
      pendingAmount: Number(totalAmount - advancePayment),
      status: BookingStatus.CONFIRMED
    };

    onCreateBooking(payload);
    
    // reset form
    setGuestName("");
    setPhone("");
    setEmail("");
    setAdvancePayment(0);
    setSpecialRequests("");
    setNewBookingFormOpen(false);
  };

  // Filter Bookings list
  const filteredBookings = bookings.filter(booking => {
    const statusMatch = filterStatus === "All" || booking.status === filterStatus;
    const searchMatch = 
      booking.guestName.toLowerCase().includes(searchQuery.toLowerCase()) || 
      booking.phone.includes(searchQuery) ||
      booking.roomNumber.includes(searchQuery);
    return statusMatch && searchMatch;
  });

  // Action: Check-in Guest
  const handleCheckInGroup = (booking: Booking) => {
    onUpdateBooking(booking.id, { status: BookingStatus.CHECKED_IN });
    // Trigger notification
    triggerWhatsAppMessage(booking, "check-in");
  };

  // Action: Check-out Guest
  const handleCheckOutGroup = (booking: Booking) => {
    onUpdateBooking(booking.id, { status: BookingStatus.CHECKED_OUT });
    // Trigger receipt notification
    triggerWhatsAppMessage(booking, "invoice");
  };

  // WhatsApp simulation modal trigger
  const triggerWhatsAppMessage = (booking: Booking, type: "confirm" | "check-in" | "invoice") => {
    let msg = "";
    if (type === "confirm") {
      msg = `Welcome! Hello ${booking.guestName}, your prestigious seafront stay at *Betel Leaf Resort* is CONFIRMED. Room Number: ${booking.roomNumber} (${booking.roomType}). Check-in: ${booking.checkInDate}. Present this upon arrival. Thank you!`;
    } else if (type === "check-in") {
      msg = `Welcome to Luxury! ${booking.guestName}, you are successfully CHECKED-IN to Room ${booking.roomNumber} at *Betel Leaf Resort*. Enjoy our beachside garden pool. Press 9 for concierge help.`;
    } else {
      msg = `Thank you ${booking.guestName}! Your checkout invoice is prepared. Total amount: ₹${booking.totalAmount.toLocaleString()} (Paid: ₹${(booking.totalAmount - booking.pendingAmount).toLocaleString()}). Outstanding Paid on check-out. Hope you had a wonderful holiday!`;
    }

    setWaModalData({
      open: true,
      phone: booking.phone,
      message: msg,
      template: type.toUpperCase()
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Header bar controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-sans font-extrabold text-slate-900 tracking-tight">Reservations Desk</h2>
          <p className="text-xs text-slate-500 font-sans">Configure guest itineraries, check-in schedules, and visual GST bills</p>
        </div>
        <button
          id="btn-trigger-add-booking"
          onClick={() => setNewBookingFormOpen(true)}
          className="flex items-center space-x-2 bg-brand-orange text-white hover:bg-brand-brown transition-all px-4 py-2.5 text-xs rounded-xl font-bold font-sans shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>New Reservation</span>
        </button>
      </div>

      {/* Booking Filter & Search Hub */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Dynamic Status Tabs */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-none">
          {["All", "Confirmed", "Checked-in", "Checked-out", "Pending", "Cancelled"].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3.5 py-1.5 text-xs rounded-lg font-sans font-semibold transition-colors shrink-0 cursor-pointer ${
                filterStatus === st 
                  ? "bg-brand-orange text-white shadow-sm font-bold" 
                  : "bg-slate-50 text-slate-600 hover:bg-slate-100 border border-slate-200/10"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Guest Directory Search Bar */}
        <div className="relative w-full md:w-80">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            id="search-booking-input"
            placeholder="Search guest, room or contact..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 text-xs rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange focus:border-brand-orange bg-slate-50/50 text-slate-800 font-medium"
          />
        </div>

      </div>

      {/* New Booking Form Modal Drawer */}
      {newBookingFormOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setNewBookingFormOpen(false)} />
          
          <div className="bg-white w-full sm:max-w-2xl rounded-t-2xl sm:rounded-2xl border border-slate-200 shadow-2xl relative z-10 overflow-hidden flex flex-col max-h-[95vh] sm:max-h-[90vh]">
            
            {/* Form Header */}
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center border-b border-slate-800">
              <span className="font-sans text-sm font-bold tracking-wide uppercase flex items-center gap-1.5">
                <Bed size={16} className="text-brand-orange animate-pulse" /> Reserve Luxury Stay Segment
              </span>
              <button 
                onClick={() => setNewBookingFormOpen(false)}
                className="text-slate-400 hover:text-white transition-colors animate-none"
              >
                <X size={18} />
              </button>
            </div>

            {/* Scrollable Form Body */}
            <form onSubmit={handleSubmit} className="p-5 overflow-y-auto space-y-4 text-xs font-sans">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Guest General */}
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Lead Guest Full Name *</label>
                  <div className="relative">
                    <User size={12} className="absolute left-2.5 top-3 text-slate-400" />
                    <input
                      type="text"
                      id="form-guest-name"
                      required
                      value={guestName}
                      onChange={(e) => setGuestName(e.target.value)}
                      placeholder="e.g. Maharaja Sawai Singh"
                      className="w-full pl-8 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium"
                    />
                  </div>
                </div>

                {/* Telephone */}
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Contact Phone (WhatsApp) *</label>
                  <div className="relative">
                    <Phone size={12} className="absolute left-2.5 top-3 text-slate-400" />
                    <input
                      type="tel"
                      id="form-guest-phone"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 99000 88000"
                      className="w-full pl-8 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium font-mono"
                    />
                  </div>
                </div>

                {/* Lead Email */}
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Email Address *</label>
                  <div className="relative">
                    <Mail size={12} className="absolute left-2.5 top-3 text-slate-400" />
                    <input
                      type="email"
                      id="form-guest-email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. guest@betelleafresort.in"
                      className="w-full pl-8 pr-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium"
                    />
                  </div>
                </div>

                {/* ID Proof Selection */}
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Government ID Proof Type</label>
                  <select
                    value={idProofName}
                    onChange={(e) => setIdProofName(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange bg-white text-slate-800 font-medium"
                  >
                    <option value="Aadhaar Card">Aadhaar National Card</option>
                    <option value="Passport Copy">International Passport</option>
                    <option value="Driver License">Indian Driving License</option>
                    <option value="PAN Card">PAN Card Identity</option>
                  </select>
                </div>

              </div>

              {/* Rooming Details */}
              <div className="border-t border-dashed border-slate-200 pt-3">
                <h5 className="font-sans font-bold text-brand-orange uppercase tracking-wider text-[11px] mb-2.5">Stay Specifications</h5>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  
                  {/* Classification selection */}
                  <div className="space-y-1">
                    <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Room Classification</label>
                    <select
                      value={roomType}
                      onChange={(e) => setRoomType(e.target.value as RoomType)}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange bg-white text-slate-800 font-medium"
                    >
                      {Object.values(RoomType).map((t) => (
                        <option key={t} value={t}>{t} (₹{roomPrices[t]}/N)</option>
                      ))}
                    </select>
                  </div>

                  {/* Room number allocation */}
                  <div className="space-y-1">
                    <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Assign Available Room *</label>
                    <select
                      value={roomNumber}
                      onChange={(e) => setRoomNumber(e.target.value)}
                      required
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange bg-white text-slate-800 font-medium"
                    >
                      {availableRooms.length === 0 ? (
                        <option value="">No Empty Rooms (Select other category)</option>
                      ) : (
                        availableRooms.map((r) => (
                          <option key={r.roomNumber} value={r.roomNumber}>Room {r.roomNumber} ({r.status})</option>
                        ))
                      )}
                    </select>
                  </div>

                  {/* Passengers count */}
                  <div className="space-y-1">
                    <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Adults & Children Count</label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={8}
                      value={guestsCount}
                      onChange={(e) => setGuestsCount(Number(e.target.value))}
                      className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium"
                    />
                  </div>

                </div>
              </div>

              {/* Dates and pricing segment */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Check In Date */}
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Check-In Stay Date</label>
                  <input
                    type="date"
                    required
                    value={checkInDate}
                    onChange={(e) => setCheckInDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium"
                  />
                </div>

                {/* Check Out Date */}
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Check-Out Departure Date</label>
                  <input
                    type="date"
                    required
                    value={checkOutDate}
                    onChange={(e) => setCheckOutDate(e.target.value)}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium"
                  />
                </div>

              </div>

              {/* Ammenities extras */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 bg-slate-50 p-3.5 rounded-xl border border-slate-100">
                
                <div className="space-y-1.5 flex flex-col justify-center">
                  <label className="flex items-center space-x-2 text-slate-700 cursor-pointer font-sans font-semibold">
                    <input
                      type="checkbox"
                      checked={extraBed}
                      onChange={(e) => setExtraBed(e.target.checked)}
                      className="rounded text-brand-orange focus:ring-brand-orange h-4 w-4 cursor-pointer"
                    />
                    <span>Add Royal Extra Bed Roll (+₹1,500/N)</span>
                  </label>
                </div>

                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[10px] uppercase tracking-wider">Dining Food Package</label>
                  <select
                    value={foodPackage}
                    onChange={(e) => setFoodPackage(e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-orange bg-white text-slate-800 font-medium"
                  >
                    <option value="None">Room Only (No Food)</option>
                    <option value="Breakfast Only">Breakfast Buffet Included</option>
                    <option value="Half Board (MAP)">Half Board (MAP - Breakfast + Dinner)</option>
                    <option value="Full Board (AP)">Full Board (AP - All Meals Buffet)</option>
                  </select>
                </div>

              </div>

              {/* Advance and comments */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Guest Special Reminders</label>
                  <input
                    type="text"
                    value={specialRequests}
                    onChange={(e) => setSpecialRequests(e.target.value)}
                    placeholder="e.g. Wheelchair access, honey decor"
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-sans font-bold text-slate-700 block text-[11px] uppercase tracking-wider">Received Advance Receipt (₹) *</label>
                  <input
                    type="number"
                    max={totalAmount}
                    value={advancePayment}
                    onChange={(e) => setAdvancePayment(Number(e.target.value))}
                    className="w-full px-3 py-2.5 border border-slate-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-medium font-mono"
                  />
                </div>

              </div>

              {/* Computed Billing overview */}
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 flex justify-between items-center">
                <div>
                  <p className="text-[10px] uppercase tracking-wider font-sans text-slate-505 font-bold leading-none">Stay Net Calculated Total</p>
                  <p className="text-xl font-sans font-extrabold text-brand-orange mt-1.5">₹{totalAmount.toLocaleString()}</p>
                </div>
                <div className="text-right">
                  <p className="text-[11px] font-semibold text-slate-500">Advance Paid: ₹{advancePayment.toLocaleString()}</p>
                  <p className="text-xs font-bold text-slate-800 mt-1">Balance Pending: ₹{(totalAmount - advancePayment).toLocaleString()}</p>
                </div>
              </div>

              {/* Submit panel buttons */}
              <div className="flex justify-end space-x-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNewBookingFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-xs text-slate-500 rounded-lg hover:bg-slate-50 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-brand-orange text-white text-xs font-bold rounded-lg hover:bg-brand-brown transition-colors shadow-sm cursor-pointer"
                >
                  Confirm Reservation & Dispatch WA
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* Main Reservation Cards List Layout - Optimized for supreme breathing room and high-end scannability */}
      <div id="bookings-catalog-container" className="w-full">
        {filteredBookings.length === 0 ? (
          <div className="bg-white p-16 text-center rounded-2xl border border-slate-100 shadow-sm max-w-lg mx-auto">
            <User size={36} className="mx-auto text-slate-300 mb-3" />
            <p className="text-base font-sans font-bold text-slate-700">No Reservations Found</p>
            <p className="text-xs text-slate-400 mt-1.5 font-medium">Try resetting your filters or search terms.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredBookings.map((b) => {
              const loyalty = getGuestLoyalty(b.phone, b.email);
              return (
                <div 
                  key={b.id} 
                  className="bg-white rounded-2xl border border-slate-200 shadow-[0_2px_12px_rgba(0,0,0,0.01)] hover:shadow-[0_8px_24px_rgba(0,0,0,0.03)] hover:border-brand-orange/30 transition-all p-5 flex flex-col justify-between"
                >
                  {/* Header Information: Lead Guest & Stay Status */}
                  <div className="space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="space-y-0.5">
                        <span className="font-mono text-[9px] font-extrabold text-slate-400 tracking-wider">
                          REGID: {b.id.slice(-6).toUpperCase()}
                        </span>
                        <h4 className="font-sans font-extrabold text-slate-900 text-sm tracking-tight leading-tight">
                          {b.guestName}
                        </h4>
                      </div>
                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold tracking-widest uppercase border shrink-0 ${
                        b.status === BookingStatus.CHECKED_IN ? "bg-red-50 text-red-655 border-red-100" :
                        b.status === BookingStatus.CONFIRMED ? "bg-emerald-50 text-emerald-600 border-emerald-100" :
                        b.status === BookingStatus.CHECKED_OUT ? "bg-slate-50 text-slate-500 border-slate-200" :
                        "bg-amber-50 text-amber-600 border-amber-100"
                      }`}>
                        {b.status}
                      </span>
                    </div>

                    {/* Guest Loyalty Tier & Lifetime Value */}
                    <div className="flex items-center justify-between text-[10px] bg-slate-50/50 p-2 rounded-xl border border-slate-100 select-none">
                      <span className={`px-2 py-0.5 rounded-md text-[9px] font-bold border ${loyalty.color}`}>
                        {loyalty.tier}
                      </span>
                      <span className="text-slate-500">
                        LTV: <strong className="font-mono text-slate-800">₹{loyalty.ltv.toLocaleString()}</strong> ({loyalty.count} {loyalty.count === 1 ? 'stay' : 'stays'})
                      </span>
                    </div>

                  {/* Guest Contact Details */}
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-400 font-medium">
                    <span className="flex items-center gap-1.5 hover:text-slate-600 transition-colors">
                      <Phone size={11} className="text-slate-300" /> {b.phone}
                    </span>
                    <span className="flex items-center gap-1.5 hover:text-slate-600 transition-colors truncate max-w-[160px]" title={b.email}>
                      <Mail size={11} className="text-slate-300" /> {b.email}
                    </span>
                  </div>

                  {/* Room Assignment Details */}
                  <div className="pt-3.5 border-t border-slate-50 flex items-center justify-between text-xs">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest block">Room Assignment</span>
                      <p className="font-extrabold text-slate-800 text-sm mt-0.5">Room {b.roomNumber}</p>
                      <span className="text-[10px] text-brand-orange font-bold uppercase tracking-wider block mt-0.5">{b.roomType}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest block">Guests & Plan</span>
                      <p className="font-bold text-slate-800 text-sm mt-0.5">{b.guestsCount} Pax</p>
                      <span className="text-[10px] text-emerald-650 font-bold block mt-0.5 max-w-[120px] truncate" title={b.foodPackage}>{b.foodPackage}</span>
                    </div>
                  </div>

                  {/* Calendar Itinerary Component - Elegant & Spacious */}
                  <div className="bg-slate-50/60 rounded-xl p-3 border border-slate-100/50 flex items-center justify-between text-xs font-medium">
                    <div className="space-y-0.5">
                      <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest block">CHECK-IN</span>
                      <span className="text-slate-800 font-bold">{b.checkInDate}</span>
                    </div>
                    <ChevronRight size={13} className="text-slate-300" />
                    <div className="text-right space-y-0.5">
                      <span className="text-[8px] text-slate-400 font-extrabold uppercase tracking-widest block">CHECK-OUT</span>
                      <span className="text-slate-800 font-bold">{b.checkOutDate}</span>
                    </div>
                  </div>

                  {/* Special Custom Request */}
                  {b.specialRequests && (
                    <div className="bg-emerald-50/20 border border-emerald-100/10 text-brand-orange/90 text-[11px] p-2.5 rounded-xl font-medium italic leading-relaxed">
                      &ldquo;{b.specialRequests}&rdquo;
                    </div>
                  )}

                  {/* Financial Ledger Details */}
                  <div className="pt-3.5 border-t border-slate-50 flex justify-between items-center text-xs">
                    <div>
                      <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest block">Total Billing</span>
                      <p className="font-extrabold font-mono text-slate-800 text-sm mt-0.5">₹{b.totalAmount.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <span className="text-[9px] text-slate-400 uppercase font-bold tracking-widest block">Outstanding Due</span>
                      <p className={`font-mono font-bold text-sm mt-0.5 ${b.pendingAmount > 0 ? "text-brand-orange font-black" : "text-emerald-700"}`}>
                        {b.pendingAmount > 0 ? `₹${b.pendingAmount.toLocaleString()}` : "Fully Paid"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Grid Box Action Buttons Panel */}
                <div className="pt-4 mt-4 border-t border-slate-100/80 flex items-center justify-between gap-3">
                  {/* Delete Stay Record */}
                  <button
                    onClick={() => {
                      if (confirm(`Are you sure you want to delete reservation for guest ${b.guestName}?`)) {
                        onDeleteBooking(b.id);
                      }
                    }}
                    className="p-1.5 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all cursor-pointer shrink-0"
                    title="Delete Stay Record"
                  >
                    <Trash2 size={13} />
                  </button>

                  <div className="flex items-center gap-1.5">
                    {/* Dispatch WA */}
                    <button
                      onClick={() => triggerWhatsAppMessage(b, "confirm")}
                      className="px-2 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-600 rounded-lg transition-colors text-[10px] flex items-center gap-1 cursor-pointer font-bold shrink-0"
                      title="Dispatch WA Confirmation"
                    >
                      <Send size={10} />
                      <span>WA</span>
                    </button>

                    {/* Print Invoice */}
                    <button
                      onClick={() => setSelectedBookingForInvoice(b)}
                      className="px-2 py-1.5 bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 rounded-lg transition-colors text-[10px] flex items-center gap-1 cursor-pointer font-bold shrink-0"
                      title="Generate Tax Invoice"
                    >
                      <Printer size={10} />
                      <span>Bill</span>
                    </button>

                    {/* PMS Primary Action Button */}
                    {b.status === BookingStatus.CONFIRMED && (
                      <button
                        onClick={() => handleCheckInGroup(b)}
                        className="px-3.5 py-1.5 bg-brand-orange hover:bg-brand-brown text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer shrink-0"
                      >
                        Check-In
                      </button>
                    )}

                    {b.status === BookingStatus.CHECKED_IN && (
                      <button
                        onClick={() => handleCheckOutGroup(b)}
                        className="px-3.5 py-1.5 bg-slate-800 hover:bg-slate-900 text-white rounded-lg text-[10px] font-bold transition-all cursor-pointer shrink-0"
                      >
                        Check-Out
                      </button>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
          </div>
        )}
      </div>

      {/* Invoice Modal Simulation */}
      {selectedBookingForInvoice && (() => {
        const roomFoodOrders = foodOrders.filter(
          fo => fo.roomNumber === selectedBookingForInvoice.roomNumber && 
          fo.status === "Delivered"
        );
        const foodTotal = roomFoodOrders.reduce((sum, fo) => sum + fo.total, 0);
        const accommodationTotal = selectedBookingForInvoice.totalAmount;
        const grossTotal = accommodationTotal + foodTotal;
        const pendingCheckOut = grossTotal - selectedBookingForInvoice.advancePayment;

        return (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={() => setSelectedBookingForInvoice(null)} />
            
            <div className="bg-white w-full max-w-lg rounded-2xl border border-slate-205 shadow-2xl relative z-10 overflow-hidden text-xs text-slate-800">
              
              {/* Elegant luxury heritage print template */}
              <div id="print-invoice-area" className="p-6 space-y-4 font-sans">
                
                <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                  <div>
                    <h3 className="font-sans font-extrabold text-slate-900 text-lg tracking-tight">BETEL LEAF RESORT</h3>
                    <p className="text-[9px] uppercase tracking-wider text-slate-500 font-bold">Seafront Resort, Kelva Beach, Palghar, Maharashtra</p>
                    <p className="text-[9px] text-slate-404 mt-1 font-medium">GSTIN: 27AAADR8045F1ZX | Tel: +91 252 2492000</p>
                  </div>
                  <div className="text-right">
                    <h4 className="font-sans font-extrabold text-brand-orange text-sm uppercase tracking-wide">GST INVOICE</h4>
                    <p className="font-mono text-[9px] text-slate-600 mt-1 font-bold">INV #2026-{(selectedBookingForInvoice.id).slice(-4)}</p>
                    <p className="text-[9px] text-slate-400">Date: {new Date().toLocaleDateString()}</p>
                  </div>
                </div>

                {/* Guest details invoice segment */}
                <div className="grid grid-cols-2 gap-4 text-[10px] text-slate-605 bg-slate-50 p-3 rounded-xl border border-slate-100">
                  <div>
                    <span className="text-slate-400 block font-bold uppercase tracking-wider text-[8px]">BILLED TO:</span>
                    <span className="font-bold text-slate-800 text-xs mt-1 block">{selectedBookingForInvoice.guestName}</span>
                    <p className="mt-1 font-mono font-medium">{selectedBookingForInvoice.phone}</p>
                    <p className="truncate font-medium">{selectedBookingForInvoice.email}</p>
                  </div>
                  <div>
                    <span className="text-slate-405 block font-bold uppercase tracking-wider text-[8px]">ACCOMMODATION:</span>
                    <span className="font-bold text-slate-800 mt-1 block">Room {selectedBookingForInvoice.roomNumber}</span>
                    <p className="text-brand-orange font-bold text-[9px]">{selectedBookingForInvoice.roomType}</p>
                    <p className="mt-1 font-medium">Stay: {selectedBookingForInvoice.checkInDate} to {selectedBookingForInvoice.checkOutDate}</p>
                  </div>
                </div>

                {/* Itemization and charges table */}
                <div className="space-y-2">
                  <div className="flex justify-between font-bold border-b border-slate-100 pb-1 text-slate-400 uppercase tracking-wider text-[8px]">
                    <span>Description of Duty / Service</span>
                    <span>Charges (INR)</span>
                  </div>
                  
                  <div className="divide-y divide-slate-105 text-[11px] font-medium">
                    <div className="flex justify-between py-1.5 text-slate-700 font-semibold">
                      <span>Royal Accommodation ({selectedBookingForInvoice.roomType}) - room charge</span>
                      <span className="font-mono font-bold text-slate-800">₹{(selectedBookingForInvoice.totalAmount).toLocaleString()}</span>
                    </div>
                    {roomFoodOrders.map((fo) => (
                      <div key={fo.id} className="flex justify-between py-1.5 text-slate-650">
                        <span>Restaurant Order #{fo.id.slice(-4).toUpperCase()} ({fo.items.map(i => `${i.name} x${i.quantity}`).join(", ")})</span>
                        <span className="font-mono text-slate-800 font-semibold">₹{fo.total.toLocaleString()}</span>
                      </div>
                    ))}
                    {selectedBookingForInvoice.foodPackage !== "None" && selectedBookingForInvoice.foodPackage !== "Breakfast Only" && (
                      <div className="flex justify-between py-1.5 text-slate-700 font-semibold">
                        <span>Heritage Meal Plan inclusion ({selectedBookingForInvoice.foodPackage})</span>
                        <span className="font-mono text-slate-500">Included in Room Tariff</span>
                      </div>
                    )}
                    <div className="flex justify-between py-1.5 text-slate-550">
                      <span>GST (CGST 9% + SGST 9% on luxury hospitality)</span>
                      <span className="font-mono text-slate-400 font-medium">Included in rates</span>
                    </div>
                  </div>

                  <div className="border-t border-slate-200 pt-3 space-y-1 text-right mt-3">
                    <div className="flex justify-between text-[11px] font-medium text-slate-600">
                      <span>Gross Total (Accom. + Restaurant):</span>
                      <span className="font-mono font-bold text-slate-800">₹{grossTotal.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-[11px] text-emerald-655 font-medium">
                      <span>Advance Received:</span>
                      <span className="font-mono font-bold">- ₹{selectedBookingForInvoice.advancePayment.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between text-xs font-bold text-brand-orange border-t border-dashed border-slate-200 pt-2 mt-2">
                      <span>Outstanding Paid Check-out:</span>
                      <span className="font-mono text-sm font-extrabold">₹{pendingCheckOut.toLocaleString()}</span>
                    </div>
                  </div>

                </div>

                {/* Invoice footer terms */}
                <div className="text-center pt-4 border-t border-slate-100 text-[9px] text-slate-400 font-medium">
                  <p className="italic">Padharo Mhare Des. Thank you for staying at Betel Leaf Resort!</p>
                  <p className="mt-1 font-bold text-slate-400 uppercase tracking-widest text-[8px] tracking-wide">Computer Generated Invoice. No Signature Required.</p>
                </div>

              </div>

              {/* Print and Close controls button */}
              <div className="p-4 bg-slate-50 flex justify-end space-x-3 text-xs border-t border-slate-100 font-sans">
                <button
                  onClick={() => setSelectedBookingForInvoice(null)}
                  className="px-4 py-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-100 font-bold cursor-pointer"
                >
                  Close Bill preview
                </button>
                <button
                  onClick={() => {
                    window.print();
                  }}
                  className="px-4 py-2 bg-brand-orange text-white hover:bg-brand-brown font-bold rounded-lg flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Printer size={13} />
                  <span>Print Invoice Receipt</span>
                </button>
              </div>

            </div>
          </div>
        );
      })()}

      {/* WhatsApp Dispatch Confirmation Modal */}
      {waModalData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="relative bg-white w-full max-w-sm rounded-2xl border border-slate-150 p-6 text-center text-xs space-y-4 font-sans">
            <div className="h-10 w-10 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-2 border border-emerald-100">
              <CheckCircle2 size={20} className="animate-pulse" />
            </div>
            <h3 className="font-bold text-slate-900 text-sm">WhatsApp Notification Dispatched!</h3>
            <p className="text-slate-500 font-medium">Customized {waModalData.template} template was sent to</p>
            <p className="font-mono font-bold text-brand-orange tracking-wider bg-slate-50 py-1.5 rounded-lg border border-slate-100 text-xs">
              {waModalData.phone}
            </p>
            <div className="bg-emerald-50/50 border border-emerald-100 p-3 rounded-xl text-left text-emerald-800 leading-relaxed italic font-medium">
              "{waModalData.message}"
            </div>
            <button
              onClick={() => setWaModalData(null)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl focus:outline-none transition-colors cursor-pointer"
            >
              Great, Continue!
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
