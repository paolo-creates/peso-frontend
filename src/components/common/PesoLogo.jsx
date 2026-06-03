export default function PesoLogo({ size = "md", white = false }) {
  const sizes = { sm:"text-sm", md:"text-base", lg:"text-xl", xl:"text-2xl" };
  return (
    <div className={`flex items-center gap-2.5 font-display font-bold ${sizes[size]}`}>
      <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-black text-sm ${
        white ? "bg-white/20 text-white" : "bg-gov-blue text-white"
      }`}>
        <span className="font-mono font-black">P</span>
      </div>
      <div className="leading-tight">
        <div className={`font-black tracking-tight ${white ? "text-white" : "text-gov-blue dark:text-blue-300"}`}>
          PESO
        </div>
        <div className={`text-xs font-sans font-medium -mt-0.5 ${white ? "text-white/70" : "text-slate-500 dark:text-slate-400"}`}>
          San Rafael, Bulacan
        </div>
      </div>
    </div>
  );
}
