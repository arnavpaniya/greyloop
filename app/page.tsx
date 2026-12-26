"use client"
import { useState, useEffect } from "react"
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  Bell,
  FileText,
  RefreshCw,
  Download,
  FlaskConical,
  Waves,
  Droplets,
  Sprout,
  Container,
  Wifi,
  ShieldCheck,
  GitBranch,
  Power,
  ArrowRight,
  CalendarDays,
  ChevronDown,
  TriangleAlert,
  CheckCircle2,
  Radio,
  PanelLeftClose,
  PanelLeftOpen,
  Menu,
} from "lucide-react"
import {
  sample,
  refreshMs,
  seconds,
  step,
  day,
  dateKey,
  date,
  time,
  metrics,
  units,
  limits,
  breaches,
  download,
} from "./data"
import { Chart, Spark } from "./chart"

const pages = ["Overview", "Trends", "Alerts", "Reports"]
const navIcons = [LayoutDashboard, ChartNoAxesCombined, Bell, FileText]
const icons = [FlaskConical, Waves, Droplets, Sprout, Container]
const colors = ["#08ac78", "#2684fb", "#00a9bc", "#17ac64", "#357ff5"]

export default function Home() {
  const [now, setNow] = useState(0)
  const [page, setPage] = useState(0)
  const [k, setMetric] = useState(0)
  const [range, setRange] = useState(-1)
  const [collapsed, setCollapsed] = useState(false)
  const [drawer, setDrawer] = useState(false)
  const [from, setFrom] = useState("")
  const [to, setTo] = useState("")
  const [busy, setBusy] = useState(false)
  useEffect(() => {
    setNow(Date.now())
    const timer = setInterval(() => setNow(Date.now()), refreshMs)
    const close = (e: KeyboardEvent) => {
      if (e.key === "Escape") setDrawer(false)
    }
    const desktop = window.matchMedia("(min-width: 1101px)")
    const resetDrawer = () => setDrawer(false)
    desktop.addEventListener("change", resetDrawer)
    window.addEventListener("keydown", close)
    return () => {
      clearInterval(timer)
      desktop.removeEventListener("change", resetDrawer)
      window.removeEventListener("keydown", close)
    }
  }, [])
  if (!now) return <main>Loading Greyloop…</main>
  const today = dateKey(now),
    min = dateKey(now - 29 * day)
  const slot = Math.floor(now / step) * step
  const start = range ? slot - range * day : new Date(from + "T00:00").getTime()
  const end = range
    ? now
    : Math.min(now, new Date(to + "T23:59:59.999").getTime())
  const history = Array.from({ length: 1441 }, (_, i) =>
    sample(slot - (1440 - i) * step),
  )
  // Keep the high-frequency preview separate from half-hour report samples.
  const tick = Math.floor(now / refreshMs) * refreshMs
  const live = Array.from({ length: 31 }, (_, i) =>
    sample(tick - (30 - i) * refreshMs, true),
  )
  const latest = live.at(-1)!
  history[history.length - 1] = latest
  const rows =
    range === -1 ? live : history.filter((r) => r.t >= start && r.t <= end)
  const failed = breaches(latest)
  const pass = !failed.some((n) => n < 3)
  const alerts = (page === 0 ? history : rows)
    .flatMap((r) => breaches(r).map((n) => ({ r, n })))
    .reverse()
  const groups = new Map<string, typeof rows>()
  for (const r of rows) {
    const key = date(r.t)
    if (!groups.has(key)) groups.set(key, [])
    groups.get(key)!.push(r)
  }
  function navigate(p: number) {
    if (p === 0 && k >= 3) setMetric(0)
    setPage(p)
    setDrawer(false)
    setRange(p > 1 ? 7 : -1)
    window.scrollTo(0, 0)
  }
  const filter = (
    <div className="filter">
      <CalendarDays size={16} />
      <select
        aria-label="Date range"
        value={range}
        onChange={(e) => {
          setRange(+e.target.value)
          setFrom(dateKey(now - day))
          setTo(today)
        }}
      >
        {page < 2 && <option value={-1}>Live · 90 sec</option>}
        <option value={1}>Last 24 hours</option>
        <option value={7}>Last 7 days</option>
        <option value={30}>Last 30 days</option>
        <option value={0}>Custom dates</option>
      </select>
      <ChevronDown size={14} />
    </div>
  )
  const dates = range === 0 && (
    <div className="dates">
      <input
        type="date"
        aria-label="Start date"
        min={min}
        max={to}
        value={from}
        onChange={(e) => setFrom(e.target.value)}
      />{" "}
      to{" "}
      <input
        type="date"
        aria-label="End date"
        min={from || min}
        max={today}
        value={to}
        onChange={(e) => setTo(e.target.value)}
      />
    </div>
  )
  return (
    <>
      {drawer && (
        <button
          className="scrim"
          aria-label="Close menu"
          onClick={() => setDrawer(false)}
        />
      )}
      <aside
        className={`${collapsed ? "compact" : ""} ${drawer ? "open" : ""}`}
      >
        <div className="bar">
          <button
            aria-label="Greyloop"
            className="brand"
            onClick={() => navigate(0)}
          >
            <svg width="37" height="42" viewBox="0 0 40 44" aria-hidden>
              <path
                fill="#2486fb"
                d="M20 1C14 9 2 19 2 26Q2 33 7 37C3 20 28 24 29 11Z"
              />
              <path
                fill="#09ba7c"
                d="M31 14C30 25 4 23 10 38C23 50 50 33 31 14"
              />
              <path fill="white" d="M11 39Q23 34 29 26Q23 37 15 41Z" />
            </svg>
            <span>Greyloop</span>
          </button>
          <button
            className="toggle"
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? (
              <PanelLeftOpen size={19} />
            ) : (
              <PanelLeftClose size={19} />
            )}
          </button>
        </div>
        <nav>
          {pages.map((p, i) => {
            const Icon = navIcons[i]
            return (
              <button
                className={page === i ? "active" : ""}
                aria-label={p}
                title={p}
                aria-current={page === i ? "page" : undefined}
                key={p}
                onClick={() => navigate(i)}
              >
                <Icon size={18} />
                <span>{p}</span>
              </button>
            )
          })}
        </nav>
      </aside>
      <main className="wrap" inert={drawer}>
        <div className="heading">
          <div className="title">
            <button
              className="menu"
              aria-label="Open sidebar"
              onClick={() => setDrawer(true)}
            >
              <Menu size={21} />
            </button>
            <h1>
              {
                [
                  "System overview",
                  "Sensor trends",
                  "Alert history",
                  "Daily reports",
                ][page]
              }
            </h1>
            <div className="sub">
              <span>
                <Radio size={15} />
                Demo mode
              </span>{" "}
              Last updated {seconds(latest.t)}
            </div>
          </div>
          <div className="actions">
            {page > 1 ? (
              filter
            ) : (
              <button
                className="refresh"
                aria-label="Refresh readings"
                onClick={() => {
                  setBusy(true)
                  setNow(Date.now())
                  setTimeout(() => setBusy(false), 600)
                }}
              >
                <RefreshCw className={busy ? "spin" : ""} size={17} />
              </button>
            )}
            <button
              className="primary"
              disabled={!rows.length}
              onClick={() => download(rows)}
            >
              <Download size={17} />
              Export CSV
            </button>
          </div>
        </div>
        {page > 1 && dates}
        {page === 0 && (
          <div className="cards">
            {metrics.map((m, i) => {
              const Icon = icons[i],
                color = colors[i]
              return (
                <button
                  key={m}
                  className="panel metric"
                  onClick={() => {
                    setMetric(i)
                    navigate(1)
                  }}
                >
                  <div>
                    <span
                      className="icon"
                      style={{ color, background: color + "16" }}
                    >
                      <Icon size={21} />
                    </span>
                    {m}
                  </div>
                  <strong>
                    {i < 2 ? latest.after[i].toFixed(1) : latest.after[i]}{" "}
                    <small>{units[i]}</small>
                  </strong>
                  <span
                    className={"state " + (failed.includes(i) ? "warn" : "")}
                  >
                    <i />
                    {failed.includes(i) ? "Alert" : "Normal"}
                  </span>
                  <Spark rows={live} k={i} color={color} />
                </button>
              )
            })}
          </div>
        )}
        {page < 2 && (
          <div className={page ? "wide" : "columns"}>
            <section className="panel trends">
              <div className="row">
                <h2>{page ? "Sensor history" : "Water quality trends"}</h2>
                {filter}
              </div>
              {dates}
              <div className="tabs">
                {metrics.slice(0, page ? 5 : 3).map((m, i) => (
                  <button
                    key={m}
                    onClick={() => setMetric(i)}
                    className={i === k ? "chosen" : ""}
                  >
                    {i === 0 ? "pH" : m}
                  </button>
                ))}
              </div>
              {rows.length > 1 ? (
                <Chart rows={rows} k={k} />
              ) : (
                <p>Select a range with at least two readings.</p>
              )}
            </section>
            {!page && (
              <section className="panel status">
                <div className="row">
                  <h2>System status</h2>
                  <span className="badge">
                    <i />
                    Online
                  </span>
                </div>
                <div
                  className="farm"
                  role="img"
                  aria-label="Illustration of irrigated farmland"
                />
                {[
                  "ESP32 connection",
                  "Quality checks",
                  "Bypass valve",
                  "Irrigation pump",
                ].map((label, i) => {
                  const Icon = [Wifi, ShieldCheck, GitBranch, Power][i]
                  return (
                    <div key={label} className="device">
                      <Icon size={18} />
                      {label}
                      <b className={i < 2 && (i === 0 || pass) ? "good" : ""}>
                        {
                          [
                            "Connected",
                            pass ? "Passed" : "Failed",
                            pass ? "Closed" : "Open",
                            pass && latest.after[3] < 35 ? "Running" : "Idle",
                          ][i]
                        }
                      </b>
                    </div>
                  )
                })}
              </section>
            )}
          </div>
        )}
        {(page === 0 || page === 2) && (
          <section className="panel log">
            <div className="row">
              <h2>{page ? "Threshold breaches" : "Recent alerts"}</h2>
              {!page && (
                <button onClick={() => navigate(2)}>
                  View all alerts <ArrowRight size={16} />
                </button>
              )}
            </div>
            {!alerts.length && (
              <p>
                {rows.length
                  ? "No alerts for this period."
                  : "No readings for this period."}
              </p>
            )}
            {alerts.slice(0, page ? undefined : 3).map(({ r, n }) => (
              <div className="event" key={r.t + "-" + n}>
                <TriangleAlert size={18} />
                <b>
                  {metrics[n]} {r.after[n] < limits[n][0] ? "below" : "above"}{" "}
                  limit
                </b>
                <span>
                  {r.after[n]} {units[n]}
                </span>
                <small>
                  {date(r.t)} · {time(r.t)}
                </small>
                {r.t < slot ? (
                  <em>
                    <CheckCircle2 size={14} />
                    Resolved
                  </em>
                ) : (
                  <em className="warn">Active</em>
                )}
              </div>
            ))}
          </section>
        )}
        {(page === 1 || page === 3) && (
          <section className="panel log">
            <div className="row">
              <h2>{page === 1 ? "Recorded readings" : "Daily averages"}</h2>
              <span>{rows.length} records</span>
            </div>
            <div className="scroll">
              <table>
                <thead>
                  <tr>
                    <th>Date {page === 1 ? "and time" : ""}</th>
                    {metrics.map((m, i) => (
                      <th key={m}>
                        {m} {units[i]}
                      </th>
                    ))}
                    <th>Alerts</th>
                  </tr>
                </thead>
                <tbody>
                  {(page === 1
                    ? rows.map((r) => [r])
                    : Array.from(groups.values())
                  )
                    .reverse()
                    .map((group) => (
                      <tr key={group[0].t}>
                        <td>
                          {date(group[0].t)} {page === 1 && seconds(group[0].t)}
                        </td>
                        {metrics.map((m, i) => (
                          <td key={m}>
                            {
                              +(
                                group.reduce((sum, r) => sum + r.after[i], 0) /
                                group.length
                              ).toFixed(1)
                            }
                          </td>
                        ))}
                        <td>
                          {group.reduce(
                            (sum, r) => sum + breaches(r).length,
                            0,
                          )}
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
        <footer>
          Simulated ESP32 data · Demo thresholds only. Passing these checks does
          not establish water safety.
        </footer>
      </main>
    </>
  )
}
