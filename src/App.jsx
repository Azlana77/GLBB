import { useEffect, useMemo, useState } from 'react'
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  CircleDot,
  Cloud,
  Database,
  RadioTower,
  Ruler,
  Timer,
  Wifi,
} from 'lucide-react'
import ChartsPanel from './components/ChartsPanel'
import DeviceInfo from './components/DeviceInfo'
import ExperimentTable from './components/ExperimentTable'
import MetricCard from './components/MetricCard'
import SimulationPanel from './components/SimulationPanel'
import {
  createInitialExperiments,
  createSimulatedExperiment,
  sortExperiments,
} from './lib/glbbCalculator'
import { isSupabaseConfigured } from './lib/supabaseClient'
import {
  addExperiment,
  getExperiments,
  subscribeToExperiments,
} from './services/experimentService'

const mergeExperiment = (experiments, incoming) =>
  sortExperiments([incoming, ...experiments.filter(({ id }) => id !== incoming.id)])

const formatNumber = (value, digits = 3) => Number(value || 0).toFixed(digits)

const StatusPill = ({ icon: Icon, label, active, warning }) => (
  <span
    className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-[11px] font-bold ring-1 ring-inset ${
      warning
        ? 'bg-amber-50 text-amber-700 ring-amber-600/15'
        : active
          ? 'bg-emerald-50 text-emerald-700 ring-emerald-600/15'
          : 'bg-slate-100 text-slate-500 ring-slate-500/10'
    }`}
  >
    <Icon size={13} />
    {label}
  </span>
)

const TrackSummary = ({ experiment }) => {
  if (!experiment) return null

  const trackPoints = [
    ['A', 'START', '0.000 s'],
    ['B', 'MID', `${formatNumber(experiment.sensor_b_time)} s`],
    ['C', 'FINISH', `${formatNumber(experiment.sensor_c_time)} s`],
  ]

  return (
    <section className="relative overflow-hidden rounded-3xl bg-slate-900 p-6 text-white shadow-sm shadow-slate-300">
      <div className="absolute right-0 top-0 h-56 w-56 rounded-full bg-teal-500/10 blur-3xl" />
      <div className="relative flex flex-wrap items-start justify-between gap-5">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-teal-300">Lintasan terbaru</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight">{experiment.experiment_code}</h2>
          <p className="mt-2 text-sm text-slate-400">
            {new Date(experiment.created_at).toLocaleString('id-ID')} · sumber {experiment.source}
          </p>
        </div>
        <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-bold text-teal-100 ring-1 ring-inset ring-white/10">
          {experiment.status}
        </span>
      </div>

      <div className="relative mt-9">
        <div className="absolute left-7 right-7 top-5 h-px bg-slate-600" />
        <div className="absolute left-7 right-7 top-[18px] h-1 rounded-full bg-teal-400/65" />
        <div className="relative grid grid-cols-3">
          {trackPoints.map(([gate, label, time]) => (
            <div key={gate} className="flex flex-col items-center text-center">
              <span className="z-10 flex h-10 w-10 items-center justify-center rounded-full border-4 border-slate-900 bg-teal-400 font-mono text-sm font-bold text-slate-950">
                {gate}
              </span>
              <span className="mt-3 text-[10px] font-bold tracking-[0.18em] text-slate-500">{label}</span>
              <span className="mt-1 font-mono text-sm font-semibold text-white">{time}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative mt-7 grid grid-cols-2 gap-2 border-t border-white/10 pt-4 text-xs sm:grid-cols-4">
        <p><span className="text-slate-500">A-B</span><br /><span className="mt-1 inline-block font-mono text-slate-200">{formatNumber(experiment.distance_ab)} m</span></p>
        <p><span className="text-slate-500">B-C</span><br /><span className="mt-1 inline-block font-mono text-slate-200">{formatNumber(experiment.distance_bc)} m</span></p>
        <p><span className="text-slate-500">v1</span><br /><span className="mt-1 inline-block font-mono text-slate-200">{formatNumber(experiment.velocity_1)} m/s</span></p>
        <p><span className="text-slate-500">v2</span><br /><span className="mt-1 inline-block font-mono text-slate-200">{formatNumber(experiment.velocity_2)} m/s</span></p>
      </div>
    </section>
  )
}

const createCsv = (experiments) => {
  const headers = [
    'experiment_code',
    'created_at',
    't_ab',
    't_bc',
    'distance_ab',
    'distance_bc',
    'velocity_1',
    'velocity_2',
    'acceleration',
    'status',
    'source',
  ]
  const rows = experiments.map((experiment) =>
    headers.map((header) => `"${String(experiment[header] ?? '').replaceAll('"', '""')}"`).join(','),
  )
  return [headers.join(','), ...rows].join('\n')
}

