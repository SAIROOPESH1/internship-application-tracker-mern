import { useEffect, useState } from "react";
import {
  Layers,
  Sun,
  Moon,
  CalendarDays,
  Plus,
  BriefcaseBusiness,
  Clock3,
  ClipboardList,
  MessagesSquare,
  Search,
  ListFilter,
  ArrowDownWideNarrow,
  ArrowUpWideNarrow,
  ChevronDown,
  FolderOpen,
} from "lucide-react";
import { statuses } from "../../../shared/application";
import { request } from "../services/api";
import Applications from "../components/Applications";
import Editor from "../components/Editor";

const cards = [
  ["total", "Total applications", BriefcaseBusiness],
  ["upcoming", "Due in 7 days", Clock3],
  ["assessments", "Assessments pending", ClipboardList],
  ["interviews", "Interviews", MessagesSquare],
];
export default function Dashboard() {
  const [dark, setDark] = useState(localStorage.theme === "dark");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [sort, setSort] = useState("asc");
  const [item, edit] = useState(null);
  const [revision, refresh] = useState(0);
  const [rows, setRows] = useState([]);
  const [stats, setStats] = useState({});
  const [statsError, setStatsError] = useState("");
  const [statsAttempt, retryStats] = useState(0);
  const [listAttempt, retryList] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  useEffect(() => {
    let active = true;
    const timer = setTimeout(async () => {
      setLoading(true);
      setError("");
      const query = new URLSearchParams({ search, sort });
      if (status) query.set("status", status);
      try {
        const data = await request("?" + query);
        if (active) setRows(data);
      } catch (e) {
        if (active) setError(e.message);
      } finally {
        if (active) setLoading(false);
      }
    }, 150);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [search, status, sort, revision, listAttempt]);
  useEffect(() => {
    let active = true;
    setStatsError("");
    setStats({});
    request("/stats")
      .then((counts) => {
        if (active) setStats(counts);
      })
      .catch((error) => {
        if (active) setStatsError(error.message);
      });
    return () => {
      active = false;
    };
  }, [revision, statsAttempt]);
  useEffect(() => {
    const id = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(id);
  }, [notice]);
  function clear() {
    setSearch("");
    setStatus("");
  }
  async function save(data) {
    await request(
      item._id ? "/" + item._id : "",
      item.remove ? "DELETE" : item._id ? "PUT" : "POST",
      data,
    );
    setNotice(
      "Application " +
        (item.remove ? "deleted" : item._id ? "updated" : "added"),
    );
    if (!item._id) clear();
    edit(null);
    refresh((v) => v + 1);
  }
  const filtered = !!(search || status);
  const Sort = sort === "asc" ? ArrowDownWideNarrow : ArrowUpWideNarrow;
  return (
    <div className={dark ? "app dark" : "app"}>
      <header>
        <div className="wrap line">
          <div className="brand">
            <span>
              <Layers />
            </span>
            Internship Tracker
          </div>
          <div className="tools">
            <span className="today">
              <CalendarDays />
              {new Date().toLocaleDateString("en-US", {
                weekday: "short",
                month: "short",
                day: "numeric",
                year: "numeric",
              })}
            </span>
            <button
              aria-label="Toggle dark mode"
              aria-pressed={dark}
              onClick={() => {
                localStorage.theme = dark ? "light" : "dark";
                setDark(!dark);
              }}
            >
              {dark ? <Sun /> : <Moon />}
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div className="line intro">
          <div>
            <h1>Dashboard</h1>
            <p>Track your internship applications and upcoming deadlines.</p>
          </div>
          <button className="primary" onClick={() => edit({})}>
            <Plus />
            Add application
          </button>
        </div>
        <section aria-label="Application summary" className="cards">
          {cards.map(([key, title, Icon]) => (
            <div key={key} className={"card " + key}>
              <span>
                <Icon />
              </span>
              <div>
                {title}
                <strong>{stats[key] ?? "—"}</strong>
              </div>
            </div>
          ))}
        </section>
        {statsError && (
          <div className="stats-error" role="alert">
            Summary unavailable. {statsError}
            <button onClick={() => retryStats((v) => v + 1)}>
              Retry summary
            </button>
          </div>
        )}
        <section className="panel">
          <div className="toolbar line">
            <h2>
              Applications <span>{rows.length}</span>
            </h2>
            <div className="tools">
              <label className="search">
                <Search />
                <input
                  type="search"
                  aria-label="Search company or role"
                  placeholder="Search company or role"
                  maxLength={100}
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                />
              </label>
              <label className="control">
                <ListFilter />
                <select
                  aria-label="Filter by status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="">All statuses</option>
                  {statuses.map((s) => (
                    <option key={s}>{s}</option>
                  ))}
                </select>
                <ChevronDown />
              </label>
              <label className="control">
                <Sort />
                <select
                  aria-label="Sort by deadline"
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                >
                  <option value="asc">Deadline ↑</option>
                  <option value="desc">Deadline ↓</option>
                </select>
                <ChevronDown />
              </label>
            </div>
          </div>
          {error ? (
            <div className="empty" role="alert">
              {error}
              <button onClick={() => retryList((v) => v + 1)}>Retry</button>
            </div>
          ) : loading ? (
            <div className="empty" role="status">
              Loading applications…
            </div>
          ) : rows.length ? (
            <Applications rows={rows} edit={edit} />
          ) : (
            <div className="empty">
              <FolderOpen />
              {filtered ? "No matching applications" : "No applications yet"}
              <button onClick={filtered ? clear : () => edit({})}>
                {filtered ? "Clear filters" : "Add your first application"}
              </button>
            </div>
          )}
        </section>
      </main>
      {item && <Editor item={item} close={() => edit(null)} onSave={save} />}
      {notice && (
        <div role="status" className="toast">
          {notice}
        </div>
      )}
    </div>
  );
}
