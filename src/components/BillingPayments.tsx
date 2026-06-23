/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Receipt, Plus, Printer, CheckSquare, Trash2, X, 
  IndianRupee, CreditCard, Shield, Sliders 
} from "lucide-react";
import { BillingInvoice, Booking, BookingStatus, FoodOrder } from "../types.js";

interface BillingPaymentsProps {
  billingInvoices: BillingInvoice[];
  bookings: Booking[];
  foodOrders: FoodOrder[];
  onCreateInvoice: (inv: Partial<BillingInvoice>) => void;
  onUpdateInvoice: (id: string, updates: Partial<BillingInvoice>) => void;
}

export default function BillingPayments({
  billingInvoices,
  bookings,
  foodOrders,
  onCreateInvoice,
  onUpdateInvoice
}: BillingPaymentsProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedBookingId, setSelectedBookingId] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<any>("UPI");
  const [discount, setDiscount] = useState(0);

  // Selected Booking details for manual invoice calculation preview
  const matchedBooking = bookings.find(b => b.id === selectedBookingId);
  const matchedFoodOrders = matchedBooking ? foodOrders.filter(
    fo => fo.roomNumber === matchedBooking.roomNumber && fo.status === "Delivered"
  ) : [];
  const matchedFoodTotal = matchedFoodOrders.reduce((sum, fo) => sum + fo.total, 0);

  // Filter checked-in or checked-out bookings that do not have active invoices
  const billableBookings = bookings.filter(b => {
    // Check if invoice already exists for this booking
    const hasInvoice = billingInvoices.some(inv => inv.bookingId === b.id);
    return !hasInvoice && (b.status === BookingStatus.CHECKED_IN || b.status === BookingStatus.CHECKED_OUT);
  });

  const handleCreateInvoiceSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedBookingId || !matchedBooking) {
      alert("Please select a guest booking with check-in records.");
      return;
    }

    const roomFoodOrders = foodOrders.filter(
      fo => fo.roomNumber === matchedBooking.roomNumber && 
      fo.status === "Delivered"
    );
    const foodTotal = roomFoodOrders.reduce((sum, fo) => sum + fo.total, 0);
    const sub = matchedBooking.totalAmount;
    const grossTotal = sub + foodTotal;
    const taxes = Number((grossTotal * 0.18).toFixed(2)); // 18% standard GST
    const totalAmount = Number((grossTotal + taxes - discount).toFixed(2));
    const pendingBalance = Number((totalAmount - matchedBooking.advancePayment).toFixed(2));

    onCreateInvoice({
      bookingId: selectedBookingId,
      guestName: matchedBooking.guestName,
      roomNumber: matchedBooking.roomNumber,
      charges: [
        { description: `Heritage Accommodation (${matchedBooking.roomType})`, amount: sub, category: "Room" },
        ...roomFoodOrders.map(fo => ({
          description: `Restaurant Order #${fo.id.slice(-4).toUpperCase()} (${fo.items.map(i => `${i.name} x${i.quantity}`).join(", ")})`,
          amount: fo.total,
          category: "Food" as const
        })),
        { description: "CGST - 9%", amount: taxes / 2, category: "Taxes" },
        { description: "SGST - 9%", amount: taxes / 2, category: "Taxes" }
      ],
      subTotal: grossTotal,
      taxes,
      discount,
      advanceDeducted: matchedBooking.advancePayment,
      totalAmount,
      amountPaid: matchedBooking.advancePayment,
      pendingBalance,
      status: "Unpaid"
    });

    setDiscount(0);
    setFormOpen(false);
  };

  const handleProcessPayment = (invoiceId: string, balance: number, method: string) => {
    onUpdateInvoice(invoiceId, {
      status: "Paid",
      paymentMethod: method as any,
      amountPaid: Number((billingInvoices.find(i => i.id === invoiceId)?.amountPaid || 0) + balance),
      pendingBalance: 0
    });
  };

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">General Ledger & GST Bills</h2>
          <p className="text-xs text-gray-500 font-serif">Acknowledge payment gateways (UPI, Cash, Cards), generate GST bills, and discount stays</p>
        </div>

        <button
          onClick={() => {
            setFormOpen(true);
            if (billableBookings.length > 0 && !selectedBookingId) {
              setSelectedBookingId(billableBookings[0].id);
            }
          }}
          className="flex items-center space-x-2 bg-brand-orange text-white hover:bg-brand-orange/90 rounded-lg px-4 py-2 text-xs font-serif font-bold shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>New Invoice Record</span>
        </button>
      </div>

      {/* Roster lists ledger of active invoices */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6" id="invoice-roster-list">
        {billingInvoices.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-2xl royal-border border-brand-gold/15 col-span-full">
            <Receipt className="mx-auto text-slate-300 mb-2 animate-pulse" size={32} />
            <p className="text-sm font-serif font-bold text-gray-500 font-serif">Ledger is Empty</p>
            <p className="text-xs text-gray-400 mt-1 font-sans">Active check-outs instantiates billing automatically.</p>
          </div>
        ) : (
          billingInvoices.map((inv) => (
            <div 
              key={inv.id}
              className="bg-white rounded-xl shadow-sm royal-border border-brand-gold/15 p-4 flex flex-col justify-between"
            >
              <div className="space-y-3">
                
                {/* Header */}
                <div className="flex justify-between items-start text-xs border-b border-gray-100 pb-2">
                  <div>
                    <span className="font-mono text-[9px] text-[#C58B45] font-bold">GST INVOICE: {inv.id}</span>
                    <h4 className="font-serif font-bold text-[#2B1A12] mt-1 text-sm">{inv.guestName}</h4>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    inv.status === "Paid" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" :
                    "bg-red-50 text-red-650 border border-red-200 animate-pulse"
                  }`}>
                    {inv.status}
                  </span>
                </div>

                {/* Info block */}
                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                  <div>
                    <span className="text-gray-400 block pb-0.5">Room & Booking ref:</span>
                    <strong className="text-slate-800">Room {inv.roomNumber}</strong>
                    <span className="text-[9px] text-gray-400 block font-mono">Reg ID: {inv.bookingId}</span>
                  </div>
                  <div>
                    <span className="text-gray-400 block pb-0.5">Advance Received:</span>
                    <strong className="text-slate-700 font-mono">₹{inv.advanceDeducted.toLocaleString()}</strong>
                  </div>
                </div>

                {/* Financial tables */}
                <div className="border-t border-dashed border-gray-100 pt-2.5 space-y-1 text-xs">
                  <div className="flex justify-between text-gray-500">
                    <span>Stay Gross Sub-total:</span>
                    <span className="font-mono">₹{inv.subTotal.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between text-gray-500">
                    <span>CGST/SGST (18% on hospitality):</span>
                    <span className="font-mono">₹{inv.taxes.toLocaleString()}</span>
                  </div>
                  {inv.discount > 0 && (
                    <div className="flex justify-between text-emerald-600">
                      <span>Heritage Waiver (Discount):</span>
                      <span className="font-mono">- ₹{inv.discount.toLocaleString()}</span>
                    </div>
                  )}

                  <div className="border-t border-slate-100 pt-1.5 mt-2 flex justify-between items-center text-[11px]">
                    <span className="text-slate-500">Net Accumulated Bill:</span>
                    <strong className="text-brand-orange font-bold font-mono">₹{inv.totalAmount.toLocaleString()}</strong>
                  </div>

                  <div className="flex justify-between items-center text-[11px] bg-amber-50 p-2 rounded text-amber-700 mt-2 font-serif font-bold">
                    <span>Outstanding Due Balance:</span>
                    <span className="font-mono">₹{inv.pendingBalance.toLocaleString()}</span>
                  </div>
                </div>

              </div>

              {/* Actions process payment */}
              <div className="border-t border-slate-100 mt-4 pt-3 flex items-center justify-between">
                
                {inv.paymentMethod ? (
                  <span className="text-[9px] text-gray-400 font-sans uppercase">Paid via: <strong>{inv.paymentMethod}</strong></span>
                ) : (
                  <div className="flex items-center space-x-1">
                    <span className="text-[8px] text-slate-400 font-serif uppercase shrink-0">Method:</span>
                    <select
                      id={`pay-method-select-${inv.id}`}
                      defaultValue="UPI"
                      className="text-[9px] p-1 border border-slate-200 rounded shrink-0 cursor-pointer"
                    >
                      <option value="UPI">UPI (PhonePe/GPay)</option>
                      <option value="Cash">Hard Cash</option>
                      <option value="Card">Visa/MasterCard</option>
                      <option value="Bank Transfer">Bank Wire</option>
                    </select>
                  </div>
                )}

                {inv.status !== "Paid" ? (
                  <button
                    onClick={() => {
                      const selMethod = (document.getElementById(`pay-method-select-${inv.id}`) as HTMLSelectElement)?.value || "UPI";
                      handleProcessPayment(inv.id, inv.pendingBalance, selMethod);
                    }}
                    className="px-3 py-1.5 bg-brand-orange text-white hover:bg-brand-orange/95 rounded text-[10px] font-bold font-serif shadow-sm cursor-pointer"
                  >
                    Settle Bill (Receipt Out)
                  </button>
                ) : (
                  <span className="text-[10px] text-emerald-600 font-serif font-semibold border border-emerald-300 bg-emerald-50 px-2.5 py-0.5 rounded">
                    ✓ Balance Settled
                  </span>
                )}

              </div>

            </div>
          ))
        )}
      </div>

      {/* Manual invoice form dialog modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl royal-border border-brand-gold shadow-2xl relative z-10 overflow-hidden text-xs max-h-[90vh] flex flex-col">
            
            <div className="bg-brand-brown py-3.5 px-4 text-brand-cream border-b border-brand-gold/20 flex justify-between items-center bg-brand-brown">
              <span className="font-serif font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                <Receipt className="text-brand-gold" size={16} /> Draft Stay Invoice Ledger
              </span>
              <button onClick={() => setFormOpen(false)} className="text-brand-cream/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateInvoiceSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto">
              
              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Select Guest Checked-in *</label>
                <select
                  value={selectedBookingId}
                  onChange={(e) => setSelectedBookingId(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-white font-serif"
                >
                  {billableBookings.length === 0 ? (
                    <option value="">No Active Billable Check-ins available (Create bookings first)</option>
                  ) : (
                    billableBookings.map(b => (
                      <option key={b.id} value={b.id}>{b.guestName} (Room {b.roomNumber})</option>
                    ))
                  )}
                </select>
              </div>

              {/* Booking Preview metrics if selected */}
              {matchedBooking && (
                <div className="bg-slate-50 p-2.5 rounded border border-slate-100 text-[10px] text-slate-600 space-y-1 text-[11px]">
                  <p>Stay Contract Base pricing: <strong>₹{matchedBooking.totalAmount.toLocaleString()}</strong></p>
                  <p>Advance Receipt Collected: <strong className="text-emerald-600">₹{matchedBooking.advancePayment.toLocaleString()}</strong></p>
                  <p className="border-t border-dashed border-slate-200 pt-1 mt-1 font-bold">Unpaid margin on Check-in: ₹{matchedBooking.pendingAmount.toLocaleString()}</p>
                </div>
              )}

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Special Waiver Discount (₹)</label>
                  <input
                    type="number"
                    min={0}
                    value={discount}
                    onChange={(e) => setDiscount(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">GST Rating</label>
                  <input
                    type="text"
                    disabled
                    value="18% Net Hospitality GST"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-gray-50 text-gray-400 font-sans"
                  />
                </div>

              </div>

              {/* Live Preview sums */}
              {matchedBooking && (() => {
                const previewGross = matchedBooking.totalAmount + matchedFoodTotal;
                const previewTax = previewGross * 0.18;
                const previewNet = previewGross + previewTax - discount;
                return (
                  <div className="bg-brand-brown/5 border border-brand-gold/35 rounded-lg p-3 space-y-1">
                    <p className="flex justify-between"><span>Base Stay Sub-total:</span><span>₹{matchedBooking.totalAmount.toLocaleString()}</span></p>
                    {matchedFoodTotal > 0 && <p className="flex justify-between text-[#8a5b29]"><span>F&B Food Orders:</span><span>₹{matchedFoodTotal.toLocaleString()}</span></p>}
                    <p className="flex justify-between"><span>GST Taxes (18% code):</span><span>₹{previewTax.toLocaleString()}</span></p>
                    {discount > 0 && <p className="flex justify-between text-emerald-600"><span>Waiver Discount:</span><span>- ₹{discount}</span></p>}
                    <p className="flex justify-between border-t border-dashed border-gray-300 pt-1 font-bold text-brand-orange text-xs mt-1">
                      <span>Estimated Net invoice value:</span>
                      <span>₹{previewNet.toLocaleString()}</span>
                    </p>
                  </div>
                );
              })()}

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-orange text-white font-bold font-serif rounded-lg hover:bg-brand-orange/95"
                >
                  Generate GST Invoice Receipt
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
