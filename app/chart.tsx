import { useState } from "react"
import { day, date, Reading, seconds, time, units } from "./data"

function path(data: number[], low: number, high: number) {
  const dx = 800 / (data.length - 1)
  const y = (v: number) => (200 * (high - v)) / (high - low)
  return data.reduce(
    (s, v, i) =>
      i
        ? s +
          ` C${(i - 0.55) * dx} ${y(data[i - 1])} ${(i - 0.45) * dx} ${y(v)} ${i * dx} ${y(v)}`
        : "M0 " + y(v),
    "",
  )
}
function Line({
  data,
  low,
  high,
  id,
  color,
}: {
  data: number[]
  low: number
  high: number
  id: string
  color: string
}) {
  const d = path(data, low, high)
  return (
    <>
      <defs>
        <linearGradient id={id} x2="0" y2="1">
          <stop stopColor={color} stopOpacity=".17" />
          <stop offset="1" stopColor={color} stopOpacity=".01" />
        </linearGradient>
      </defs>
      <path d={d + " L800 200 H0Z"} fill={"url(#" + id + ")"} />
      <path
        d={d}
        stroke={color}
        fill="none"
        vectorEffect="non-scaling-stroke"
        strokeWidth={id.startsWith("spark") ? 1.8 : 2.6}
      />
    </>
  )
}
export function Spark({
  rows,
  k,
  color,
}: {
  rows: Reading[]
  k: number
  color: string
}) {
  const data = rows.slice(-18).map((r) => r.after[k])
  return (
    <svg
      className="spark"
      viewBox="0 0 800 200"
      preserveAspectRatio="none"
      aria-hidden
    >
      <Line
        {...{ data, color }}
        id={"spark" + k}
        low={Math.min(...data) - (Math.max(...data) - Math.min(...data)) * 0.26}
        high={Math.max(...data) + 0.01}
      />
    </svg>
  )
}
export function Chart({ rows, k }: { rows: Reading[]; k: number }) {
  const [index, setIndex] = useState<number>()
  const [low, high] = [
    [6, 9],
    [0, 20],
    [0, 800],
    [0, 100],
    [0, 100],
  ][k]
  const count = Math.min(rows.length, 65)
  const data = Array.from(
    { length: count },
    (_, i) => rows[Math.round((i * (rows.length - 1)) / (count - 1))],
  )
  const current = index === undefined ? undefined : data[index]
  return (
    <>
      <div className="legend">
        {k < 3 && (
          <span>
            <i />
            Before filtration
          </span>
        )}
        <span>
          <i />
          {k < 3 ? "After filtration" : units[k] + " reading"}
        </span>
      </div>
      <div
        className="plot"
        onPointerLeave={() => setIndex(undefined)}
        onPointerMove={(e) => {
          const b = e.currentTarget.getBoundingClientRect()
          setIndex(Math.round(((e.clientX - b.left) / b.width) * (count - 1)))
        }}
      >
        {Array.from({ length: 5 }, (_, i) => (
          <div key={i} className="gridline" style={{ top: i * 25 + "%" }}>
            <span>{high - ((high - low) * i) / 4}</span>
          </div>
        ))}
        <svg
          viewBox="0 0 800 200"
          preserveAspectRatio="none"
          role="img"
          aria-label="Sampled sensor history"
        >
          {k < 3 && (
            <Line
              data={data.map((r) => r.before[k])}
              low={low}
              high={high}
              color="#3185f8"
              id="before"
            />
          )}
          <Line
            data={data.map((r) => r.after[k])}
            low={low}
            high={high}
            color="#09b47a"
            id="after"
          />
        </svg>
        {Array.from({ length: 7 }, (_, i) => {
          const t = data[Math.round((i * (count - 1)) / 6)].t
          return (
            <small key={i} style={{ left: (i * 100) / 6 + "%" }}>
              {rows.at(-1)!.t - rows[0].t <= day
                ? rows.at(-1)!.t - rows[0].t <= 90000
                  ? seconds(t).slice(3)
                  : time(t)
                : date(t).slice(0, -5)}
            </small>
          )
        })}
        {current && index !== undefined && (
          <div
            className="cursor"
            style={{ left: (index * 100) / (count - 1) + "%" }}
          >
            <div style={index > count / 2 ? { right: 5 } : { left: 5 }}>
              {date(current.t)} · {seconds(current.t)}
              <br />
              {k < 3 && (
                <>
                  Before {current.before[k]} {units[k]}
                  <br />
                </>
              )}
              {k < 3 ? "After " : ""}
              {current.after[k]} {units[k]}
            </div>
          </div>
        )}
      </div>
    </>
  )
}
