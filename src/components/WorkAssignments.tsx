/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  ClipboardList, Plus, Search, Calendar, CheckSquare, 
  Trash2, X, Clipboard, ArrowUpRight, CheckCircle2 
} from "lucide-react";
import { WorkAssignment, Employee } from "../types.js";

interface WorkAssignmentsProps {
  workAssignments: WorkAssignment[];
  employees: Employee[];
  onCreateAssignment: (task: Partial<WorkAssignment>) => void;
  onUpdateAssignment: (id: string, updates: Partial<WorkAssignment>) => void;
}

export default function WorkAssignments({
  workAssignments,
  employees,
  onCreateAssignment,
  onUpdateAssignment
}: WorkAssignmentsProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  // Form states
  const [taskName, setTaskName] = useState("");
  const [category, setCategory] = useState<any>("Room cleaning");
  const [description, setDescription] = useState("");
  const [assignedToId, setAssignedToId] = useState("");
  const [dueTime, setDueTime] = useState("2026-06-16T12:00:00Z");
  const [priority, setPriority] = useState<any>("Medium");
  const [roomNumber, setRoomNumber] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!taskName || !assignedToId) {
      alert("Please complete task name and employee assignment entries.");
      return;
    }

    const matchedEmployee = employees.find(emp => emp.id === assignedToId);

    onCreateAssignment({
      taskName,
      category,
      description,
      assignedToId,
      assignedToName: matchedEmployee ? matchedEmployee.name : "Suresh Gowda",
      dueTime,
      priority,
      roomNumber: roomNumber || undefined,
      status: "Pending"
    });

    setTaskName("");
    setDescription("");
    setRoomNumber("");
    setFormOpen(false);
  };

  const filteredTasks = workAssignments.filter(task => {
    const queryMatch = 
      task.taskName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.assignedToName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (task.roomNumber && task.roomNumber.includes(searchQuery));
    
    const statusMatch = statusFilter === "All" || task.status === statusFilter;
    
    return queryMatch && statusMatch;
  });

  return (
    <div className="space-y-6">
      
      {/* Title Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">Operational Duty assignments</h2>
          <p className="text-xs text-gray-500 font-serif">Issue clean room checklists, guest luggage carriage orders, and food delivery tickets</p>
        </div>

        <button
          onClick={() => {
            setFormOpen(true);
            if (employees.length > 0 && !assignedToId) {
              setAssignedToId(employees[0].id);
            }
          }}
          className="flex items-center space-x-2 bg-brand-orange text-white hover:bg-brand-orange/90 rounded-lg px-4 py-2 text-xs font-serif font-bold shadow-sm cursor-pointer"
        >
          <Plus size={14} />
          <span>Assign Active Duty</span>
        </button>
      </div>

      {/* Filter Roster toolbar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-brand-gold/15 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* State filters */}
        <div className="flex items-center space-x-1.5 overflow-x-auto w-full md:w-auto pb-1.5 md:pb-0">
          {["All", "Pending", "In progress", "Completed"].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors font-serif shrink-0 ${
                statusFilter === st 
                  ? "bg-brand-brown text-brand-cream border border-brand-gold font-bold" 
                  : "bg-gray-50 text-gray-500 hover:bg-gray-100"
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        {/* Query Finder search */}
        <div className="relative w-full md:w-80">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search task, room or staff..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold bg-slate-50/50"
          />
        </div>

      </div>

      {/* Task assignment catalog list layout */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4" id="duty-assignments-catalog">
        {filteredTasks.length === 0 ? (
          <div className="bg-white p-12 text-center rounded-xl royal-border border-brand-gold/15 col-span-full">
            <ClipboardList className="mx-auto text-slate-300 mb-2" size={32} />
            <p className="text-sm font-serif font-bold text-gray-500">No Associated Duties Listed</p>
            <p className="text-xs text-gray-400 mt-1">Assign standard or checkout room cleaning checklists below</p>
          </div>
        ) : (
          filteredTasks.map((task) => (
            <div 
              key={task.id}
              className="bg-white rounded-xl shadow-sm royal-border border-brand-gold/15 p-4 flex flex-col justify-between hover:shadow-md transition-shadow"
            >
              <div className="space-y-2.5">
                
                {/* Header title/priority */}
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[9px] font-mono tracking-wider font-bold bg-brand-cream border border-brand-gold/10 text-brand-gold uppercase block px-1.5 py-0.5 rounded max-w-max mb-1.5">
                      {task.category}
                    </span>
                    <h4 className="font-serif font-bold text-slate-900 text-sm leading-snug">{task.taskName}</h4>
                  </div>

                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase ${
                    task.priority === "High" ? "bg-red-50 text-red-600 border border-red-200" :
                    task.priority === "Medium" ? "bg-amber-50 text-amber-600 border border-amber-200" :
                    "bg-blue-50 text-blue-600 border border-blue-200"
                  }`}>
                    {task.priority} Priority
                  </span>
                </div>

                {/* Description info summary */}
                <p className="text-slate-500 leading-normal text-[11px] font-light">
                  {task.description}
                </p>

                {/* Staff member reference to */}
                <div className="bg-slate-50 border border-slate-100 p-2.5 rounded-lg flex justify-between items-center text-[10.5px]">
                  <div>
                    <span className="text-gray-400 block pb-0.5 leading-none">ASSIGNED STAFF MEMBER:</span>
                    <strong className="text-slate-800 font-serif font-semibold">{task.assignedToName}</strong>
                    <span className="text-[9px] text-gray-400"> (ID: {task.assignedToId})</span>
                  </div>
                  {task.roomNumber && (
                    <div className="text-right border-l border-slate-200 pl-4">
                      <span className="text-gray-400 block pb-0.5 leading-none">PMS ROOM ASSOCIATION:</span>
                      <strong className="text-brand-orange font-bold text-xs font-mono">Room {task.roomNumber}</strong>
                    </div>
                  )}
                </div>

                {/* Date Due tracker */}
                <div className="text-[10px] text-slate-400 flex items-center space-x-1 font-mono pt-1">
                  <Calendar size={11} />
                  <span>Stay Due Time: <strong>{new Date(task.dueTime).toLocaleString([], {hour: '2-digit', minute:'2-digit', month:'short', day:'numeric'})}</strong></span>
                </div>

              </div>

              {/* Status toggles footer bar */}
              <div className="border-t border-dashed border-slate-100 mt-4 pt-3 flex justify-between items-center">
                
                <span className="text-[9px] uppercase tracking-wider text-slate-400 font-semibold font-sans">
                  Active Task status: <strong className="text-brand-gold font-serif uppercase tracking-normal font-extrabold">{task.status}</strong>
                </span>

                <div className="flex items-center space-x-1.5">
                  {["Pending", "In progress", "Completed"].map((st) => (
                    <button
                      key={st}
                      onClick={() => onUpdateAssignment(task.id, { status: st as any })}
                      className={`px-2 py-1 text-[9px] rounded font-bold transition-all ${
                        task.status === st
                          ? st === "Completed" ? "bg-emerald-100 text-emerald-800 border border-emerald-300" :
                            st === "In progress" ? "bg-amber-100 text-amber-800 border border-amber-300 animate-pulse" :
                            "bg-slate-200 text-slate-800 border border-slate-300"
                          : "bg-slate-50 text-slate-400 hover:bg-slate-100"
                      }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>

              </div>

            </div>
          ))
        )}
      </div>

      {/* Spwan Duty Dialog modal drawer */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          
          <div className="bg-white w-full sm:max-w-md rounded-t-2xl sm:rounded-xl royal-border border-brand-gold shadow-2xl relative z-10 overflow-hidden text-xs max-h-[90vh] flex flex-col">
            
            <div className="bg-brand-brown py-3.5 px-4 text-brand-cream border-b border-brand-gold/20 flex justify-between items-center">
              <span className="font-serif font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                <Clipboard size={16} className="text-brand-gold" /> Assign Operational Task
              </span>
              <button onClick={() => setFormOpen(false)} className="text-brand-cream/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 sm:p-5 space-y-4 overflow-y-auto">
              
              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Duty / Task Heading *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Sanitize Suite 201 Balcony"
                  value={taskName}
                  onChange={(e) => setTaskName(e.target.value)}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Task Classification Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white"
                  >
                    <option value="Room cleaning">Room cleaning checklist</option>
                    <option value="Guest luggage">Guest luggage carriage</option>
                    <option value="Food service">Dining room F&B service</option>
                    <option value="Pool cleaning">Pool cleansing</option>
                    <option value="Garden maintenance">Heritage gardens care</option>
                    <option value="Event setup">Resort Event layout</option>
                    <option value="Misc">Miscellaneous work</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Association Room (Optional)</label>
                  <input
                    type="text"
                    placeholder="e.g. 101, 302"
                    value={roomNumber}
                    onChange={(e) => setRoomNumber(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                  />
                </div>

              </div>

              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Work Instruction description</label>
                <textarea
                  placeholder="Inscribe instructions cleanly for employee references on field."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={2}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Assign Duty To Employee *</label>
                  <select
                    value={assignedToId}
                    onChange={(e) => setAssignedToId(e.target.value)}
                    required
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-white font-serif"
                  >
                    {employees.map(emp => (
                      <option key={emp.id} value={emp.id}>{emp.name} ({emp.role})</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Duty Priority Index</label>
                  <select
                    value={priority}
                    onChange={(e) => setPriority(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-white font-serif"
                  >
                    <option value="Low">Low Priority</option>
                    <option value="Medium">Medium Priority</option>
                    <option value="High">High Priority (Emergency)</option>
                  </select>
                </div>

              </div>

              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Complete Deadline Due Time</label>
                <input
                  type="datetime-local"
                  required
                  value={dueTime.slice(0, 16)}
                  onChange={(e) => setDueTime(new Date(e.target.value).toISOString())}
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none font-mono"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFormOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-55"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-brand-orange text-white font-bold font-serif rounded-lg hover:bg-brand-orange/95"
                >
                  Confirm Duty Assignment
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