function App() {
  const [experiments, setExperiments] = useState(() => createInitialExperiments())
  const [connectionState, setConnectionState] = useState(
    isSupabaseConfigured ? 'connecting' : 'simulation',
  )
  const [isRealtime, setIsRealtime] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [notice, setNotice] = useState(
    isSupabaseConfigured
      ? ''
      : 'Supabase belum dikonfigurasi. Dashboard menggunakan mode simulasi lokal.',
  )

  useEffect(() => {
    if (!isSupabaseConfigured) return undefined

    let active = true
    getExperiments()
      .then((cloudExperiments) => {
        if (!active) return
        if (cloudExperiments.length) setExperiments(sortExperiments(cloudExperiments))
        setConnectionState('connected')
      })
      .catch(() => {
        if (!active) return
        setConnectionState('error')
        setNotice('Supabase tidak dapat dihubungi. Data baru tetap disimpan pada sesi lokal.')
      })

    const unsubscribe = subscribeToExperiments((experiment) => {
      setExperiments((current) => mergeExperiment(current, experiment))
      setIsRealtime(true)
    })
    setIsRealtime(true)

    return () => {
      active = false
      unsubscribe()
    }
  }, [])

  const latestExperiment = experiments[0]
  const summary = useMemo(() => {
    const distance = latestExperiment
      ? latestExperiment.distance_ab + latestExperiment.distance_bc
      : 0
    const deltaVelocity = latestExperiment
      ? latestExperiment.velocity_2 - latestExperiment.velocity_1
      : 0
    return { distance, deltaVelocity }
  }, [latestExperiment])

  const handleAdd = async (form, amount) => {
    setIsSaving(true)
    const simulations = Array.from({ length: amount }, (_, index) =>
      createSimulatedExperiment({
        ...form,
        createdAt: new Date(Date.now() + index).toISOString(),
      }),
    )

    if (!isSupabaseConfigured || connectionState === 'error') {
      setExperiments((current) => sortExperiments([...simulations, ...current]))
      setIsSaving(false)
      return
    }

    for (const simulation of simulations) {
      try {
        const saved = await addExperiment(simulation)
        setExperiments((current) => mergeExperiment(current, saved))
      } catch {
        setExperiments((current) => mergeExperiment(current, simulation))
        setConnectionState('error')
        setNotice('Penyimpanan Supabase gagal. Data terakhir dipertahankan pada sesi lokal.')
      }
    }
    setIsSaving(false)
  }

  const handleReset = () => {
    setExperiments(createInitialExperiments())
    setNotice(
      isSupabaseConfigured
        ? 'Tampilan lokal direset ke data contoh. Data cloud tidak dihapus.'
        : 'Data simulasi direset ke contoh awal.',
    )
  }

  const handleExport = () => {
    const csv = createCsv(experiments)
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = url
    link.download = `smart-motion-track-${new Date().toISOString().slice(0, 10)}.csv`
    link.click()
    URL.revokeObjectURL(url)
  }

  return (
    <main className="min-h-screen bg-[#f6f7f4] text-slate-800">
      <header className="border-b border-slate-200/80 bg-[#f6f7f4]/95 backdrop-blur">
        <div className="mx-auto flex max-w-[1500px] flex-wrap items-center justify-between gap-4 px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-teal-700 text-white shadow-sm shadow-teal-900/20">
              <RadioTower size={22} />
            </span>
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-teal-700">IoT Physics Lab</p>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">Smart Motion Track</h1>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <StatusPill icon={Cloud} label={isSupabaseConfigured ? 'Supabase terkoneksi' : 'Supabase belum aktif'} active={connectionState === 'connected'} warning={!isSupabaseConfigured || connectionState === 'error'} />
            <StatusPill icon={CircleDot} label="Mode simulasi aktif" active />
            <StatusPill icon={Wifi} label={isRealtime ? 'Realtime aktif' : 'Realtime nonaktif'} active={isRealtime} />
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        {notice && (
          <div className="mb-5 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50 px-4 py-3 text-sm leading-6 text-amber-800">
            <AlertTriangle className="mt-0.5 shrink-0" size={17} />
            <p className="flex-1">{notice}</p>
            <button className="text-xs font-bold uppercase tracking-wider text-amber-700 hover:text-amber-900" type="button" onClick={() => setNotice('')}>
              Tutup
            </button>
          </div>
        )}

        <section className="mb-6 flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-teal-700">Dashboard GLBB</p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-950">Monitor gerak pada lintasan.</h2>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Pantau perpindahan, waktu tempuh, dan percepatan mobil praktikum dari tiga titik sensor.
            </p>
          </div>
          <p className="flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-500 shadow-sm">
            <CheckCircle2 size={15} className="text-teal-600" />
            Siap untuk sesi praktikum
          </p>
        </section>

        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-5">
            <TrackSummary experiment={latestExperiment} />

            <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <MetricCard label="Total percobaan" value={experiments.length} helper="Rekaman pada sesi ini" />
              <MetricCard label="Total jarak" value={formatNumber(summary.distance)} unit="m" helper="Lintasan A hingga C" tone="teal" />
              <MetricCard label="Delta kecepatan" value={formatNumber(summary.deltaVelocity)} unit="m/s" helper="Selisih v2 terhadap v1" tone="amber" />
              <MetricCard label="Percepatan" value={formatNumber(latestExperiment?.acceleration)} unit="m/s²" helper={latestExperiment?.status ?? 'Belum ada data'} />
            </section>

            <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
              <MetricCard label="Waktu A-B" value={formatNumber(latestExperiment?.t_ab)} unit="s" />
              <MetricCard label="Waktu B-C" value={formatNumber(latestExperiment?.t_bc)} unit="s" />
              <MetricCard label="Jarak A-B" value={formatNumber(latestExperiment?.distance_ab)} unit="m" />
              <MetricCard label="Jarak B-C" value={formatNumber(latestExperiment?.distance_bc)} unit="m" />
            </section>
          </div>

          <SimulationPanel onAdd={handleAdd} onReset={handleReset} isSaving={isSaving} />
        </div>

        <div className="mt-5">
          <ChartsPanel latestExperiment={latestExperiment} />
        </div>

        <div className="mt-5">
          <ExperimentTable experiments={experiments} onExport={handleExport} />
        </div>

        <div className="mt-5">
          <DeviceInfo />
        </div>

        <footer className="flex flex-wrap items-center justify-between gap-2 py-6 text-xs text-slate-400">
          <p>Smart Motion Track · Praktikum GLBB berbasis IoT</p>
          <p className="flex items-center gap-1.5"><Database size={13} /> ESP32 · Infrared · Supabase</p>
        </footer>
      </div>
    </main>
  )
}

export default App
