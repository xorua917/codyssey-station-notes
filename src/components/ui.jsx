import { Link } from "react-router-dom";

export function Action({
  to,
  kind = "primary",
  children,
  className = "",
  ...props
}) {
  const classes = "action " + kind + " " + className;
  return to ? (
    <Link to={to} className={classes} {...props}>
      {children}
    </Link>
  ) : (
    <button type="button" className={classes} {...props}>
      {children}
    </button>
  );
}

export function PageTitle({ title, subtitle, action }) {
  return (
    <div className="page-title">
      <div>
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function SectionTitle({ title, children }) {
  return (
    <div className="section-title">
      <h2>{title}</h2>
      {children}
    </div>
  );
}

export function Field({
  label,
  name,
  error,
  as: Control = "input",
  help,
  ...props
}) {
  const described =
    [error && name + "-error", help && name + "-help"]
      .filter(Boolean)
      .join(" ") || undefined;
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <Control
        {...props}
        id={name}
        name={name}
        aria-invalid={Boolean(error)}
        aria-describedby={described}
      />
      {help && <small id={name + "-help"}>{help}</small>}
      {error && (
        <span className="form-error" id={name + "-error"}>
          {error}
        </span>
      )}
    </div>
  );
}

export function StatusPanel({ kind, title, children, action }) {
  return (
    <div
      className={"status-panel " + kind}
      role={kind === "error" ? "alert" : "status"}
    >
      {kind === "loading" && <span className="spinner" aria-hidden="true" />}
      <strong>{title}</strong>
      {children && <p>{children}</p>}
      {action}
    </div>
  );
}

export function AsyncContent({
  resource,
  empty,
  emptyTitle,
  emptyText,
  emptyAction,
  children,
}) {
  if (resource.status === "loading")
    return <StatusPanel kind="loading" title="기록을 불러오는 중입니다…" />;
  if (resource.status === "error")
    return (
      <StatusPanel
        kind="error"
        title="기록을 불러오지 못했습니다"
        action={
          <Action kind="outline" onClick={resource.retry}>
            다시 시도
          </Action>
        }
      >
        {resource.error}
      </StatusPanel>
    );
  if (empty(resource.data))
    return (
      <StatusPanel kind="empty" title={emptyTitle} action={emptyAction}>
        {emptyText}
      </StatusPanel>
    );
  return children(resource.data);
}

export function LineTag({ line }) {
  return (
    <span className="line-tag">
      <i aria-hidden="true" />
      {line}
    </span>
  );
}

export function BackLink({ to = "/notes", children = "기록 목록" }) {
  return (
    <Link className="back-link" to={to}>
      <span aria-hidden="true">←</span> {children}
    </Link>
  );
}
