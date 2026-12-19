import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { applicationSchema, statuses } from "../../../shared/application";

const fields = [
  ["company", "Company", "text", true],
  ["role", "Role", "text", true],
  ["location", "Location"],
  ["stipend", "Stipend"],
  ["appliedDate", "Applied date", "date"],
  ["deadline", "Deadline", "date", true],
  ["status", "Status", "select", true],
  ["link", "Application link", "url"],
  ["notes", "Notes", "textarea"],
];
export default function Editor({ item, close, onSave }) {
  const modal = useRef();
  const [errors, setErrors] = useState({});
  const [busy, setBusy] = useState(false);
  const removing = item.remove;
  const title = removing
    ? "Delete application?"
    : item._id
      ? "Edit application"
      : "Add application";
  useEffect(() => {
    modal.current.showModal();
  }, []);
  async function submit(e) {
    e.preventDefault();
    const parsed = applicationSchema.safeParse(
      Object.fromEntries(new FormData(e.currentTarget)),
    );
    if (!removing && !parsed.success) {
      const issues = {};
      for (const issue of parsed.error.issues)
        issues[issue.path[0]] ??= issue.message;
      setErrors(issues);
      e.currentTarget.elements[Object.keys(issues)[0]]?.focus();
      return;
    }
    setBusy(true);
    try {
      await onSave(parsed.data);
    } catch (error) {
      setErrors({ form: error.message });
      setBusy(false);
    }
  }
  return (
    <dialog
      aria-labelledby="title"
      ref={modal}
      onCancel={(e) => {
        e.preventDefault();
        if (!busy) close();
      }}
    >
      <form onSubmit={submit} noValidate>
        <div className="line">
          <h2 id="title">{title}</h2>
          <button
            type="button"
            className="icon"
            disabled={busy}
            aria-label="Close"
            onClick={close}
          >
            <X />
          </button>
        </div>
        {removing ? (
          <p>
            Remove <strong>{item.role}</strong> at{" "}
            <strong>{item.company}</strong>? This cannot be undone.
          </p>
        ) : (
          <div className="fields">
            {fields.map(([name, label, type, required]) => {
              const props = {
                name,
                defaultValue: item[name] || "",
                required,
                "aria-invalid": !!errors[name],
              };
              return (
                <label key={name}>
                  {label}
                  {required ? " *" : ""}
                  {type === "select" ? (
                    <select {...props} defaultValue={item.status || "Saved"}>
                      {statuses.map((s) => (
                        <option key={s}>{s}</option>
                      ))}
                    </select>
                  ) : type === "textarea" ? (
                    <textarea {...props} rows="3" />
                  ) : (
                    <input {...props} type={type || "text"} />
                  )}
                  {errors[name] && <small role="alert">{errors[name]}</small>}
                </label>
              );
            })}
          </div>
        )}
        {errors.form && <p role="alert">{errors.form}</p>}
        <footer>
          <button type="button" disabled={busy} onClick={close}>
            Cancel
          </button>
          <button className={removing ? "danger" : "primary"} disabled={busy}>
            {busy
              ? "Working…"
              : removing
                ? "Delete"
                : item._id
                  ? "Save changes"
                  : "Add application"}
          </button>
        </footer>
      </form>
    </dialog>
  );
}
