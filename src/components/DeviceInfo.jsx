import { BellRing, CircuitBoard, Cloud, Cpu, Gauge, RotateCcw, ScanLine } from 'lucide-react'

const deviceParts = [
  { name: 'Sensor infrared A, B, C', detail: 'Gerbang pencatat waktu lintasan', icon: ScanLine },
  { name: 'ESP32', detail: 'Mikrokontroler dan pengirim data', icon: Cpu },
  { name: 'LCD 16x2 I2C', detail: 'Tampilan hasil pada perangkat', icon: Gauge },
  { name: 'Buzzer', detail: 'Indikator bunyi pembacaan sensor', icon: BellRing },
  { name: 'Tombol reset', detail: 'Memulai ulang sesi pengukuran', icon: RotateCcw },
  { name: 'Supabase', detail: 'Penyimpanan data praktikum cloud', icon: Cloud },
]

const DeviceInfo = () => (
  <section className="rounded-3xl border border-slate-200/80 bg-white p-5 shadow-sm shadow-slate-200/35">
    <div className="flex items-center gap-2 text-teal-700">
      <CircuitBoard size={17} />
      <p className="text-[11px] font-bold uppercase tracking-[0.16em]">Arsitektur Alat</p>
    </div>
    <h2 className="mt-2 text-xl font-bold tracking-tight text-slate-900">Komponen Smart Motion Track</h2>
    <p className="mt-1 max-w-2xl text-sm leading-6 text-slate-500">
      Rangkaian sederhana untuk membaca gerak mobil praktikum dan meneruskan hasilnya ke dashboard.
    </p>
    <div className="mt-5 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
      {deviceParts.map(({ name, detail, icon: Icon }) => (
        <article key={name} className="flex gap-3 rounded-2xl border border-slate-100 bg-slate-50/65 p-3.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-teal-100/75 text-teal-700">
            <Icon size={17} />
          </span>
          <div>
            <h3 className="text-sm font-bold text-slate-800">{name}</h3>
            <p className="mt-1 text-xs leading-5 text-slate-500">{detail}</p>
          </div>
        </article>
      ))}
    </div>
  </section>
)

export default DeviceInfo
