/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Sparkles, ShieldCheck, HelpCircle, HardHat, 
  Calendar, Check, User, RefreshCw, AlertCircle 
} from "lucide-react";
import { Room, RoomStatus, Employee, EmployeeRole } from "../types.js";

interface HousekeepingProps {
  rooms: Room[];
  employees: Employee[];
  onUpdateRoomStatus: (roomNumber: string, status: RoomStatus, notes?: string) => void;
}

export default function Housekeeping({
  rooms,
  employees,
  onUpdateRoomStatus
}: HousekeepingProps) {
  const [filterCleanState, setFilterCleanState] = useState<string>("All");

  const housekeepingStaff = employees.filter(e => e.role === EmployeeRole.HOUSEKEEPING && e.status === "Active");

  // Filtering list
  const cleaningRooms = rooms.filter(r => {
    if (filterCleanState === "All") return r.status === RoomStatus.CLEANING || r.status === RoomStatus.AVAILABLE || r.status === RoomStatus.MAINTENANCE;
    if (filterCleanState === "Cleaning") return r.status === RoomStatus.CLEANING;
    if (filterCleanState === "Available") return r.status === RoomStatus.AVAILABLE;
    return r.status === RoomStatus.MAINTENANCE;
  });

  return (
    <div className="space-y-6">
      
      {/* Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">Housekeeping & Inspections</h2>
          <p className="text-xs text-gray-500 font-serif">Acknowledge completion of rooms sanitation, linen changes, and approving available lists</p>
        </div>

        {/* Filter buttons */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full sm:w-auto">
          {["All Workgroups", "Cleaning", "Available", "Maintenance"].map((f) => {
            const val = f === "All Workgroups" ? "All" : f;
            return (
              <button
                key={f}
                onClick={() => setFilterCleanState(val)}
                className={`px-3 py-1.5 text-xs rounded-lg transition-colors font-serif shrink-0 ${
                  filterCleanState === val 
                    ? "bg-brand-brown text-brand-cream border border-brand-gold font-bold" 
                    : "bg-white text-gray-500 hover:bg-gray-100"
                }`}
              >
                {f}
              </button>
            );
          })}
        </div>
      </div>

      {/* Housekeeps rosters grid layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="housekeep-roster-list">
        {cleaningRooms.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl royal-border border-brand-gold/15 col-span-full">
            <Sparkles className="mx-auto text-slate-300 mb-2 animate-pulse" size={32} />
            <p className="text-sm font-serif font-bold text-gray-500 font-serif">All Sweep Logs are Approved</p>
            <p className="text-xs text-gray-400 mt-1">Resort rooms are pristine. Clean checklists spawn on checkouts.</p>
          </div>
        ) : (
          cleaningRooms.map((room) => (
            <div 
              key={room.roomNumber}
              className={`bg-white rounded-xl shadow-sm border p-4 flex flex-col justify-between transition-all ${
                room.status === RoomStatus.CLEANING 
                  ? "border-amber-300 bg-amber-50/20 shadow-md" 
                  : room.status === RoomStatus.MAINTENANCE 
                  ? "border-gray-200 bg-gray-50/30" 
                  : "border-emerald-300 bg-emerald-50/10"
              }`}
            >
              <div className="space-y-3">
                
                {/* Header detail */}
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-serif font-extrabold text-[#2B1A12] text-base leading-none">Resort Room {room.roomNumber}</h4>
                    <p className="text-[10px] text-gray-400 font-mono mt-1 uppercase">{room.type}</p>
                  </div>

                  <span className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider border ${
                    room.status === RoomStatus.CLEANING ? "bg-amber-100 text-amber-700 border-amber-300" :
                    room.status === RoomStatus.AVAILABLE ? "bg-emerald-100 text-emerald-700 border-emerald-300" :
                    "bg-gray-100 text-gray-700 border-gray-300"
                  }`}>
                    {room.status}
                  </span>
                </div>

                {/* Operations checklist items progress simulation */}
                <div className="space-y-1.5 border-t border-dashed border-gray-200/65 pt-2.5">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold block">Cleansing Audit Checklist</span>
                  
                  <div className="space-y-1 text-[10.5px] text-slate-600 font-light">
                    <p className="flex items-center gap-1.5"><strong className="text-emerald-500 font-sans">✓</strong> Dusting & sweeping complete</p>
                    <p className="flex items-center gap-1.5"><strong className="text-emerald-500 font-sans">✓</strong> Premium soap toiletries replenished</p>
                    <p className="flex items-center gap-1.5">
                      {room.status === RoomStatus.AVAILABLE ? (
                        <span className="text-emerald-500 font-bold block">✓ Premium linen swap approved</span>
                      ) : (
                        <span className="text-slate-400 block">• Fresh luxury linen bedsheet replacement pending</span>
                      )}
                    </p>
                  </div>
                </div>

                {/* Warnings or alert notes display */}
                {room.notes && (
                  <div className="bg-white/80 p-2.5 rounded-lg border border-slate-100 flex items-start gap-1.5 text-[10px] text-brand-brown">
                    <AlertCircle size={12} className="text-amber-500 shrink-0 mt-0.5" />
                    <span>Duty notes: <strong className="font-serif italic font-normal">"{room.notes}"</strong></span>
                  </div>
                )}

              </div>

              {/* Action buttons footer */}
              <div className="border-t border-slate-100 mt-4 pt-3 flex items-center justify-between text-[11px]">
                
                <span className="text-slate-400 font-serif">
                  Staff: <strong className="text-slate-700 font-normal">Suresh Gowda</strong>
                </span>

                <div className="flex items-center space-x-1.5">
                  {room.status === RoomStatus.CLEANING && (
                    <button
                      onClick={() => onUpdateRoomStatus(room.roomNumber, RoomStatus.AVAILABLE, "Sanitized and Approved. Available for booking.")}
                      className="px-3 py-1.5 bg-emerald-600 text-white hover:bg-emerald-700 rounded-lg text-[10px] font-bold font-serif shadow-sm flex items-center gap-1 cursor-pointer"
                    >
                      <Check size={11} />
                      <span>Approve Room</span>
                    </button>
                  )}

                  {room.status === RoomStatus.AVAILABLE && (
                    <span className="text-[10px] text-emerald-600 border border-emerald-300 bg-emerald-50 rounded px-2 py-0.5 font-bold font-serif uppercase tracking-wider">
                      Inspected Ready
                    </span>
                  )}

                  {room.status === RoomStatus.MAINTENANCE && (
                    <button
                      onClick={() => onUpdateRoomStatus(room.roomNumber, RoomStatus.CLEANING, "Post maintenance cleansing verification.")}
                      className="px-3 py-1.5 bg-amber-500 hover:bg-amber-600 text-white rounded-lg text-[10px] font-bold font-serif shadow"
                    >
                      Dispatch Clean
                    </button>
                  )}
                </div>

              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
