import { Outlet, NavLink } from "react-router";
import { Footer } from "./Footer";

export function Layout() {
  return (
    <div className="min-h-screen flex flex-col bg-[#e8f3ee]">
      {/* Header */}
      <header className="bg-gradient-to-r from-[#1a4d3a] to-[#2d6b4f] text-white px-6 py-3 flex justify-between items-center">
        <div>
          <h1 className="text-xl font-semibold">RRLMS</h1>
          <p className="text-xs opacity-90">Regulatory Reporting Lifecycle Management System</p>
        </div>
        <div className="flex items-center gap-4">
          <span className="text-sm">admin-1</span>
          <button className="px-4 py-1.5 bg-[#2d6b4f] hover:bg-[#3d7b5f] rounded text-sm border border-white/20">
            ADMIN
          </button>
          <button className="px-4 py-1.5 bg-[#2d8b5f] hover:bg-[#3d9b6f] rounded text-sm">
            Sign Out
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <aside className="w-64 bg-white border-r border-gray-200">
          <nav className="py-4">
            <NavLink
              to="/"
              end
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Dashboard
            </NavLink>
            <NavLink
              to="/report-catalog"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Report Catalog
            </NavLink>
            <NavLink
              to="/submission-queue"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Submission Queue
            </NavLink>
            <NavLink
              to="/reports"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Reports
            </NavLink>
            <NavLink
              to="/analytics"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Analytics
            </NavLink>
            <NavLink
              to="/approval-history"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Approval History
            </NavLink>
            <NavLink
              to="/audit-log"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Audit Log
            </NavLink>
            
            {/* Admin Section */}
            <div className="mt-6 mb-2 px-6">
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Admin</h3>
            </div>
            <NavLink
              to="/admin/email-templates"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              Email Templates
            </NavLink>
            <NavLink
              to="/admin-config"
              className={({ isActive }) =>
                `block px-6 py-2.5 text-sm hover:bg-gray-50 ${
                  isActive ? "bg-[#2d8b5f] text-white hover:bg-[#2d8b5f]" : "text-gray-700"
                }`
              }
            >
              System Configuration
            </NavLink>
          </nav>
        </aside>

        {/* Main Content */}
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>

      {/* Footer */}
      <Footer />
    </div>
  );
}