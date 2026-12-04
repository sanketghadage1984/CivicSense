import React, { useState } from 'react'
import { NavLink, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  PlusCircle,
  FileText,
  Compass,
  Bell,
  User,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Shield,
  Layers,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import { useNotifications } from '../../context/NotificationContext'

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false)
  const { user, signOut, isAdmin } = useAuth()
  const { unreadCount } = useNotifications()

  const links = [
    { label: 'Overview', to: '/dashboard', icon: LayoutDashboard, exact: true },
    { label: 'Report Issue', to: '/dashboard/report', icon: PlusCircle },
    { label: 'My Reports', to: '/dashboard/my-reports', icon: FileText },
    { label: 'Explore Issues', to: '/explore', icon: Compass },
    {
      label: 'Notifications',
      to: '/dashboard/notifications',
      icon: Bell,
      badge: unreadCount > 0 ? unreadCount : null,
    },
    { label: 'My Profile', to: '/dashboard/profile', icon: User },
  ]

  return (
    <aside
      className={`relative flex flex-col bg-navy-900 text-slate-200 transition-all duration-300 z-30 shrink-0 ${
        collapsed ? 'w-20' : 'w-64'
      }`}
    >
      {/* Brand Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-navy-800">
        <Link to="/" className="flex items-center gap-3 overflow-hidden">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-teal-500 to-emerald-400 flex items-center justify-center text-navy-950 shadow-md shrink-0">
            <Shield className="w-5 h-5 font-bold" />
          </div>
          {!collapsed && (
            <div className="truncate">
              <span className="text-lg font-black tracking-tight text-white">
                Civic<span className="text-teal-400">Sense</span>
              </span>
              <span className="block text-[10px] font-bold text-teal-400/80 uppercase tracking-widest -mt-1">
                Citizen Portal
              </span>
            </div>
          )}
        </Link>
        <button
          onClick={() => setCollapsed(!collapsed)}
          className="hidden md:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-navy-800 transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Admin Quick Switch Pill if admin */}
      {isAdmin && !collapsed && (
        <div className="p-3">
          <Link
            to="/admin"
            className="flex items-center justify-between px-3 py-2 text-xs font-semibold rounded-lg bg-teal-500/15 text-teal-300 border border-teal-500/30 hover:bg-teal-500/25 transition-colors"
          >
            <span className="flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              Admin Portal
            </span>
            <span className="text-[10px] bg-teal-500 text-navy-950 font-bold px-1.5 py-0.5 rounded">
              Switch
            </span>
          </Link>
        </div>
      )}

      {/* Navigation Links */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        {links.map((item) => {
          const Icon = item.icon
          return (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.exact}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                  isActive
                    ? 'bg-teal-600 text-white shadow-md shadow-teal-900/40 font-semibold'
                    : 'text-slate-300 hover:bg-navy-800 hover:text-white'
                } ${collapsed ? 'justify-center px-0' : ''}`
              }
              title={collapsed ? item.label : undefined}
            >
              <div className="relative shrink-0">
                <Icon className="w-5 h-5" />
                {collapsed && item.badge && (
                  <span className="absolute -top-1 -right-1 w-2.5 h-2.5 bg-red-500 rounded-full"></span>
                )}
              </div>
              {!collapsed && (
                <>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.badge && (
                    <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-red-500 text-white">
                      {item.badge}
                    </span>
                  )}
                </>
              )}
            </NavLink>
          )
        })}
      </nav>

      {/* User profile snippet + Logout */}
      <div className="p-3 border-t border-navy-800 space-y-2">
        <div
          className={`flex items-center gap-3 p-2 rounded-xl bg-navy-800/60 ${
            collapsed ? 'justify-center' : ''
          }`}
        >
          <div className="w-9 h-9 rounded-full bg-teal-500 text-navy-950 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
            {user?.avatar ? (
              <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              user?.name?.charAt(0) || 'C'
            )}
          </div>
          {!collapsed && (
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-white truncate">{user?.name || 'Citizen'}</p>
              <p className="text-xs text-slate-400 truncate">{user?.email}</p>
            </div>
          )}
        </div>

        <button
          onClick={() => signOut()}
          className={`w-full flex items-center gap-3 px-3 py-2 text-sm font-medium text-slate-300 hover:text-red-400 hover:bg-red-950/30 rounded-xl transition-colors ${
            collapsed ? 'justify-center' : ''
          }`}
          title="Sign Out"
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </aside>
  )
}

