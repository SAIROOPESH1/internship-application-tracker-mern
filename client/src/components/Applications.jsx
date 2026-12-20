import { Pencil, Trash2, ExternalLink, MapPin } from "lucide-react";
import {
  siStripe,
  siNotion,
  siSpotify,
  siFigma,
  siDropbox,
} from "simple-icons";
import { deadlineLabel } from "../deadline";
const brands = new Map(
  [siStripe, siNotion, siSpotify, siFigma, siDropbox].map((b) => [
    b.title.toLowerCase(),
    b,
  ]),
);
function Logo({ company }) {
  const brand = brands.get(company.toLowerCase());
  return (
    <span
      className="logo"
      aria-hidden="true"
      style={brand ? { background: "#" + brand.hex, color: "white" } : {}}
    >
      {brand ? (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={brand.path} />
        </svg>
      ) : (
        company[0].toUpperCase()
      )}
    </span>
  );
}
function date(s) {
  return s
    ? new Date(s).toLocaleDateString("en-US", {
        year: "numeric",
        month: "short",
        day: "numeric",
        timeZone: "UTC",
      })
    : "—";
}
function Deadline({ deadline, status }) {
  const label = deadlineLabel(deadline, status);
  return (
    <td data-label="Deadline">
      <div>
        <time dateTime={deadline}>{date(deadline)}</time>
        {label && (
          <span className={label === "Overdue" ? "urgency late" : "urgency"}>
            {label}
          </span>
        )}
      </div>
    </td>
  );
}
export default function Applications({ rows, edit }) {
  return (
    <table>
      <thead>
        <tr>
          {[
            "Company",
            "Role",
            "Stipend",
            "Applied",
            "Deadline",
            "Status",
            "Actions",
          ].map((h) => (
            <th key={h}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row._id}>
            <td>
              <div className="identity">
                <Logo company={row.company} />
                <div>
                  <button className="name" onClick={() => edit(row)}>
                    {row.company}
                  </button>
                  {row.location && (
                    <span className="location">
                      <MapPin />
                      {row.location}
                    </span>
                  )}
                </div>
              </div>
            </td>
            <td className="role">
              {row.role}
              {row.link && (
                <a
                  href={row.link}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={"Open " + row.company + " link"}
                >
                  <ExternalLink />
                </a>
              )}
            </td>
            <td data-label="Stipend">{row.stipend || "—"}</td>
            <td data-label="Applied">{date(row.appliedDate)}</td>
            <Deadline deadline={row.deadline} status={row.status} />
            <td>
              <span className={"pill " + row.status}>{row.status}</span>
            </td>
            <td>
              <div className="actions">
                <button
                  className="icon"
                  onClick={() => edit(row)}
                  aria-label={"Edit " + row.company}
                >
                  <Pencil />
                </button>
                <button
                  className="icon delete"
                  onClick={() => edit({ ...row, remove: true })}
                  aria-label={"Delete " + row.company}
                >
                  <Trash2 />
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
