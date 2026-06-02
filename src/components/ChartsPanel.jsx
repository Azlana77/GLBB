import { Activity, Route } from 'lucide-react'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getLatestChartData } from '../lib/glbbCalculator'

const ChartCard = ({ title, eyebrow, icon: Icon, data, dataKey, unit, color }) => (
  <article className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/35">
    <div className="flex items-center justify-between gap-3">
      <div>
        <div className="flex items-center gap-2 text-teal-700">
          <Icon size={16} />
          <p className="text-[11px] font-bold uppercase tracking-[0.15em]">{eyebrow}</p>
        </div>
        <h3 className="mt-2 text-lg font-bold tracking-tight text-slate-900">{title}</h3>
      </div>
      <span className="rounded-full bg-slate-100 px-2.5 py-1 font-mono text-[10px] font-bold text-slate-500">
        {unit}
      </span>
    </div>
    <div className="mt-5 h-60">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={data} margin={{ top: 8, right: 8, left: -18, bottom: 0 }}>
          <CartesianGrid stroke="#e2e8f0" strokeDasharray="3 6" vertical={false} />
          <XAxis dataKey="time" tickFormatter={(value) => `${value}s`} tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
          <Tooltip
            formatter={(value) => [`${Number(value).toFixed(3)} ${unit}`, title]}
            labelFormatter={(value) => `Waktu ${value} detik`}
            contentStyle={{ borderRadius: '12px', borderColor: '#e2e8f0', fontSize: '12px' }}
          />
          <Line type="monotone" dataKey={dataKey} stroke={color} strokeWidth={3} dot={{ r: 4, fill: color, strokeWidth: 2, stroke: '#fff' }} activeDot={{ r: 6 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  </article>
)

const ChartsPanel = ({ latestExperiment }) => {
  const { velocityData, positionData } = getLatestChartData(latestExperiment)

  return (
    <section className="grid gap-4 lg:grid-cols-2">
      <ChartCard
        title="Kecepatan terhadap waktu"
        eyebrow="Grafik v-t"
        icon={Activity}
        data={velocityData}
        dataKey="velocity"
        unit="m/s"
        color="#0f766e"
      />
      <ChartCard
        title="Posisi terhadap waktu"
        eyebrow="Grafik s-t"
        icon={Route}
        data={positionData}
        dataKey="position"
        unit="m"
        color="#d97706"
      />
    </section>
  )
}

export default ChartsPanel
