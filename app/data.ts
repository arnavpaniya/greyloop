export const metrics = [
  "pH level",
  "Turbidity",
  "TDS",
  "Soil moisture",
  "Tank level",
]
export const units = ["", "NTU", "ppm", "%", "%"]
export const limits = [
  [6.5, 8.5],
  [0, 5],
  [0, 500],
  [35, 100],
  [20, 100],
]
export const refreshMs = 3000
export const seconds = (t: number) =>
  time(t) + ":" + String(new Date(t).getSeconds()).padStart(2, "0")

export const step = 1800000
export const day = 48 * step
export const dateKey = (t: number) =>
  new Date(t - new Date(t).getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10)
export const date = (t: number) =>
  new Date(t).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  })
export const time = (t: number) =>
  new Date(t).toLocaleTimeString("en-GB", {
    hour: "2-digit",
    minute: "2-digit",
  })
export function sample(t: number, live = false) {
  const i = Math.floor(t / (live ? refreshMs : step))
  const wave = (k: number) =>
    Math.sin(i * 0.42 + k) +
    0.55 * Math.cos(i * 0.93 + k * 2) +
    0.36 * Math.sin(i * 2.6 + k)
  const round = (n: number) => Math.round(n * 10) / 10
  const after = [
    round(7.2 + 0.24 * wave(0)),
    !live && i % 48 === 6 ? 5.6 : round(2.4 + 0.6 * wave(2)),
    !live && i % 96 === 32 ? 514 : Math.round(284 + 26 * wave(3)),
    Math.round(62 + 6 * wave(4)),
    !live && i % 48 === 19 ? 18 : Math.round(78 + 6 * wave(5)),
  ]
  const before = [
    round(8.1 + 0.24 * wave(1)),
    round(12 + 2 * wave(3)),
    Math.round(561 + 46 * wave(5)),
  ]
  return { t, after, before }
}
export type Reading = ReturnType<typeof sample>
export function breaches(r: Reading) {
  return r.after.flatMap((value, k) =>
    value < limits[k][0] || value > limits[k][1] ? [k] : [],
  )
}
export function download(rows: Reading[]) {
  const csv = [
    [
      "Timestamp (UTC)",
      ...metrics.slice(0, 3).map((m, k) => "Inlet " + m + " " + units[k]),
      ...metrics.map((m, k) => (k < 3 ? "Outlet " : "") + m + " " + units[k]),
      "Demo alerts",
    ],
    ...rows.map((r) => [
      new Date(r.t).toISOString(),
      ...r.before,
      ...r.after,
      breaches(r)
        .map((k) => metrics[k])
        .join(" / "),
    ]),
  ]
    .map((row) => row.join(","))
    .join("\r\n")
  const link = document.createElement("a")
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }))
  link.download =
    "greyloop-demo-" +
    dateKey(rows[0].t) +
    "-to-" +
    dateKey(rows.at(-1)!.t) +
    ".csv"
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 1000)
}
