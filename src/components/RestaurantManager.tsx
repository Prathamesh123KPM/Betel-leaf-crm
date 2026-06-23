/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Coffee, Plus, Clock, CheckSquare, PlusCircle, MinusCircle, 
  Trash2, User, ChevronRight, CheckCircle2 
} from "lucide-react";
import { FoodOrder, FoodOrderItem, Room, RoomStatus } from "../types.js";

interface RestaurantManagerProps {
  foodOrders: FoodOrder[];
  rooms: Room[];
  onCreateFoodOrder: (order: Partial<FoodOrder>) => void;
  onUpdateFoodOrder: (id: string, updates: Partial<FoodOrder>) => void;
}

export default function RestaurantManager({
  foodOrders,
  rooms,
  onCreateFoodOrder,
  onUpdateFoodOrder
}: RestaurantManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [selectedRoomNumber, setSelectedRoomNumber] = useState("");
  
  // Local menu definitions
  const menuItems = [
    { name: "Konkani Special Fish Thali", price: 550, category: "Main" },
    { name: "Traditional Malvani Fish Curry", price: 650, category: "Main" },
    { name: "Butter Paneer Masala & Naan", price: 420, category: "Main" },
    { name: "Koliwada Prawns Fry", price: 320, category: "Starter" },
    { name: "Alphonso Mango Shrikhand", price: 180, category: "Sweet" },
    { name: "Refreshing Virgin Mint Mojito", price: 150, category: "Drinks" },
    { name: "Sol Kadhi & Masala Chai", price: 75, category: "Drinks" }
  ];

  // Temporary selected cart item quantities: { "Butter Paneer Masala": 2 }
  const [cart, setCart] = useState<Record<string, number>>({});

  // Filter occupied rooms to allow ordering only for checked-in guests
  const occupiedRooms = rooms.filter(r => r.status === RoomStatus.OCCUPIED);

  const handleAddToCart = (itemName: string, count: number) => {
    setCart(prev => {
      const current = prev[itemName] || 0;
      const next = current + count;
      if (next <= 0) {
        const copy = { ...prev };
        delete copy[itemName];
        return copy;
      }
      return { ...prev, [itemName]: next };
    });
  };

  const handleCreateOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRoomNumber) {
      alert("Please select a room number with a checked-in guest.");
      return;
    }

    const matchedRoom = rooms.find(r => r.roomNumber === selectedRoomNumber);
    const guestName = matchedRoom ? matchedRoom.guestName || "Resort Guest" : "Resort Guest";

    // Format items list
    const itemsList: FoodOrderItem[] = Object.entries(cart).map(([name, qty]) => {
      const price = menuItems.find(m => m.name === name)?.price || 100;
      return { name, quantity: Number(qty), price };
    });

    if (itemsList.length === 0) {
      alert("Please select at least one menu item to create the order.");
      return;
    }

    const total = itemsList.reduce((sum, item) => sum + item.price * item.quantity, 0);

    onCreateFoodOrder({
      roomNumber: selectedRoomNumber,
      guestName,
      items: itemsList,
      total,
      status: "Pending"
    });

    setCart({});
    setFormOpen(false);
  };

  return (
    <div className="space-y-6">
      
      {/* Header title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">Konkan Dining Room Service</h2>
          <p className="text-xs text-gray-500 font-serif">Track active kitchen order tickets (KOT), modify server streams, and link billing</p>
        </div>

        <button
          onClick={() => {
            setFormOpen(true);
            if (occupiedRooms.length > 0 && !selectedRoomNumber) {
              setSelectedRoomNumber(occupiedRooms[0].roomNumber);
            }
          }}
          className="flex items-center space-x-2 bg-brand-orange text-white hover:bg-brand-orange/90 rounded-lg px-4 py-2 text-xs font-serif font-bold shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>New Room Service Order</span>
        </button>
      </div>

      {/* Main split dashboard list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Left column: active kitchen orders list */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="font-serif font-bold text-slate-800 text-sm uppercase tracking-wider mb-2">Live Kitchen Order Tickets (KOT)</h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4" id="kot-ticket-grid">
            {foodOrders.length === 0 ? (
              <div className="bg-white p-12 text-center rounded-2xl royal-border border-brand-gold/15 col-span-full">
                <Coffee className="mx-auto text-slate-300 mb-2 animate-bounce" size={32} />
                <p className="text-sm font-serif font-bold text-gray-500 font-serif">Kitchen Dashboard is Clean</p>
                <p className="text-xs text-gray-400 mt-1">No active food requests are lined up currently.</p>
              </div>
            ) : (
              foodOrders.map((order) => (
                <div 
                  key={order.id}
                  className="bg-white rounded-xl p-4 shadow-sm border border-brand-gold/15 flex flex-col justify-between"
                >
                  <div className="space-y-2.5">
                    
                    {/* Header info */}
                    <div className="flex justify-between items-center text-xs">
                      <div>
                        <span className="font-mono text-[9px] text-brand-gold block font-bold leading-none">KOT ID: {order.id.slice(-5)}</span>
                        <p className="font-serif font-bold text-slate-900 text-sm mt-1">Room {order.roomNumber}</p>
                      </div>

                      <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        order.status === "Delivered" ? "bg-emerald-50 text-emerald-600 border border-emerald-200" :
                        order.status === "Cooking" ? "bg-amber-50 text-amber-600 border border-amber-200 animate-pulse" :
                        order.status === "Cancelled" ? "bg-gray-100 text-gray-400 border border-gray-200" :
                        "bg-blue-50 text-blue-600 border border-blue-200"
                      }`}>
                        {order.status}
                      </span>
                    </div>

                    {/* Guest name */}
                    <p className="text-[10px] text-gray-400 font-serif leading-none flex items-center gap-1">
                      <User size={10} className="text-brand-orange" /> {order.guestName}
                    </p>

                    {/* Cart list items */}
                    <div className="divide-y divide-dashed divide-slate-100 bg-slate-50 p-2.5 rounded-lg text-xs">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between py-1.5 text-slate-700 font-sans">
                          <span>{item.name} <strong className="text-brand-orange font-bold font-mono">x{item.quantity}</strong></span>
                          <span className="font-mono text-gray-400">@₹{item.price}</span>
                        </div>
                      ))}
                    </div>

                    {/* Total balance price */}
                    <div className="flex justify-between items-center bg-brand-cream/10 border-t border-slate-100 pt-2 text-[11px] font-mono font-bold text-brand-brown">
                      <span>Order Bill:</span>
                      <span className="text-brand-orange">₹{order.total.toLocaleString()}</span>
                    </div>

                  </div>

                  {/* Actions status transition bar */}
                  <div className="border-t border-dashed border-slate-100 mt-4 pt-3 flex items-center justify-end space-x-1.5 text-[11px]">
                    {order.status === "Pending" && (
                      <button
                        onClick={() => onUpdateFoodOrder(order.id, { status: "Cooking" })}
                        className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded font-serif font-bold cursor-pointer"
                      >
                        Start Cooking
                      </button>
                    )}
                    {order.status === "Cooking" && (
                      <button
                        onClick={() => onUpdateFoodOrder(order.id, { status: "Delivered" })}
                        className="px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded font-serif font-bold cursor-pointer"
                      >
                        Deliver (KOT Out)
                      </button>
                    )}
                    {order.status === "Delivered" && (
                      <span className="text-[10px] text-emerald-600 bg-emerald-50 border border-emerald-200 rounded px-2.5 py-0.5 font-bold uppercase tracking-wider">
                        Delivered & Charged Room
                      </span>
                    )}
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Menu Card display representation */}
        <div className="bg-white p-5 rounded-xl royal-border border-brand-gold/15 shadow-sm text-xs space-y-4">
          <h3 className="font-serif font-bold text-brand-brown text-sm uppercase tracking-wider border-b border-slate-100 pb-2.5 flex items-center gap-1.5">
            <Coffee size={15} className="text-brand-gold" /> Konkan Specialty Menu
          </h3>

          <div className="divide-y divide-slate-100 space-y-3 max-h-[460px] overflow-y-auto pr-1">
            {menuItems.map((menu, index) => (
              <div key={index} className="flex justify-between items-center py-2.5 font-sans">
                <div>
                  <span className="text-[8px] tracking-widest font-bold uppercase font-mono text-slate-400 bg-slate-50 px-1 py-0.5 rounded border border-slate-100 block max-w-max mb-1">
                    {menu.category}
                  </span>
                  <p className="font-bold text-brand-brown leading-tight mt-0.5">{menu.name}</p>
                  <p className="text-brand-orange font-mono font-bold mt-1">₹{menu.price}</p>
                </div>

                <div className="text-center font-bold">
                  {cart[menu.name] ? (
                    <div className="flex items-center space-x-2">
                      <button 
                        onClick={() => handleAddToCart(menu.name, -1)}
                        className="p-1 bg-red-50 text-red-600 rounded hover:bg-red-100"
                      >
                        -
                      </button>
                      <span className="w-5 font-mono text-xs">{cart[menu.name]}</span>
                      <button 
                        onClick={() => handleAddToCart(menu.name, 1)}
                        className="p-1 bg-emerald-50 text-emerald-600 rounded hover:bg-emerald-100"
                      >
                        +
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleAddToCart(menu.name, 1)}
                      className="px-2.5 py-1.5 bg-brand-brown text-brand-cream hover:bg-brand-brown/95 font-serif rounded text-[10px] font-bold"
                    >
                      Add
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Order food creation modal drawer */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl royal-border border-brand-gold shadow-2xl relative z-10 overflow-hidden text-xs max-h-[90vh] flex flex-col">
            
            <div className="bg-brand-brown py-3.5 px-4 text-brand-cream border-b border-brand-gold/20 flex justify-between items-center">
              <span className="font-serif font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                <Coffee size={16} className="text-brand-gold" /> Initiate Room Service Order
              </span>
              <button onClick={() => setFormOpen(false)} className="text-brand-cream/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleCreateOrder} className="p-4 sm:p-5 space-y-4 overflow-y-auto">
              
              {/* Room Selection */}
              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Select Occupied Room *</label>
                <select
                  value={selectedRoomNumber}
                  onChange={(e) => setSelectedRoomNumber(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-white font-serif"
                >
                  {occupiedRooms.length === 0 ? (
                    <option value="">No Active Guests Checked-in (None to feed)</option>
                  ) : (
                    occupiedRooms.map(r => (
                      <option key={r.roomNumber} value={r.roomNumber}>Room {r.roomNumber} - {r.guestName}</option>
                    ))
                  )}
                </select>
              </div>

              {/* Cart contents readout */}
              <div className="bg-gray-50 p-4 border border-slate-100 rounded-lg space-y-2">
                <h4 className="font-serif font-semibold text-brand-brown uppercase tracking-wide">Basket Itemization</h4>
                
                {Object.keys(cart).length === 0 ? (
                  <p className="text-slate-400 italic text-[11px]">Select specialty items from the menu card list on the dashboard to build order.</p>
                ) : (
                  <div className="space-y-1.5 max-h-40 overflow-y-auto divide-y divide-slate-100">
                    {Object.entries(cart).map(([name, qty]) => {
                      const price = menuItems.find(m => m.name === name)?.price || 100;
                      return (
                        <div key={name} className="flex justify-between py-1 text-slate-700">
                          <span>{name} (x{qty})</span>
                          <span className="font-mono text-gray-500 font-bold">₹{price * Number(qty)}</span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* Summary pricing */}
              <div className="flex justify-between items-center bg-brand-cream p-3 rounded-lg border border-brand-gold/15 font-serif font-extrabold text-brand-brown text-base">
                <span>Net Total (Room bill link):</span>
                <span className="text-brand-orange">
                  ₹{Object.entries(cart).reduce((sum, [name, qty]) => sum + (menuItems.find(m => m.name === name)?.price || 100) * Number(qty), 0).toLocaleString()}
                </span>
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100 animate-pulse">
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
                  Dispatch KOT Ticket
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
