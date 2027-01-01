import { NavLink } from "react-router-dom";

function OwnerSidebar({ isOpen, onClose, onLogout }) {
  const navigation = [
    { name: "Overview", icon: "⌂", path: "/owner-dashboard" },
    { name: "All Users", icon: "♙", path: "/owner-users" },
    { name: "All Projects", icon: "▣", path: "/owner-projects" },
    { name: "All Tasks", icon: "☑", path: "/owner-tasks" },
  ];

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/50 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#493522] bg-[#17120f] text-white shadow-2xl transition-transform duration-300 lg:sticky lg:top-5 lg:inset-y-auto lg:left-auto lg:ml-5 lg:my-5 lg:h-[calc(100vh-2.5rem)] lg:w-64 lg:shrink-0 lg:rounded-[2rem] ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        {/* Branding */}
        <div className="flex h-24 items-center justify-between border-b border-[#493522] px-6">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              DevFlow <span className="text-amber-400">AI</span>
            </h1>

            <p className="mt-1 text-xs font-semibold tracking-widest text-amber-500">
              OWNER PORTAL
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-xl text-xl text-gray-400 hover:bg-[#35271c] lg:hidden"
          >
            ×
          </button>
        </div>

        {/* Navigation */}
        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-gray-500">
            Administration
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                end={item.path === "/owner-dashboard"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-2xl px-4 py-3.5 text-sm transition-all ${
                    isActive
                      ? "bg-amber-500 font-bold text-[#17120f] shadow-lg shadow-amber-900/20"
                      : "text-gray-400 hover:bg-[#35271c] hover:text-amber-300"
                  }`
                }
              >
                <span className="text-xl">{item.icon}</span>
                <span>{item.name}</span>
              </NavLink>
            ))}
          </nav>
        </div>

        {/* Logout */}
        <div className="border-t border-[#493522] p-4">
          <button
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-medium text-gray-400 transition hover:bg-red-500/10 hover:text-red-400"
          >
            <span className="text-lg">↪</span>
            Logout
          </button>

          <p className="mt-5 text-center text-[11px] text-gray-600">
            DevFlow AI · Owner Access
          </p>
        </div>
      </aside>
    </>
  );
}

export default OwnerSidebar;
