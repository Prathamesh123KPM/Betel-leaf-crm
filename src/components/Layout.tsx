/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { 
  Crown, Bell, ClipboardList, Calendar, Users, 
  Layers, Package, Coffee, Receipt, FileBarChart, 
  Settings, LogOut, Menu, X, Landmark, Home, Sliders, Utensils
} from "lucide-react";
import { UserRole, Notification } from "../types.js";
import logo from "../../assets/betelleaf.png";

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: UserRole;
  setUserRole: (role: UserRole) => void;
  notifications: Notification[];
  onReadAllNotifications: () => void;
}

export default function Layout({
  children,
  activeTab,
  setActiveTab,
  userRole,
  setUserRole,
  notifications,
  onReadAllNotifications
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifDropdownOpen, setNotifDropdownOpen] = useState(false);

  const unreadNotifs = notifications.filter(n => !n.read);

  const navigationItems = [
    { id: "dashboard", label: "Executive Info", icon: Home, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTION] },
    { id: "bookings", label: "Booking Desk", icon: Calendar, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTION] },
    { id: "rooms", label: "Room Grid & Map", icon: Layers, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTION, UserRole.STAFF] },
    { id: "employees", label: "Employee Hub", icon: Users, roles: [UserRole.ADMIN, UserRole.MANAGER] },
    { id: "assignments", label: "Work Assignment", icon: ClipboardList, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.STAFF] },
    { id: "housekeeping", label: "Housekeeping", icon: Sliders, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTION, UserRole.STAFF] },
    { id: "inventory", label: "Resort Inventory", icon: Package, roles: [UserRole.ADMIN, UserRole.MANAGER] },
    { id: "restaurant", label: "Kitchen & Orders", icon: Coffee, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTION, UserRole.STAFF] },
    { id: "billing", label: "Billing / GST Invoice", icon: Receipt, roles: [UserRole.ADMIN, UserRole.MANAGER, UserRole.RECEPTION] },
    { id: "food-calculator", label: "Food Cost Calculator", icon: Utensils, roles: [UserRole.ADMIN, UserRole.MANAGER] },
    { id: "reports", label: "Analytics & Reports", icon: FileBarChart, roles: [UserRole.ADMIN, UserRole.MANAGER] }
  ];

  const filteredNavItems = navigationItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      
      {/* Clean White Modern Header */}
      <header className="bg-white text-slate-800 border-b border-slate-100 px-4 py-3.5 flex items-center justify-between sticky top-0 z-40 shadow-sm">
        
        {/* Left Brand Area */}
        <div className="flex items-center space-x-3">
          <button 
            id="mobile-menu-toggle"
            className="md:hidden p-1 text-slate-600 hover:text-brand-orange transition-colors"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X size={22} className="text-slate-800" /> : <Menu size={22} className="text-slate-800" />}
          </button>
          
          <div className="flex items-center space-x-2.5">
            <div className="flex items-center justify-center shrink-0">
              <img src={logo} alt="Betel Leaf Resort Logo" className="h-10 w-auto object-contain" />
            </div>
            <div className="min-w-0">
              <h1 className="font-sans text-sm sm:text-base tracking-wide font-extrabold text-slate-900 flex items-center gap-1 leading-tight truncate">
                BETEL LEAF RESORT <span className="hidden sm:inline text-xs font-sans tracking-widest text-brand-orange uppercase font-extrabold">MANAGEMENT</span>
              </h1>
              <p className="hidden sm:block text-[10px] text-slate-500 font-sans leading-none tracking-widest font-medium uppercase mt-0.5">LOYALTY & LUXURY INTEGRATED</p>
            </div>
          </div>
        </div>

        {/* Dynamic Central Time Indicator */}
        <div className="hidden lg:flex items-center space-x-4 text-xs font-sans text-slate-500">
          <div className="border-r border-slate-200 pr-3">
            <span className="text-brand-orange font-bold">LOC: </span>Kelva, Maharashtra
          </div>
          <div>
            <span className="text-brand-orange font-semibold">TIME: </span> {new Date().toLocaleDateString("en-US", { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>

        {/* Right Status Actions Area */}
        <div className="flex items-center space-x-2 sm:space-x-4">
          
          {/* Active Role Simulator Switcher */}
          <div className="flex items-center space-x-1 sm:space-x-2 bg-slate-50 border border-slate-200 p-1 rounded-lg">
            <Crown size={12} className="text-brand-orange ml-1 hidden sm:inline animate-bounce" />
            <span className="text-[10px] text-slate-500 font-medium hidden lg:inline">User Simulator:</span>
            <select
              id="role-simulator-select"
              value={userRole}
              onChange={(e) => {
                const newRole = e.target.value as UserRole;
                setUserRole(newRole);
                // Reset active tab if user role restricts it
                const available = navigationItems.filter(item => item.roles.includes(newRole));
                if (!available.some(a => a.id === activeTab)) {
                  setActiveTab(available[0]?.id || "rooms");
                }
              }}
              className="bg-transparent text-slate-800 text-[10px] sm:text-xs font-sans border-none rounded focus:ring-1 focus:ring-brand-orange py-0.5 px-1 focus:outline-none cursor-pointer font-semibold max-w-[90px] sm:max-w-none"
            >
              <option value={UserRole.ADMIN}>Admin</option>
              <option value={UserRole.MANAGER}>Manager</option>
              <option value={UserRole.RECEPTION}>Reception</option>
              <option value={UserRole.STAFF}>Staff</option>
            </select>
          </div>

          {/* Luxury Notification Bell */}
          <div className="relative">
            <button 
              id="notifications-bell-btn"
              className="p-2 rounded-full hover:bg-slate-100 text-slate-600 hover:text-slate-950 transition-all relative border border-slate-100"
              onClick={() => setNotifDropdownOpen(!notifDropdownOpen)}
            >
              <Bell size={18} />
              {unreadNotifs.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-brand-orange text-white text-[10px] font-bold h-4 w-4 rounded-full flex items-center justify-center border border-white">
                  {unreadNotifs.length}
                </span>
              )}
            </button>

            {/* Dropdown Box */}
            {notifDropdownOpen && (
              <div 
                id="notifications-dropdown"
                className="absolute right-0 mt-3 w-[calc(100vw-2rem)] sm:w-80 max-w-sm bg-white text-slate-800 rounded-xl shadow-2xl border border-slate-200/80 z-50 overflow-hidden"
              >
                <div className="px-4 py-3 bg-slate-50 text-slate-900 flex justify-between items-center border-b border-slate-155">
                  <span className="font-sans text-xs font-bold tracking-wide flex items-center gap-1.5 uppercase text-slate-700">
                    <Bell size={13} className="text-brand-orange" /> System Alerts ({unreadNotifs.length})
                  </span>
                  {unreadNotifs.length > 0 && (
                    <button 
                      id="notifications-clear-btn"
                      onClick={() => {
                        onReadAllNotifications();
                        setNotifDropdownOpen(false);
                      }}
                      className="text-[10px] text-brand-orange hover:text-brand-brown font-bold underline focus:outline-none"
                    >
                      Clear All
                    </button>
                  )}
                </div>
                <div className="max-h-64 overflow-y-auto divide-y divide-gray-100">
                  {notifications.length === 0 ? (
                    <p className="p-4 text-xs text-center text-gray-400">No active notification alerts available</p>
                  ) : (
                    notifications.map((notif) => (
                      <div 
                        key={notif.id} 
                        className={`p-3 text-xs transition-all ${notif.read ? "bg-white opacity-80" : "bg-emerald-50/20 font-semibold"}`}
                      >
                        <div className="flex items-center justify-between pb-1">
                          <span className={`inline-block h-2 w-2 rounded-full mr-1.5 ${
                            notif.type === "warning" ? "bg-amber-500" :
                            notif.type === "danger" ? "bg-red-500" :
                            notif.type === "success" ? "bg-emerald-500" : "bg-blue-500"
                           }`} />
                          <span className="text-[10px] text-gray-400 font-medium">{new Date(notif.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                        </div>
                        <p className="font-bold text-slate-900">{notif.title}</p>
                        <p className="text-slate-650 font-normal mt-0.5 leading-snug">{notif.message}</p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

        </div>
      </header>

      <div className="flex-1 flex flex-row relative">
        
        {/* Left Side Clean Navigation Panel */}
        <nav className="hidden md:flex flex-col w-64 bg-white text-slate-750 border-r border-slate-100 p-4 shrink-0 min-h-[calc(100vh-62px)] relative">
          
          <div className="mb-5 pb-4 border-b border-slate-100 text-center px-1">
            <p className="text-[9px] tracking-widest text-slate-400 uppercase font-sans font-bold">Active Employee Session</p>
            <p id="user-display-name" className="text-sm font-bold text-slate-800 font-sans mt-0.5">
              {userRole === UserRole.ADMIN ? "KPM Royal Admin" :
               userRole === UserRole.MANAGER ? "Anand Raj (GM)" :
               userRole === UserRole.RECEPTION ? "Receptionist Desk 1" : "Field Duty Crew"}
            </p>
            <p className="text-[9px] bg-emerald-50 text-brand-orange border border-emerald-100 rounded-full px-2.5 py-0.5 inline-block mt-1.5 font-sans font-bold tracking-wider">
              {userRole.toUpperCase()}
            </p>
          </div>

          {/* Navigation Links List */}
          <div className="flex-1 space-y-1">
            {filteredNavItems.map((item) => {
              const IconComp = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  id={`nav-tab-${item.id}`}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center space-x-3 px-3 py-2 text-xs rounded-lg transition-all font-sans font-semibold ${
                    isActive 
                      ? "bg-brand-orange text-white shadow-sm" 
                      : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                  }`}
                >
                  <IconComp size={15} className={isActive ? "text-white" : "text-slate-500"} />
                  <span className="flex-1 text-left tracking-wide">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Clean Environment Information Footer */}
          <div className="mt-auto pt-4 border-t border-slate-100">
            <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-100 text-[10px] text-slate-500">
              <p className="font-sans font-bold text-slate-800 text-xs leading-tight mb-1">Betel Leaf Resort</p>
              <p className="leading-snug">Room Block: 13 Active PMS</p>
              <p className="leading-snug">PMS Status: Ready & Online</p>
            </div>
          </div>
        </nav>

        {/* Mobile Flyout Navigation Panel */}
        {mobileMenuOpen && (
          <div className="md:hidden fixed inset-0 z-50 flex col">
            {/* Backdrop Blur screen */}
            <div className="fixed inset-0 bg-black/45 backdrop-blur-sm" onClick={() => setMobileMenuOpen(false)} />
            
            <div className="relative flex flex-col w-72 sm:w-64 bg-white text-slate-800 p-4 border-r border-slate-150 z-10 shadow-xl min-h-screen overflow-y-auto">
              <div className="flex justify-between items-center mb-6 pb-4 border-b border-slate-100">
                <span className="font-sans text-xs font-extrabold text-slate-900 uppercase tracking-widest">Navigation Menu</span>
                <button className="text-slate-500 hover:text-slate-800" onClick={() => setMobileMenuOpen(false)}>
                  <X size={20} />
                </button>
              </div>

              <div className="space-y-1 overflow-y-auto flex-1">
                {filteredNavItems.map((item) => {
                  const IconComp = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      id={`mobile-nav-tab-${item.id}`}
                      onClick={() => {
                        setActiveTab(item.id);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center space-x-3 px-3 py-2 text-xs rounded-lg transition-all font-sans font-semibold ${
                        isActive 
                          ? "bg-brand-orange text-white shadow-sm" 
                          : "text-slate-650 hover:bg-slate-50"
                      }`}
                    >
                      <IconComp size={15} className={isActive ? "text-white" : "text-slate-500"} />
                      <span className="flex-1 text-left tracking-wider">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="mt-auto border-t border-slate-100 pt-4 text-center text-[10px] text-slate-400">
                <p className="font-semibold text-slate-500">Betel Leaf Resort Management</p>
                <p className="mt-1 font-sans text-brand-orange font-bold">Status: Online</p>
              </div>
            </div>
          </div>
        )}

        {/* Main Workspace Frame */}
        <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-y-auto max-w-full overflow-x-hidden pb-20 md:pb-6">
          {children}
        </main>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-40 shadow-lg">
        <div className="grid grid-cols-5 h-16">
          {[
            { id: "dashboard", label: "Home", icon: Home },
            { id: "bookings", label: "Bookings", icon: Calendar },
            { id: "rooms", label: "Rooms", icon: Layers },
            { id: "housekeeping", label: "Clean", icon: Sliders },
            { id: "restaurant", label: "Kitchen", icon: Coffee },
          ]
          .filter(item => filteredNavItems.some(n => n.id === item.id))
          .map(item => {
            const IconComp = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center justify-center space-y-0.5 transition-colors ${
                  isActive ? "text-brand-orange" : "text-slate-400"
                }`}
              >
                <IconComp size={18} className={isActive ? "text-brand-orange" : "text-slate-400"} />
                <span className={`text-[9px] font-bold tracking-wide ${
                  isActive ? "text-brand-orange" : "text-slate-400"
                }`}>{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
