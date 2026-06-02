import { useState } from 'react'
import { Gauge, Plus, RefreshCcw, Rows3, SlidersHorizontal } from 'lucide-react'

const NumberField = ({ label, name, value, onChange, step, min, suffix }) => (
  <label className="block">
    <span className="text-xs font-semibold text-slate-600">{label}</span>
    <span className="mt-2 flex items-center rounded-xl border border-slate-200 bg-slate-50/90 px-3 transition focus-within:border-teal-500 focus-within:ring-4 focus-within:ring-teal-500/10">
      <input
        className="min-w-0 flex-1 bg-transparent py-2.5 font-mono text-sm text-slate-800 outline-none"
        type="number"
        name={name}
        value={value}
        step={step}
        min={min}
        onChange={onChange}
      />
      <span className="ml-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">{suffix}</span>
    </span>
  </label>
)

const SimulationPanel = ({ onAdd, onReset, isSaving }) => {
  const [form, setForm] = useState({
    distanceAB: 0.5,
    distanceBC: 0.5,
    initialVelocity: 0.5,
    acceleration: 0.45,
    noisePercent: 2,
    motion: 'accelerated',
  })

  const updateField = ({ target }) => {
    const { name, value } = target
    setForm((current) => ({ ...current, [name]: value }))
  }

  const submit = (amount) => {
    onAdd(
      {
        ...form,
        distanceAB: Number(form.distanceAB),
        distanceBC: Number(form.distanceBC),
        initialVelocity: Number(form.initialVelocity),
        acceleration: Number(form.acceleration),
        noisePercent: Number(form.noisePercent),
      },
      amount,
    )
  }

  return (
    <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/40">
      <div className="flex items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-teal-700">
            <SlidersHorizontal size={17} />
            <p className="text-[11px] font-bold uppercase tracking-[0.16em]">Kontrol Praktikum</p>
          </div>
          <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">Simulasi lintasan</h2>
          <p className="mt-1 text-sm leading-6 text-slate-500">Atur kondisi mobil sebelum melewati tiga gerbang sensor.</p>
        </div>
        <span className="rounded-full bg-amber-100 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-amber-700">
          Lokal
        </span>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <NumberField label="Jarak A-B" name="distanceAB" value={form.distanceAB} onChange={updateField} step="0.1" min="0.1" suffix="m" />
        <NumberField label="Jarak B-C" name="distanceBC" value={form.distanceBC} onChange={updateField} step="0.1" min="0.1" suffix="m" />
        <NumberField label="Kecepatan awal" name="initialVelocity" value={form.initialVelocity} onChange={updateField} step="0.1" min="0.1" suffix="m/s" />
        <NumberField label="Besar percepatan" name="acceleration" value={form.acceleration} onChange={updateField} step="0.05" min="0" suffix="m/s²" />
        <div className="col-span-2">
          <NumberField label="Noise sensor" name="noisePercent" value={form.noisePercent} onChange={updateField} step="0.5" min="0" suffix="%" />
        </div>
      </div>

      <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-1">
        <div className="grid grid-cols-2 gap-1">
          {[
            ['accelerated', 'Dipercepat'],
            ['decelerated', 'Diperlambat'],
          ].map(([value, label]) => (
            <button
              key={value}
              className={`rounded-xl px-3 py-2 text-xs font-bold transition ${
                form.motion === value
                  ? 'bg-white text-teal-700 shadow-sm'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
              type="button"
              onClick={() => setForm((current) => ({ ...current, motion: value }))}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-2">
        <button
          className="col-span-2 flex items-center justify-center gap-2 rounded-xl bg-teal-700 px-4 py-3 text-sm font-bold text-white transition hover:bg-teal-800 focus:outline-none focus:ring-4 focus:ring-teal-600/20 disabled:cursor-not-allowed disabled:opacity-60"
          type="button"
          disabled={isSaving}
          onClick={() => submit(1)}
        >
          <Plus size={16} />
          {isSaving ? 'Menyimpan...' : 'Tambah Data'}
        </button>
        <button
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-teal-300 hover:text-teal-700 focus:outline-none focus:ring-4 focus:ring-teal-600/10"
          type="button"
          onClick={() => submit(5)}
        >
          <Rows3 size={15} />
          Tambah 5
        </button>
        <button
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-bold text-slate-700 transition hover:border-rose-300 hover:text-rose-700 focus:outline-none focus:ring-4 focus:ring-rose-600/10"
          type="button"
          onClick={onReset}
        >
          <RefreshCcw size={14} />
          Reset
        </button>
      </div>

      <p className="mt-4 flex items-center gap-2 text-xs leading-5 text-slate-500">
        <Gauge size={14} className="shrink-0 text-teal-600" />
        Noise ditambahkan pada waktu tempuh untuk meniru toleransi pembacaan infrared.
      </p>
    </section>
  )
}

export default SimulationPanel
