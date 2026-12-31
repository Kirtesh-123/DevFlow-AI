function OverviewCard({ title, icon, description }) {
  return (
    <div className="group rounded-[1.75rem] border border-[#EFE7DF] bg-[#FFFEFC] p-6 shadow-[0_5px_22px_rgba(70,50,35,0.035)] transition-all duration-300 hover:-translate-y-1 hover:border-[#E3D3C5] hover:shadow-[0_14px_30px_rgba(70,50,35,0.08)]">
      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-[#897B70]">{title}</p>

        <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-[#EDE2D7] bg-[#F6EFE8] text-xl text-[#966B4C] transition group-hover:scale-105 group-hover:bg-[#EFE2D5]">
          {icon}
        </div>
      </div>

      <h3 className="mt-6 text-3xl font-extrabold tracking-tight text-[#392B23]">
        —
      </h3>

      <p className="mt-2 text-xs font-medium text-[#B0A49A]">{description}</p>
    </div>
  );
}

export default OverviewCard;
