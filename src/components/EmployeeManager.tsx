/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Users, UserPlus, Phone, Calendar, ShieldCheck, 
  Search, CheckCircle2, AlertTriangle, Play 
} from "lucide-react";
import { Employee, EmployeeRole } from "../types.js";

interface EmployeeManagerProps {
  employees: Employee[];
  onAddEmployee: (emp: Partial<Employee>) => void;
  onUpdateEmployee: (id: string, updates: Partial<Employee>) => void;
  onMarkAttendance: (id: string, date: string, status: "Present" | "Absent" | "Half-day" | "Leave") => void;
}

export default function EmployeeManager({
  employees,
  onAddEmployee,
  onUpdateEmployee,
  onMarkAttendance
}: EmployeeManagerProps) {
  const [formOpen, setFormOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [attendanceDate, setAttendanceDate] = useState("2026-06-15"); // default system anchor

  // Form states
  const [name, setName] = useState("");
  const [role, setRole] = useState<EmployeeRole>(EmployeeRole.HOUSEKEEPING);
  const [department, setDepartment] = useState("");
  const [phone, setPhone] = useState("");
  const [salary, setSalary] = useState(25000);
  const [joiningDate, setJoiningDate] = useState("2026-06-16");
  const [shiftTiming, setShiftTiming] = useState<any>("Morning (7 AM - 3 PM)");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone || !department) {
      alert("Please complete name, phone, and department values.");
      return;
    }

    onAddEmployee({
      name,
      role,
      department,
      phone,
      salary: Number(salary),
      joiningDate,
      shiftTiming,
      status: "Active"
    });

    setName("");
    setPhone("");
    setDepartment("");
    setFormOpen(false);
  };

  const filteredEmployees = employees.filter(emp => 
    emp.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
    emp.department.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      
      {/* Title & Hub Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-lg sm:text-xl font-serif font-bold text-brand-brown tracking-wide uppercase">Employee Hub & Rosters</h2>
          <p className="text-xs text-gray-500 font-serif font-light">Enlist staff directories, regulate attendance checksheets, and shift timings</p>
        </div>

        <button
          onClick={() => setFormOpen(true)}
          className="flex items-center space-x-2 bg-brand-orange text-white hover:bg-brand-orange/90 rounded-lg px-4 py-2 text-xs font-serif font-bold shadow-sm cursor-pointer"
        >
          <UserPlus size={14} />
          <span>Add Employee</span>
        </button>
      </div>

      {/* Attendance & Search Controls bar */}
      <div className="bg-white p-4 rounded-xl shadow-sm border border-brand-gold/15 flex flex-col md:flex-row gap-4 items-center justify-between">
        
        {/* Attendance Date anchor selector */}
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <span className="font-serif text-slate-500 text-xs shrink-0 block">Roster Logging Date:</span>
          <input
            type="date"
            value={attendanceDate}
            onChange={(e) => setAttendanceDate(e.target.value)}
            className="px-3 py-1.5 border border-slate-200 text-xs rounded-lg bg-slate-50 focus:outline-none focus:ring-1 focus:ring-brand-gold font-mono"
          />
        </div>

        {/* Directory finder search input */}
        <div className="relative w-full md:w-80">
          <Search size={14} className="absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            placeholder="Search staff, roles or departments..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 border border-slate-200 text-xs rounded-lg focus:outline-none bg-slate-50/50"
          />
        </div>

      </div>

      {/* Roster list table */}
      <div className="bg-white rounded-2xl shadow-sm border border-brand-gold/15 overflow-hidden">
        <div className="overflow-x-auto -mx-0">
          <table className="w-full min-w-[640px] text-left text-xs border-collapse">
            
            <thead className="bg-brand-cream font-serif text-brand-brown uppercase tracking-wider text-[9px] border-b border-brand-gold/15">
              <tr>
                <th className="p-4">Staff Member</th>
                <th className="p-4">Duty Role</th>
                <th className="p-4">Shift Timings</th>
                <th className="p-4">Monthly Salary</th>
                <th className="p-4">Roster: {attendanceDate}</th>
                <th className="p-4 text-center">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {filteredEmployees.map((emp) => {
                const currentAttStatus = emp.attendance[attendanceDate] || "Absent";
                return (
                  <tr key={emp.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Member */}
                    <td className="p-4">
                      <div>
                        <p className="font-serif font-bold text-gray-800 text-sm">{emp.name}</p>
                        <p className="text-gray-400 text-[10px] font-mono mt-0.5">ID: {emp.id} | {emp.phone}</p>
                      </div>
                    </td>

                    {/* Role & Dept */}
                    <td className="p-4">
                      <div>
                        <p className="font-semibold text-gray-800">{emp.role}</p>
                        <p className="text-gray-400 text-[10px]">{emp.department}</p>
                      </div>
                    </td>

                    {/* Shift */}
                    <td className="p-4 font-light text-slate-600">
                      {emp.shiftTiming}
                    </td>

                    {/* Salary & Joindate */}
                    <td className="p-4 font-mono font-bold text-brand-brown">
                      <div>
                        <p>₹{emp.salary.toLocaleString()}</p>
                        <p className="text-gray-400 font-sans font-light text-[9px] mt-0.5">Joined: {emp.joiningDate}</p>
                      </div>
                    </td>

                    {/* Quick Attendance Selector */}
                    <td className="p-4">
                      <div className="flex items-center space-x-1">
                        {["Present", "Absent", "Half-day", "Leave"].map((att) => (
                          <button
                            key={att}
                            onClick={() => onMarkAttendance(emp.id, attendanceDate, att as any)}
                            className={`px-2 py-1 text-[9px] font-bold rounded transition-colors ${
                              currentAttStatus === att
                                ? att === "Present" ? "bg-emerald-100 text-emerald-800 border border-emerald-300" :
                                  att === "Absent" ? "bg-red-100 text-red-800 border border-red-300" :
                                  att === "Half-day" ? "bg-amber-100 text-amber-800 border border-amber-300" :
                                  "bg-blue-100 text-blue-800 border border-blue-300"
                                : "bg-gray-50 text-gray-500 hover:bg-gray-100"
                            }`}
                          >
                            {att}
                          </button>
                        ))}
                      </div>
                    </td>

                    {/* Active override status toggle */}
                    <td className="p-4 text-center">
                      <button
                        onClick={() => {
                          const nextStatus = emp.status === "Active" ? "Inactive" : "Active";
                          onUpdateEmployee(emp.id, { status: nextStatus });
                        }}
                        className={`px-2.5 py-1 text-[9px] rounded-full font-bold uppercase ${
                          emp.status === "Active"
                            ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                            : "bg-gray-100 text-gray-400 border border-gray-200"
                        }`}
                      >
                        {emp.status}
                      </button>
                    </td>

                  </tr>
                );
              })}
            </tbody>

          </table>
        </div>
      </div>

      {/* Add Employee Dialog Box modal */}
      {formOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="fixed inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setFormOpen(false)} />
          
          <div className="bg-white w-full max-w-md rounded-xl royal-border border-brand-gold shadow-2xl relative z-10 overflow-hidden text-xs">
            
            <div className="bg-brand-brown py-3.5 px-4 text-brand-cream border-b border-brand-gold/20 flex justify-between items-center">
              <span className="font-serif font-bold text-sm tracking-wide uppercase flex items-center gap-1.5">
                <Users size={16} className="text-brand-gold" /> Onboard Royal Service Staff
              </span>
              <button onClick={() => setFormOpen(false)} className="text-brand-cream/80 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleSubmit} className="p-5 space-y-3.5">
              
              <div className="space-y-1">
                <label className="font-serif text-slate-500 block">Staff Full Name *</label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold bg-slate-50/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Assigned Role</label>
                  <select
                    value={role}
                    onChange={(e) => setRole(e.target.value as EmployeeRole)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-white font-serif"
                  >
                    {Object.values(EmployeeRole).map(r => (
                      <option key={r} value={r}>{r}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Department *</label>
                  <input
                    type="text"
                    required
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Front Desk / Kitchen"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold"
                  />
                </div>

              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Contact Phone *</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 99000 XXXXX"
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Monthly Salary (INR) *</label>
                  <input
                    type="number"
                    required
                    value={salary}
                    onChange={(e) => setSalary(Number(e.target.value))}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold font-mono"
                  />
                </div>

              </div>

              <div className="grid grid-cols-2 gap-3">
                
                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Shift Assignment</label>
                  <select
                    value={shiftTiming}
                    onChange={(e) => setShiftTiming(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none bg-white"
                  >
                    <option value="Morning (7 AM - 3 PM)">Morning (7 AM - 3 PM)</option>
                    <option value="Evening (3 PM - 11 PM)">Evening (3 PM - 11 PM)</option>
                    <option value="Night (11 PM - 7 AM)">Night (11 PM - 7 AM)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="font-serif text-slate-500 block">Joining Date *</label>
                  <input
                    type="date"
                    required
                    value={joiningDate}
                    onChange={(e) => setJoiningDate(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-gold"
                  />
                </div>

              </div>

              <div className="flex justify-end space-x-2.5 pt-3 border-t border-slate-100">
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
                  Onboard Employee
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}
