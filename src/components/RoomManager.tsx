/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Layers, Settings, HardHat, Sparkles, Check, ChevronRight, 
  User, RefreshCw, AlertTriangle, Shield 
} from "lucide-react";
import { Room, RoomStatus, RoomType } from "../types.js";

interface RoomManagerProps {
  rooms: Room[];
  onUpdateRoomStatus: (roomNumber: string, status: RoomStatus, notes?: string) => void;
}

export default function RoomManager({
  rooms,
  onUpdateRoomStatus
}: RoomManagerProps) {
  const [selectedRoomNumber, setSelectedRoomNumber] = useState<string | null>(null);
  const [roomChangeNotes, setRoomChangeNotes] = useState("");
  const [filterType, setFilterType] = useState<string>("All");

  const selectedRoom = rooms.find(r => r.roomNumber === selectedRoomNumber);

  // Status mapping to color styles
  const statusStyles: Record<RoomStatus, { bg: string; text: string; border: string; label: string }> = {
    [RoomStatus.AVAILABLE]: { bg: "bg-emerald-50 hover:bg-emerald-100/80", text: "text-emerald-700", border: "border-emerald-300", label: "Available" },
    [RoomStatus.OCCUPIED]: { bg: "bg-red-50 hover:bg-red-100/80", text: "text-red-700", border: "border-red-300", label: "Occupied" },
    [RoomStatus.CLEANING]: { bg: "bg-amber-50 hover:bg-amber-100/80", text: "text-amber-700", border: "border-amber-300", label: "Cleaning" },
    [RoomStatus.RESERVED]: { bg: "bg-blue-50 hover:bg-blue-100/80", text: "text-blue-700", border: "border-blue-300", label: "Reserved" },
    [RoomStatus.MAINTENANCE]: { bg: "bg-gray-100 hover:bg-gray-200/80", text: "text-gray-700", border: "border-gray-300", label: "Maintenance" }
  };

  const filteredRooms = rooms.filter(room => filterType === "All" || room.type === filterType);

  // Quick Action triggers
  const handleModifyStatus = (status: RoomStatus) => {
    if (!selectedRoomNumber) return;
    onUpdateRoomStatus(selectedRoomNumber, status, roomChangeNotes);
    setRoomChangeNotes("");
  };

  return (
    <div className="space-y-6">
      
      {/* Title & Classification filters */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">Hotel PMS Room Grid</h2>
          <p className="text-xs text-gray-500 font-serif">Visual grid representing active room statuses. Select room to dispatch orders or housekeeping</p>
        </div>

        {/* Filter categories tabs */}
        <div className="flex items-center space-x-1 overflow-x-auto w-full sm:w-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            onClick={() => setFilterType("All")}
            className={`px-2.5 sm:px-3 py-1.5 text-xs rounded-lg font-serif transition-colors shrink-0 ${
              filterType === "All" ? "bg-brand-brown text-brand-cream font-bold" : "bg-white text-gray-500 border border-slate-100"
            }`}
          >
            All Sections
          </button>
          {Object.values(RoomType).map(t => (
            <button
              key={t}
              onClick={() => setFilterType(t)}
              className={`px-2.5 py-1.5 text-xs rounded-lg font-serif transition-colors shrink-0 ${
                filterType === t ? "bg-brand-brown text-brand-cream font-bold" : "bg-white text-gray-500 border border-slate-100"
              }`}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      {/* Main split work layout: left maps grid, right control drawer */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
        
        {/* Left Side: Room visual cards map */}
        <div className="lg:col-span-2 space-y-4">
          
          {/* Legend guide color markers */}
          <div className="bg-white p-3 rounded-xl royal-border border-brand-gold/15 flex flex-wrap gap-2 sm:gap-4 justify-between text-[11px] font-serif text-gray-600 shadow-sm">
            <div className="flex items-center space-x-1.5"><span className="h-3 w-3 bg-emerald-500 rounded border border-emerald-300" /> <span>Available</span></div>
            <div className="flex items-center space-x-1.5"><span className="h-3 w-3 bg-red-500 rounded border border-red-300" /> <span>Occupied</span></div>
            <div className="flex items-center space-x-1.5"><span className="h-3 w-3 bg-amber-400 rounded border border-amber-300 animate-pulse" /> <span>Cleaning</span></div>
            <div className="flex items-center space-x-1.5"><span className="h-3 w-3 bg-blue-500 rounded border border-blue-200" /> <span>Reserved</span></div>
            <div className="flex items-center space-x-1.5"><span className="h-3 w-3 bg-gray-400 rounded border border-gray-300" /> <span>Maint.</span></div>
          </div>

          {/* Interactive room blocks catalog */}
          <div className="grid grid-cols-3 sm:grid-cols-3 md:grid-cols-4 gap-3" id="pms-room-grid-map">
            {filteredRooms.map((room) => {
              const design = statusStyles[room.status];
              const isSelected = selectedRoomNumber === room.roomNumber;
              return (
                <button
                  key={room.roomNumber}
                  id={`pms-room-btn-${room.roomNumber}`}
                  onClick={() => {
                    setSelectedRoomNumber(room.roomNumber);
                    setRoomChangeNotes(room.notes || "");
                  }}
                  className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all aspect-square cursor-pointer min-h-[110px] relative overflow-hidden ${
                    design.bg
                  } ${design.border} ${
                    isSelected ? "ring-2 ring-brand-orange border-brand-orange scale-[1.03] shadow-md z-10" : ""
                  }`}
                >
                  
                  {/* Category icon indicators top */}
                  <div className="w-full flex justify-between items-start">
                    <span className="font-serif font-black text-xl text-brand-brown">{room.roomNumber}</span>
                    <span className="text-[9px] font-sans font-bold bg-white/70 px-1.5 py-0.5 rounded border border-slate-100 select-none uppercase tracking-wider text-slate-500 truncate max-w-[80px]">
                      {room.type === RoomType.SUITE ? "Suite" :
                       room.type === RoomType.COTTAGE ? "Cottage" :
                       room.type === RoomType.FAMILY_ROOM ? "Family" : "Deluxe"}
                    </span>
                  </div>

                  {/* Occupant Detail or Warning */}
                  <div className="mt-auto space-y-1">
                    <p className={`text-[10px] uppercase font-bold leading-none tracking-wider ${design.text}`}>
                      {design.label}
                    </p>
                    {room.guestName ? (
                      <p className="text-[10px] text-gray-700 font-bold font-serif line-clamp-1 flex items-center gap-0.5 mt-1">
                        <User size={10} className="text-[#C58B45]" /> {room.guestName}
                      </p>
                    ) : (
                      <p className="text-[9px] text-gray-400/80 font-mono mt-1">₹{room.price.toLocaleString()}/Night</p>
                    )}
                  </div>

                  {/* Alert Dot for special notes */}
                  {room.notes && (
                    <span className="absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-brand-orange" title={room.notes} />
                  )}

                </button>
              );
            })}
          </div>

        </div>

        {/* Right Side: Quick Action & Assign Manager Drawer */}
        <div className="bg-white p-5 rounded-2xl royal-border border-brand-gold/20 shadow-sm text-xs space-y-4">
          
          <h3 className="font-serif font-bold text-sm text-brand-brown tracking-wide uppercase border-b border-gray-100 pb-2.5 flex items-center gap-2">
            <Settings size={15} className="text-brand-gold" /> Stay Control Board
          </h3>

          {selectedRoom ? (
            <div className="space-y-4" id="room-detail-pms-panel">
              
              {/* Selected Room Header */}
              <div className="bg-brand-cream/30 p-3.5 rounded-xl border border-brand-gold/15 text-slate-700">
                <p className="font-serif font-extrabold text-[#2B1A12] text-sm flex items-center justify-between">
                  <span>Room Allocation #{selectedRoom.roomNumber}</span>
                  <span className={`text-[10px] px-2 py-0.5 rounded uppercase font-bold text-white border-l-2 border-slate-50 border ${
                    selectedRoom.status === RoomStatus.OCCUPIED ? "bg-red-500" :
                    selectedRoom.status === RoomStatus.AVAILABLE ? "bg-emerald-500" :
                    selectedRoom.status === RoomStatus.CLEANING ? "bg-amber-400 animate-pulse" : "bg-gray-400"
                  }`}>{selectedRoom.status}</span>
                </p>
                <p className="text-[10px] text-gray-500 mt-1 uppercase font-semibold">{selectedRoom.type} — Rate: ₹{selectedRoom.price.toLocaleString()}/N</p>
              </div>

              {/* Occupant Stream if occupied */}
              {selectedRoom.guestName && (
                <div className="bg-red-50/50 p-3 rounded-xl border border-red-100 space-y-2">
                  <span className="text-[9px] text-red-500 uppercase font-serif font-bold block">Current Guest Itinerary</span>
                  <div className="flex items-start space-x-2">
                    <User size={13} className="text-[#E97422] mt-0.5 shrink-0" />
                    <div>
                      <p className="font-serif font-bold text-slate-800 text-xs">{selectedRoom.guestName}</p>
                      {selectedRoom.checkoutDate && (
                        <p className="text-[10px] text-slate-500 font-light mt-0.5">Staying until: <strong>{selectedRoom.checkoutDate}</strong></p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Quick status notes log display */}
              <div className="space-y-1 bg-gray-50 p-3 rounded-lg border border-gray-100">
                <span className="text-[9px] uppercase font-bold text-slate-400">Section Alert/Cleaning notes:</span>
                <p className="text-slate-600 font-light italic">
                  {selectedRoom.notes ? `"${selectedRoom.notes}"` : "No alert logs or special clean instructions set for room."}
                </p>
              </div>

              {/* Status Update Quick Buttons Column */}
              <div className="space-y-2 border-t border-gray-100 pt-3">
                <span className="text-[10px] font-serif uppercase tracking-wider text-slate-500 block">Override Room Status</span>
                
                <div className="grid grid-cols-2 gap-2 text-[11px] font-serif">
                  <button
                    id="btn-mark-available"
                    onClick={() => handleModifyStatus(RoomStatus.AVAILABLE)}
                    className="flex items-center justify-center space-x-1.5 py-2 px-2 border border-emerald-200 bg-emerald-50 text-emerald-700 rounded-lg hover:bg-emerald-100 focus:outline-none"
                  >
                    <span>Available</span>
                  </button>
                  <button
                    id="btn-mark-cleaning"
                    onClick={() => handleModifyStatus(RoomStatus.CLEANING)}
                    className="flex items-center justify-center space-x-1.5 py-2 px-2 border border-amber-200 bg-amber-50 text-amber-700 rounded-lg hover:bg-amber-100 focus:outline-none"
                  >
                    <span>Cleaning</span>
                  </button>
                  <button
                    id="btn-mark-maintenance"
                    onClick={() => handleModifyStatus(RoomStatus.MAINTENANCE)}
                    className="flex items-center justify-center space-x-1.5 py-2 px-2 border border-gray-300 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 focus:outline-none"
                  >
                    <span>Maintenance</span>
                  </button>
                  <button
                    id="btn-mark-reserved"
                    onClick={() => handleModifyStatus(RoomStatus.RESERVED)}
                    className="flex items-center justify-center space-x-1.5 py-2 px-2 border border-blue-200 bg-blue-50 text-blue-700 rounded-lg hover:bg-blue-100 focus:outline-none"
                  >
                    <span>Block (Reserved)</span>
                  </button>
                </div>

              </div>

              {/* Custom notes logger */}
              <div className="space-y-1.5">
                <label className="text-[10px] font-serif uppercase tracking-wider text-slate-500 block">Change Reason / Instructions</label>
                <input
                  type="text"
                  placeholder="e.g. Broken faucet, VIP checkout"
                  value={roomChangeNotes}
                  onChange={(e) => setRoomChangeNotes(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold bg-slate-50/50"
                />
                <p className="text-[9px] text-[#C58B45] italic mt-0.5">Clicking status buttons above applies modifications with comments.</p>
              </div>

            </div>
          ) : (
            <div className="py-12 text-center text-gray-400">
              <Layers size={24} className="mx-auto text-slate-300 mb-1.5 animate-bounce" />
              <p className="font-serif">No Room Selected</p>
              <p className="text-[10.5px] mt-0.5 leading-normal px-2">Tap any room cell in the Resort visual blocks map to check occupancy details or override active service status.</p>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}
