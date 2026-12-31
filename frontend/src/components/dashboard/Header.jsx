import { useState } from "react";
import PageGuide from "./PageGuide";

function Header({
  userName,
  userRole = "Member",
  onLogout,
  onMenuClick,
  title = "Overview",
  guideKey = "dashboard",
}) {
  const [guideOpen, setGuideOpen] = useState(false);

  // About guide open karna
  const openGuide = () => {
    setGuideOpen(true);
  };

  // About guide close karna
  const closeGuide = () => {
    setGuideOpen(false);
  };

  // Page refresh karna
  const refreshPage = () => {
    window.location.reload();
  };

  return (
    <>
      <header className="sticky top-0 z-30 mx-4 mt-5 flex min-h-20 flex-wrap items-center justify-between gap-4 rounded-[1.75rem] border border-[#EEE7E0] bg-[#FFFEFC] px-5 py-4 shadow-[0_5px_25px_rgba(70,50,35,0.04)] backdrop-blur-md sm:mx-8 sm:px-7">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onMenuClick}
            aria-label="Open sidebar menu"
            className="flex h-10 w-10 cursor-pointer items-center justify-center rounded-xl bg-[#F6F0EA] text-xl text-[#72523D] transition hover:bg-[#EDE2D7] lg:hidden"
          >
            ☰
          </button>

          <div>
            <h2 className="text-xl font-bold tracking-tight text-[#392B23] sm:text-2xl">
              {title}
            </h2>

            <p className="mt-1 text-sm text-[#998D83]">
              Welcome back, {userName || "User"}!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={openGuide}
            className="rounded-xl border border-[#EADCCF] bg-[#F8F1EB] px-4 py-2.5 text-sm font-semibold text-[#8B5E3C] transition hover:bg-[#F0E4D9]"
          >
            <span className="mr-1.5">ⓘ</span>
            About
          </button>

          <button
            type="button"
            onClick={refreshPage}
            className="rounded-xl border border-[#EADCCF] px-4 py-2.5 text-sm font-semibold text-[#796657] transition hover:bg-[#F8F1EB] hover:text-[#8B5E3C]"
          >
            <span className="mr-1.5">↻</span>
            Refresh
          </button>

          <div className="hidden text-right sm:block">
            <p className="text-sm font-bold text-[#49392F]">
              {userName || "User"}
            </p>

            <p className="mt-1 text-xs text-[#A3978D]">Workspace {userRole}</p>
          </div>

          <div className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[#EADCCF] bg-[#F3E9DF] font-bold text-[#8B5E3C] shadow-sm">
            {(userName || "U").charAt(0).toUpperCase()}
          </div>

          <button
            type="button"
            onClick={onLogout}
            className="cursor-pointer rounded-xl border border-[#EDE3DA] px-3 py-2 text-sm font-semibold text-[#796657] transition hover:border-[#CBA98E] hover:bg-[#F8F1EB] hover:text-[#8B5E3C] sm:hidden"
          >
            Logout
          </button>
        </div>
      </header>

      <PageGuide isOpen={guideOpen} onClose={closeGuide} guideKey={guideKey} />
    </>
  );
}

export default Header;
