import { NavLink } from "react-router-dom";

function Sidebar({ isOpen, onClose, onLogout }) {
  const navigation = [
    { name: "Overview", icon: "⌂", path: "/dashboard" },
    { name: "Projects", icon: "▣", path: "/projects" },
    { name: "My Tasks", icon: "☑", path: "/tasks" },
    { name: "Team", icon: "♧", path: "/team" },
    { name: "Calendar", icon: "▦", path: "/calendar" },
    {
      name: "Analytics",
      icon: "▥",
      path: "/analytics",
      highlight: true,
    },
    {
      name: "AI Projector",
      icon: "✧",
      path: "/ai-projector",
      highlight: true,
    },
  ];

  const getNavClass = (isActive, highlight) => {
    if (isActive) {
      return "bg-[#8B5E3C] font-semibold text-white shadow-[0_6px_16px_rgba(139,94,60,0.20)]";
    }

    if (highlight) {
      return "bg-[#F8F1EB] font-semibold text-[#8B5E3C] hover:translate-x-1 hover:bg-[#F1E5DA]";
    }

    return "text-[#81746A] hover:translate-x-1 hover:bg-[#F7F2ED] hover:text-[#594335]";
  };

  return (
    <>
      {isOpen && (
        <div
          onClick={onClose}
          className="fixed inset-0 z-40 cursor-pointer bg-[#30251D]/30 backdrop-blur-sm lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col border-r border-[#EFE7DF] bg-[#FFFEFC] text-[#49392F] shadow-[8px_0_35px_rgba(70,50,35,0.08)] transition-transform duration-300 lg:sticky lg:top-5 lg:inset-y-auto lg:left-auto lg:ml-5 lg:my-5 lg:h-[calc(100vh-2.5rem)] lg:w-64 lg:shrink-0 lg:rounded-[2rem] lg:border lg:shadow-[0_12px_40px_rgba(70,50,35,0.07)] ${
          isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="flex h-24 items-center justify-between border-b border-[#F1EAE3] px-6">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight text-[#392B23]">
              DevFlow <span className="text-[#A87956]">AI</span>
            </h1>

            <p className="mt-1 text-xs font-medium tracking-wide text-[#A3978D]">
              Project Management
            </p>
          </div>

          <button
            onClick={onClose}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl text-xl text-[#8D8076] transition hover:bg-[#F5EFE9] lg:hidden"
          >
            ×
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-4 py-7">
          <p className="mb-5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-[#B0A49A]">
            Workspace
          </p>

          <nav className="space-y-2">
            {navigation.map((item) => (
              <NavLink
                key={item.name}
                to={item.path}
                onClick={onClose}
                className={({ isActive }) => {
                  const navClass = getNavClass(isActive, item.highlight);

                  return `group flex items-center justify-between rounded-2xl px-4 py-3.5 text-sm transition-all duration-200 ${navClass}`;
                }}
              >
                <div className="flex items-center gap-3">
                  <span className="text-xl">{item.icon}</span>
                  <span>{item.name}</span>
                </div>

                {item.highlight && (
                  <span className="rounded-full bg-[#EBDACB] px-2 py-1 text-[9px] font-bold text-[#795033]">
                    NEW
                  </span>
                )}
              </NavLink>
            ))}
          </nav>
        </div>

        <div className="border-t border-[#F1EAE3] p-4">
          <button
            onClick={onLogout}
            className="flex w-full cursor-pointer items-center gap-3 rounded-2xl px-4 py-3.5 text-sm font-medium text-[#8A7567] transition hover:bg-[#FFF1EE] hover:text-[#C15C4B]"
          >
            <span className="text-lg">↪</span>
            Logout
          </button>

          <p className="mt-5 text-center text-[11px] font-medium text-[#B6AAA0]">
            DevFlow AI © 2026
          </p>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;
