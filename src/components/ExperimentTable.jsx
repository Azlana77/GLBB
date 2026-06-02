import { Download, FileSpreadsheet } from 'lucide-react'

const formatNumber = (value) => Number(value).toFixed(3)

const statusClasses = {
  'GLBB Dipercepat': 'bg-emerald-50 text-emerald-700 ring-emerald-600/15',
  'GLBB Diperlambat': 'bg-amber-50 text-amber-700 ring-amber-600/15',
  'Kecepatan Konstan': 'bg-slate-100 text-slate-600 ring-slate-500/15',
}

const ExperimentTable = ({ experiments, onExport }) => (
  <section className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-sm shadow-slate-200/35">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 px-5 py-5">
      <div>
        <div className="flex items-center gap-2 text-teal-700">
          <FileSpreadsheet size={17} />
          <p className="text-[11px] font-bold uppercase tracking-[0.16em]">Log Praktikum</p>
        </div>
        <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">Riwayat percobaan</h2>
        <p className="mt-1 text-sm text-slate-500">{experiments.length} rekaman tersedia untuk dianalisis.</p>
      </div>
      <button
        className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-600/10"
        type="button"
        onClick={onExport}
      >
        <Download size={15} />
        Export CSV
      </button>
    </div>

    <div className="overflow-x-auto">
      <table className="w-full min-w-[1040px] text-left text-xs">
        <thead className="bg-slate-50/75 text-[10px] font-bold uppercase tracking-[0.13em] text-slate-500">
          <tr>
            <th className="px-5 py-3">ID Percobaan</th>
            <th className="px-3 py-3">Tanggal / Waktu</th>
            <th className="px-3 py-3">tAB</th>
            <th className="px-3 py-3">tBC</th>
            <th className="px-3 py-3">Jarak AB</th>
            <th className="px-3 py-3">Jarak BC</th>
            <th className="px-3 py-3">v1</th>
            <th className="px-3 py-3">v2</th>
            <th className="px-3 py-3">Percepatan</th>
            <th className="px-5 py-3">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {experiments.map((experiment) => (
            <tr key={experiment.id} className="text-slate-600 transition hover:bg-teal-50/35">
              <td className="px-5 py-4 font-mono font-semibold text-slate-800">{experiment.experiment_code}</td>
              <td className="whitespace-nowrap px-3 py-4">{new Date(experiment.created_at).toLocaleString('id-ID')}</td>
              <td className="px-3 py-4 font-mono">{formatNumber(experiment.t_ab)} s</td>
              <td className="px-3 py-4 font-mono">{formatNumber(experiment.t_bc)} s</td>
              <td className="px-3 py-4 font-mono">{formatNumber(experiment.distance_ab)} m</td>
              <td className="px-3 py-4 font-mono">{formatNumber(experiment.distance_bc)} m</td>
              <td className="px-3 py-4 font-mono">{formatNumber(experiment.velocity_1)} m/s</td>
              <td className="px-3 py-4 font-mono">{formatNumber(experiment.velocity_2)} m/s</td>
              <td className="px-3 py-4 font-mono font-bold text-slate-800">{formatNumber(experiment.acceleration)} m/s²</td>
              <td className="px-5 py-4">
                <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-[10px] font-bold ring-1 ring-inset ${statusClasses[experiment.status]}`}>
                  {experiment.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!experiments.length && (
        <div className="px-5 py-12 text-center text-sm text-slate-500">
          Belum ada data. Tambahkan simulasi pertama dari panel kontrol.
        </div>
      )}
    </div>
  </section>
)

export default ExperimentTable
