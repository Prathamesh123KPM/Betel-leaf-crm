/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Plus, Search, Package, AlertTriangle, ShieldCheck, 
  Trash2, X, PlusCircle, MinusCircle, DollarSign,
  Calculator, Users
} from "lucide-react";
import { InventoryItem, Booking, BookingStatus } from "../types.js";

interface InventoryManagerProps {
  inventory: InventoryItem[];
  bookings?: Booking[];
  onAddInventoryItem: (item: Partial<InventoryItem>) => void;
  onUpdateInventoryItem: (id: string, updates: Partial<InventoryItem>) => void;
}

export default function InventoryManager({
  inventory,
  bookings = [],
  onAddInventoryItem,
  onUpdateInventoryItem
}: InventoryManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Calculator states and calculations
  const [simulatedGuests, setSimulatedGuests] = useState<string>("");
  const [calcBasis, setCalcBasis] = useState<"all" | "filtered">("all");

  // Form states
  const [name, setName] = useState("");
  const [category, setCategory] = useState<any>("Kitchen stock");
  const [quantity, setQuantity] = useState(10);
  const [minStock, setMinStock] = useState(5);
  const [supplier, setSupplier] = useState("");
  const [cost, setCost] = useState(100);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !supplier) {
      alert("Please complete item description and supplier name entries.");
      return;
    }

    onAddInventoryItem({
      name,
      category,
      quantity: Number(quantity),
      minStock: Number(minStock),
      supplier,
      purchaseDate: new Date().toISOString().split("T")[0],
      cost: Number(cost)
    });

    setName("");
    setSupplier("");
    setFormOpen(false);
  };

  // Adjust quantity quick clicks (+ / -)
  const handleAdjustQuantity = (id: string, currentQty: number, delta: number) => {
    onUpdateInventoryItem(id, { quantity: Math.max(0, currentQty + delta) });
  };

  const filteredItems = inventory.filter(item => {
    const queryMatch = 
      item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.supplier.toLowerCase().includes(searchQuery.toLowerCase());
    
    const catMatch = categoryFilter === "All" || item.category === categoryFilter;
    
    return queryMatch && catMatch;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">Resort Inventory Ledger</h2>
          <p className="text-xs text-gray-500 font-serif">Audit kitchen stocks, linen blankets, room amenities, and purchase cost reports</p>
        </div>

        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center space-x-2 bg-brand-orange text-white hover:bg-brand-orange/90 rounded-lg px-4 py-2 text-xs font-serif font-bold shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>Add Supply Stock</span>
        </button>
      </div>

      {/* Asset Allocation & Cost Calculator */}
      <div className="bg-white rounded-2xl shadow-sm border border-brand-gold/15 p-5 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-gray-100 pb-3">
          <div className="flex items-center space-x-2">
            <div className="bg-brand-orange/10 p-1.5 rounded-lg text-brand-orange">
              <Calculator size={16} />
            </div>
            <div>
              <h3 className="font-serif font-bold text-sm text-brand-brown uppercase tracking-wider">Asset Allocation & Cost Simulator</h3>
              <p className="text-[10px] text-gray-500 font-serif">Simulate inventory consumption and value distribution per active resort guest</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-1.5 bg-slate-50 p-1 rounded-lg border border-slate-200 text-xs">
            <span className="text-slate-500 font-medium px-1.5">Basis:</span>
            <button
              type="button"
              onClick={() => setCalcBasis("all")}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                calcBasis === "all" 
                  ? "bg-brand-brown text-brand-cream shadow-xs" 
                  : "text-slate-600 hover:bg-slate-100"
              }`}
            >
              Entire Inventory
            </button>
            <button
              type="button"
              onClick={() => {
                if (categoryFilter !== "All") setCalcBasis("filtered");
              }}
              className={`px-2.5 py-1 rounded-md font-bold transition-all ${
                calcBasis === "filtered" 
                  ? "bg-brand-brown text-brand-cream shadow-xs" 
                  : "text-slate-600 hover:bg-slate-100"
              }`}
              disabled={categoryFilter === "All"}
              title={categoryFilter === "All" ? "Select a category below first" : `Limit to ${categoryFilter}`}
            >
              Filtered ({categoryFilter === "All" ? "None" : categoryFilter})
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
          {/* Col 1: Valuation */}
          <div className="bg-brand-cream p-4 rounded-xl border border-brand-gold/10 space-y-2.5">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Selected Asset valuation</span>
            <div className="flex justify-between items-baseline">
              <span className="text-2xl font-bold font-mono text-brand-brown">₹{(() => {
                const costToUse = calcBasis === "all" 
                  ? inventory.reduce((acc, item) => acc + (item.quantity * item.cost), 0)
                  : filteredItems.reduce((acc, item) => acc + (item.quantity * item.cost), 0);
                return costToUse.toLocaleString();
              })()}</span>
              <span className="text-[10.5px] font-mono text-slate-500">{(() => {
                const quantityToUse = calcBasis === "all" 
                  ? inventory.reduce((acc, item) => acc + item.quantity, 0)
                  : filteredItems.reduce((acc, item) => acc + item.quantity, 0);
                return quantityToUse.toLocaleString();
              })()} units</span>
            </div>
            <div className="border-t border-brand-gold/10 pt-2 flex justify-between text-[10.5px] text-slate-600">
              <span>Average Unit Cost:</span>
              <strong className="font-mono">₹{(() => {
                const qty = calcBasis === "all" 
                  ? inventory.reduce((acc, item) => acc + item.quantity, 0)
                  : filteredItems.reduce((acc, item) => acc + item.quantity, 0);
                const cost = calcBasis === "all" 
                  ? inventory.reduce((acc, item) => acc + (item.quantity * item.cost), 0)
                  : filteredItems.reduce((acc, item) => acc + (item.quantity * item.cost), 0);
                return qty > 0 ? (cost / qty).toFixed(2) : "0.00";
              })()}</strong>
            </div>
          </div>

          {/* Col 2: Checked-in Guests */}
          <div className="bg-slate-50/50 p-4 rounded-xl border border-slate-100 space-y-2.5">
            <span className="text-[9px] uppercase tracking-wider text-slate-400 font-bold block">Active Resort Occupancy</span>
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-2">
                <Users size={20} className="text-brand-gold" />
                <span className="text-2xl font-bold font-mono text-slate-800">{(() => {
                  const activeCheckedIn = bookings.filter(b => b.status === BookingStatus.CHECKED_IN);
                  return activeCheckedIn.reduce((acc, b) => acc + b.guestsCount, 0);
                })()}</span>
              </div>
              <span className="text-xs text-slate-500 font-serif font-bold uppercase">{bookings.filter(b => b.status === BookingStatus.CHECKED_IN).length} Bookings</span>
            </div>
            <div className="border-t border-slate-200/50 pt-2 flex justify-between text-[10.5px] text-slate-600">
              <span>Status:</span>
              <span className="text-emerald-600 font-bold">Active Stay PMS Sync</span>
            </div>
          </div>

          {/* Col 3: Cost-per-Guest Allocation Simulator */}
          <div className="bg-brand-orange/5 p-4 rounded-xl border border-brand-orange/10 space-y-2.5">
            <span className="text-[9px] uppercase tracking-wider text-brand-orange/70 font-bold block">Cost-per-Guest Allocation</span>
            
            {(() => {
              const activeCheckedIn = bookings.filter(b => b.status === BookingStatus.CHECKED_IN);
              const totalGuestsCount = activeCheckedIn.reduce((acc, b) => acc + b.guestsCount, 0);
              const guestsToUse = simulatedGuests !== "" ? Math.max(1, Number(simulatedGuests)) : (totalGuestsCount || 1);
              
              const qtyToUse = calcBasis === "all" 
                ? inventory.reduce((acc, item) => acc + item.quantity, 0)
                : filteredItems.reduce((acc, item) => acc + item.quantity, 0);
              const costToUse = calcBasis === "all" 
                ? inventory.reduce((acc, item) => acc + (item.quantity * item.cost), 0)
                : filteredItems.reduce((acc, item) => acc + (item.quantity * item.cost), 0);
              
              const costPerGuest = costToUse / guestsToUse;
              const quantityPerGuest = qtyToUse / guestsToUse;

              return (
                <>
                  <div className="flex items-center justify-between gap-3">
                    <div className="space-y-0.5 flex-1">
                      <label className="text-[9px] text-slate-400 font-semibold block uppercase">Simulate Guests</label>
                      <input
                        type="number"
                        min="1"
                        placeholder={totalGuestsCount > 0 ? String(totalGuestsCount) : "1"}
                        value={simulatedGuests}
                        onChange={(e) => setSimulatedGuests(e.target.value)}
                        className="w-full bg-white border border-slate-200 rounded px-2 py-1 text-xs focus:outline-none focus:ring-1 focus:ring-brand-orange text-slate-800 font-bold font-mono"
                      />
                    </div>
                    
                    <div className="text-right shrink-0">
                      <label className="text-[9px] text-slate-400 font-semibold block uppercase">Cost / Guest</label>
                      <span className="text-xl font-bold font-mono text-brand-orange">₹{costPerGuest.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="border-t border-brand-orange/10 pt-2 flex justify-between text-[10.5px] text-slate-600">
                    <span>Quantity Allocation:</span>
                    <strong className="font-mono text-slate-800">{quantityPerGuest.toFixed(2)} units / guest</strong>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      {/* Filter and catalog tools */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-brand-gold/15 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Category Tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto w-full md:w-auto pb-1.5 md:pb-0">
          {["All", "Kitchen stock", "Cleaning supplies", "Room amenities", "Food stock", "Beverages", "Linen", "Toiletries"].map((cat) => (
            <button
              key={cat}
              onClick={() => setCategoryFilter(cat)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-all font-serif shrink-0 ${
                categoryFilter === cat 
                  ? "bg-brand-brown text-brand-cream border border-brand-gold font-bold" 
                  : "bg-gray-50 text-gray-500 hover:bg-gray-100"
              }`}
            >
              {cat === "All" ? "All Supplies" : cat}
            </button>
          ))}
        </div>

        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search items descriptions & vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 text-xs rounded-lg focus:outline-none bg-slate-50/50"
          />
        </div>

      </div>

      {/* Inventory table ledger */}
      <div className="bg-white rounded-2xl shadow-sm border border-brand-gold/15 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-xs border-collapse">
            
            <thead className="bg-brand-cream font-serif text-brand-brown uppercase tracking-wider text-[9px] border-b border-brand-gold/15">
              <tr>
                <th className="p-4">Supply Item Name</th>
                <th className="p-4">Category Group</th>
                <th className="p-4 font-mono">Current Quantity</th>
                <th className="p-4 font-mono">Cost (INR)</th>
                <th className="p-4">Latest Vendor</th>
                <th className="p-4 text-center">Ration Warning</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 font-serif">
              {filteredItems.map((item) => {
                const isLow = item.quantity < item.minStock;
                return (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-all">
                    
                    {/* Item */}
                    <td className="p-4 font-sans text-sm font-bold text-slate-800">
                      <div>
                        <p>{item.name}</p>
                        <p className="text-[10px] text-gray-400 font-mono mt-0.5 font-light">UID: {item.id} | Purchase: {item.purchaseDate}</p>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="p-4 font-sans text-xs">
                      <span className="bg-brand-cream text-brand-gold font-bold px-2.5 py-0.5 rounded border border-brand-gold/15 text-[10px]">
                        {item.category}
                      </span>
                    </td>

                    {/* Stock level quick buttons */}
                    <td className="p-4 text-sm font-bold font-mono">
                      <div className="flex items-center space-x-2.5">
                        
                        <button
                          onClick={() => handleAdjustQuantity(item.id, item.quantity, -1)}
                          className="text-red-500 hover:text-red-700 transition-colors focus:outline-none"
                          title="Reduce stock"
                        >
                          <MinusCircle size={15} />
                        </button>

                        <span className={`w-10 text-center block ${isLow ? "text-red-500 animate-pulse font-extrabold" : "text-brand-brown"}`}>
                          {item.quantity}
                        </span>

                        <button
                          onClick={() => handleAdjustQuantity(item.id, item.quantity, 1)}
                          className="text-emerald-500 hover:text-emerald-700 transition-colors focus:outline-none"
                          title="Replenish stock"
                        >
                          <PlusCircle size={15} />
                        </button>

                      </div>
                    </td>

                    {/* Unit cost */}
                    <td className="p-4 font-mono text-slate-600">
                      ₹{item.cost.toLocaleString()}/unit
                    </td>

                    {/* Vendor */}
                    <td className="p-4 font-sans text-slate-500">
                      {item.supplier}
                    </td>

                    {/* Alert checks */}
                    <td className="p-4 text-center">
                      {isLow ? (
                        <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 bg-red-50 text-red-600 rounded-full border border-red-200 text-[10px] font-bold font-sans">
                          <AlertTriangle size={10} />
                          <span>STOCK LOW</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-0.5 px-2.5 py-0.5 bg-emerald-50 text-emerald-600 rounded-full border border-emerald-200 text-[10px] font-bold font-sans">
                          <ShieldCheck size={11} />
                          <span>SUFFICIENT</span>
                        </span>
                      )}
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      </div>

      {/* Add Inventory dialog modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          
          <div className="bg-white w-full max-w-md rounded-xl royal-border border-brand-gold shadow-2xl relative z-10 overflow-hidden text-xs">
            
            <div className="bg-brand-brown py-3.5 px-4 text-brand-cream border-b border-brand-gold/20 flex justify-between items-center">
              <span className="font-serif font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                <Package size={16} className="text-brand-gold" /> Log Supply Inward
              </span>
              <button onClick={() => setFormOpen(false)} className="text-brand-cream/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-4">
              
              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Supply Item Name *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Linen Bed Sheets King Size"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Category Classification</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Kitchen stock">Kitchen dry stocks</option>
                    <option value="Cleaning supplies">Cleaning chemicals</option>
                    <option value="Room amenities">Guest room amenities</option>
                    <option value="Food stock">Fresh dining foods</option>
                    <option value="Beverages">Liquid beverages</option>
                    <option value="Linen">Bed & Bath Linen</option>
                    <option value="Toiletries">Personal toiletries</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Vendor Supplier name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Heritage Grains Corp"
                    value={supplier}
                    onChange={(e) => setSupplier(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>

              </div>

              <div className="grid grid-cols-3 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Quantity *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={quantity}
                    onChange={(e) => setQuantity(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Low Limit *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={minStock}
                    onChange={(e) => setMinStock(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Unit Cost *</label>
                  <input
                    type="number"
                    min={0}
                    required
                    value={cost}
                    onChange={(e) => setCost(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                  />
                </div>

              </div>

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
                  Confirm Stock inward
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
