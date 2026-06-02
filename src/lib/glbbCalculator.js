const CONSTANT_THRESHOLD = 0.01

const round = (value, precision = 3) => {
  const multiplier = 10 ** precision
  return Math.round(Number(value) * multiplier) / multiplier
}

const randomBetween = (minimum, maximum) =>
  minimum + Math.random() * (maximum - minimum)

const createCode = () => {
  const stamp = Date.now().toString().slice(-6)
  const suffix = Math.floor(Math.random() * 90 + 10)
  return `GLBB-${stamp}-${suffix}`
}

const applyNoise = (value, noisePercent = 0) => {
  const noise = Math.max(0, Number(noisePercent)) / 100
  return value * (1 + randomBetween(-noise, noise))
}

const travelTime = (distance, initialVelocity, acceleration) => {
  if (Math.abs(acceleration) < 0.0001) {
    return distance / initialVelocity
  }

  const discriminant = initialVelocity ** 2 + 2 * acceleration * distance
  const finalVelocity = Math.sqrt(Math.max(discriminant, 0.0001))
  return (finalVelocity - initialVelocity) / acceleration
}

export const classifyMotion = (acceleration) => {
  if (Math.abs(acceleration) <= CONSTANT_THRESHOLD) return 'Kecepatan Konstan'
  return acceleration > 0 ? 'GLBB Dipercepat' : 'GLBB Diperlambat'
}

export const calculateExperiment = ({
  id = crypto.randomUUID(),
  experimentCode = createCode(),
  createdAt = new Date().toISOString(),
  distanceAB,
  distanceBC,
  tAB,
  tBC,
  source = 'dashboard',
  note = null,
}) => {
  const safeTAB = Math.max(Number(tAB), 0.001)
  const safeTBC = Math.max(Number(tBC), 0.001)
  const safeDistanceAB = Math.max(Number(distanceAB), 0.001)
  const safeDistanceBC = Math.max(Number(distanceBC), 0.001)
  const totalTime = safeTAB + safeTBC
  const velocity1 = safeDistanceAB / safeTAB
  const velocity2 = safeDistanceBC / safeTBC
  const acceleration = (velocity2 - velocity1) / totalTime

  return {
    id,
    experiment_code: experimentCode,
    created_at: createdAt,
    sensor_a_time: 0,
    sensor_b_time: round(safeTAB),
    sensor_c_time: round(totalTime),
    t_ab: round(safeTAB),
    t_bc: round(safeTBC),
    distance_ab: round(safeDistanceAB),
    distance_bc: round(safeDistanceBC),
    velocity_1: round(velocity1),
    velocity_2: round(velocity2),
    acceleration: round(acceleration),
    status: classifyMotion(acceleration),
    source,
    note,
  }
}

export const createSimulatedExperiment = ({
  distanceAB = 0.5,
  distanceBC = 0.5,
  initialVelocity,
  acceleration = 0.45,
  noisePercent = 2,
  motion = 'accelerated',
  createdAt,
} = {}) => {
  const firstVelocity = Math.max(Number(initialVelocity) || randomBetween(0.42, 0.72), 0.12)
  const totalDistance = Number(distanceAB) + Number(distanceBC)
  const requestedAcceleration =
    motion === 'decelerated' ? -Math.abs(Number(acceleration)) : Math.abs(Number(acceleration))
  const slowestSafeAcceleration = -((firstVelocity ** 2 - 0.12 ** 2) / (2 * totalDistance))
  const safeAcceleration = Math.max(requestedAcceleration, slowestSafeAcceleration)

  const rawTAB = travelTime(Number(distanceAB), firstVelocity, safeAcceleration)
  const velocityAtB = Math.max(firstVelocity + safeAcceleration * rawTAB, 0.12)
  const rawTBC = travelTime(Number(distanceBC), velocityAtB, safeAcceleration)

  return calculateExperiment({
    distanceAB,
    distanceBC,
    tAB: applyNoise(rawTAB, noisePercent),
    tBC: applyNoise(rawTBC, noisePercent),
    source: 'simulation',
    note: `Simulasi ${motion === 'decelerated' ? 'diperlambat' : 'dipercepat'}`,
    createdAt,
  })
}

export const createInitialExperiments = () => {
  const now = Date.now()
  const presets = [
    { initialVelocity: 0.42, acceleration: 0.34, noisePercent: 1.2 },
    { initialVelocity: 0.5, acceleration: 0.4, noisePercent: 1.6 },
    { initialVelocity: 0.55, acceleration: 0.5, noisePercent: 1.2 },
    { initialVelocity: 0.62, acceleration: 0.3, noisePercent: 1.8 },
    { initialVelocity: 0.72, acceleration: 0.23, noisePercent: 1.1, motion: 'decelerated' },
  ]

  return presets
    .map((preset, index) =>
      createSimulatedExperiment({
        distanceAB: 0.5,
        distanceBC: 0.5,
        motion: 'accelerated',
        ...preset,
        createdAt: new Date(now - index * 9 * 60 * 1000).toISOString(),
      }),
    )
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
}

export const sortExperiments = (experiments) =>
  [...experiments].sort((a, b) => new Date(b.created_at) - new Date(a.created_at))

export const getLatestChartData = (experiment) => {
  if (!experiment) return { velocityData: [], positionData: [] }

  const totalTime = round(experiment.t_ab + experiment.t_bc)
  const totalDistance = round(experiment.distance_ab + experiment.distance_bc)
  const estimatedInitialVelocity = Math.max(
    0,
    round(experiment.velocity_1 - experiment.acceleration * experiment.t_ab),
  )

  return {
    velocityData: [
      { label: 'Sensor A', time: 0, velocity: estimatedInitialVelocity },
      { label: 'Sensor B', time: experiment.t_ab, velocity: experiment.velocity_1 },
      { label: 'Sensor C', time: totalTime, velocity: experiment.velocity_2 },
    ],
    positionData: [
      { label: 'Sensor A', time: 0, position: 0 },
      { label: 'Sensor B', time: experiment.t_ab, position: experiment.distance_ab },
      { label: 'Sensor C', time: totalTime, position: totalDistance },
    ],
  }
}
