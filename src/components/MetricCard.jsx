const MetricCard = ({ label, value, unit, helper, tone = 'default' }) => {
  const toneStyles = {
    default: 'border-slate-200/80 bg-white',
    teal: 'border-teal-200/80 bg-teal-50/55',
    amber: 'border-amber-200/80 bg-amber-50/60',
  }

  return (
    <article className={`rounded-2xl border p-4 shadow-sm shadow-slate-200/35 ${toneStyles[tone]}`}>
      <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-slate-500">{label}</p>
      <div className="mt-3 flex items-baseline gap-1.5">
        <span className="font-mono text-2xl font-semibold tracking-tight text-slate-900">{value}</span>
        {unit && <span className="text-xs font-semibold text-slate-500">{unit}</span>}
      </div>
      {helper && <p className="mt-2 text-xs leading-5 text-slate-500">{helper}</p>}
    </article>
  )
}

export default MetricCard
