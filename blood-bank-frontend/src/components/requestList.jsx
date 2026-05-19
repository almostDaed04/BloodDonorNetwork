import { useState, useEffect, useCallback } from "react";

const API_URL = "http://localhost:5000/api";

const URGENCY_OPTIONS = ["", "Normal", "Urgent", "Critical"];
const STATUS_OPTIONS  = ["", "Pending", "Partially Fulfilled", "Fulfilled", "Cancelled"];
const BLOOD_TYPES     = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/**
 * RequestList
 * Props:
 *   refreshKey – increment from parent to trigger re-fetch
 */
export default function RequestList({ refreshKey = 0 }) {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [acting, setActing]     = useState(null); // request_id being acted upon

  // Filters
  const [urgency, setUrgency]       = useState("");
  const [status, setStatus]         = useState("Pending");
  const [bloodType, setBloodType]   = useState("");

  const fetchRequests = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (urgency)   params.set("urgency",    urgency);
      if (status)    params.set("status",     status);
      if (bloodType) params.set("blood_type", bloodType);

      const res = await fetch(`${API_URL}/requests?${params}`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      setRequests(Array.isArray(data) ? data : data.requests ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [urgency, status, bloodType]);

  useEffect(() => { fetchRequests(); }, [fetchRequests, refreshKey]);

  async function handleFulfill(req) {
    if (!window.confirm(`Trigger auto-match for Request #${req.request_id}? This will reserve compatible inventory units.`)) return;
    setActing(req.request_id);
    try {
      const res = await fetch(`${API_URL}/requests/${req.request_id}/fulfill`, { method: "POST" });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || "Fulfillment failed");
      }
      await fetchRequests();
    } catch (err) {
      alert(err.message);
    } finally {
      setActing(null);
    }
  }

  async function handleCancel(req) {
    if (!window.confirm(`Cancel Request #${req.request_id} from ${req.hospital_name ?? "hospital"}?`)) return;
    setActing(req.request_id);
    try {
      const res = await fetch(`${API_URL}/requests/${req.request_id}/cancel`, { method: "POST" });
      if (!res.ok) throw new Error("Cancel failed");
      setRequests((prev) =>
        prev.map((r) => r.request_id === req.request_id ? { ...r, status: "Cancelled" } : r)
      );
    } catch (err) {
      alert(err.message);
    } finally {
      setActing(null);
    }
  }

  function urgencyBadge(u) {
    const cls =
      u === "Critical" ? "badge badge-critical" :
      u === "Urgent"   ? "badge badge-urgent"   :
                         "badge badge-normal";
    return <span className={cls}>{u}</span>;
  }

  function statusBadge(s) {
    const cls =
      s === "Fulfilled"           ? "badge badge-fulfilled" :
      s === "Partially Fulfilled" ? "badge badge-reserved"  :
      s === "Cancelled"           ? "badge badge-expired"   :
                                    "badge badge-pending";
    return <span className={cls}>{s}</span>;
  }

  function timeAgo(ts) {
    if (!ts) return "—";
    const diff = (Date.now() - new Date(ts)) / 1000;
    if (diff < 60)     return "just now";
    if (diff < 3600)   return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400)  return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  }

  return (
    <div style={styles.wrapper}>
      {/* Filters */}
      <div style={styles.filters}>
        <select style={styles.select} value={status} onChange={(e) => setStatus(e.target.value)}>
          {STATUS_OPTIONS.map((s) => (
            <option key={s} value={s}>{s === "" ? "All statuses" : s}</option>
          ))}
        </select>
        <select style={styles.select} value={urgency} onChange={(e) => setUrgency(e.target.value)}>
          {URGENCY_OPTIONS.map((u) => (
            <option key={u} value={u}>{u === "" ? "All urgencies" : u}</option>
          ))}
        </select>
        <select style={styles.select} value={bloodType} onChange={(e) => setBloodType(e.target.value)}>
          {BLOOD_TYPES.map((bt) => (
            <option key={bt} value={bt}>{bt === "" ? "All blood types" : bt}</option>
          ))}
        </select>
        <button style={styles.refreshBtn} onClick={fetchRequests}>↻ Refresh</button>
      </div>

      {/* States */}
      {loading && <div style={styles.stateMsg}>Loading requests…</div>}
      {error   && <div style={styles.errorMsg}>{error}</div>}
      {!loading && !error && requests.length === 0 && (
        <div style={styles.stateMsg}>No requests match these filters.</div>
      )}

      {/* Cards */}
      {!loading && requests.length > 0 && (
        <div style={styles.cardGrid}>
          {requests.map((req) => {
            const isCritical  = req.urgency === "Critical";
            const isPending   = req.status === "Pending" || req.status === "Partially Fulfilled";
            const isCancelled = req.status === "Cancelled";
            const isActing    = acting === req.request_id;

            return (
              <div
                key={req.request_id}
                style={{
                  ...styles.card,
                  borderColor: isCritical
                    ? "rgba(192,32,42,0.45)"
                    : "rgba(255,255,255,0.07)",
                  boxShadow: isCritical ? "0 0 0 1px rgba(192,32,42,0.2)" : "none",
                }}
              >
                {/* Card top */}
                <div style={styles.cardTop}>
                  <div style={styles.cardTopLeft}>
                    <span style={styles.reqId}>#{req.request_id}</span>
                    {urgencyBadge(req.urgency)}
                  </div>
                  {statusBadge(req.status)}
                </div>

                {/* Hospital */}
                <div style={styles.hospital}>
                  🏥 {req.hospital_name ?? `Hospital #${req.hospital_id}`}
                </div>

                {/* Blood need */}
                <div style={styles.bloodNeed}>
                  <span className="blood-chip">{req.blood_type}</span>
                  <div style={styles.needDetail}>
                    <span style={styles.needUnits}>{req.units_needed} unit{req.units_needed !== 1 ? "s" : ""}</span>
                    <span style={styles.needComponent}>{req.component}</span>
                  </div>
                </div>

                {/* Meta */}
                <div style={styles.meta}>
                  {req.patient_name && (
                    <span style={styles.metaItem}>👤 {req.patient_name}</span>
                  )}
                  {req.required_by && (
                    <span style={{ ...styles.metaItem, color: isCritical ? "#E8474F" : "var(--text-muted, #7A7672)" }}>
                      ⏰ By {new Date(req.required_by).toLocaleDateString("en-IN")}
                    </span>
                  )}
                  <span style={styles.metaItem}>🕐 {timeAgo(req.requested_at)}</span>
                </div>

                {req.notes && (
                  <div style={styles.notes}>{req.notes}</div>
                )}

                {/* Actions */}
                {isPending && !isCancelled && (
                  <div style={styles.cardActions}>
                    <button
                      style={styles.fulfillBtn}
                      onClick={() => handleFulfill(req)}
                      disabled={isActing}
                    >
                      {isActing ? "Matching…" : "⚡ Auto-match Inventory"}
                    </button>
                    <button
                      style={styles.cancelReqBtn}
                      onClick={() => handleCancel(req)}
                      disabled={isActing}
                    >
                      Cancel
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {!loading && (
        <div style={styles.footer}>
          {requests.length} request{requests.length !== 1 ? "s" : ""} shown
        </div>
      )}
    </div>
  );
}

const styles = {
  wrapper: { display: "flex", flexDirection: "column", gap: 16 },
  filters: {
    display: "flex",
    flexWrap: "wrap",
    gap: 10,
    alignItems: "center",
  },
  select: {
    background: "var(--surface-3, #1E1E1E)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 8,
    padding: "9px 12px",
    color: "var(--text, #F2EEE9)",
    fontSize: 14,
    fontFamily: "DM Sans, sans-serif",
    outline: "none",
  },
  refreshBtn: {
    background: "var(--surface-4, #272727)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 8,
    padding: "9px 16px",
    color: "var(--text-muted, #7A7672)",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
    marginLeft: "auto",
  },
  stateMsg: {
    textAlign: "center",
    padding: "48px 0",
    color: "var(--text-muted, #7A7672)",
    fontSize: 14,
  },
  errorMsg: {
    padding: "12px 16px",
    background: "rgba(192,32,42,0.12)",
    border: "1px solid rgba(192,32,42,0.3)",
    borderRadius: 8,
    color: "#E8474F",
    fontSize: 13,
  },
  cardGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
    gap: 14,
  },
  card: {
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 12,
    padding: 16,
    display: "flex",
    flexDirection: "column",
    gap: 12,
    transition: "border-color 0.15s",
  },
  cardTop: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardTopLeft: {
    display: "flex",
    alignItems: "center",
    gap: 8,
  },
  reqId: {
    fontFamily: "Syne, sans-serif",
    fontWeight: 700,
    fontSize: 13,
    color: "var(--text-dim, #4A4643)",
  },
  hospital: {
    fontSize: 14,
    fontWeight: 500,
    color: "var(--text, #F2EEE9)",
  },
  bloodNeed: {
    display: "flex",
    alignItems: "center",
    gap: 12,
    padding: "10px 12px",
    background: "var(--surface-3, #1E1E1E)",
    borderRadius: 8,
  },
  needDetail: {
    display: "flex",
    flexDirection: "column",
  },
  needUnits: {
    fontFamily: "Syne, sans-serif",
    fontWeight: 700,
    fontSize: 16,
    color: "var(--text, #F2EEE9)",
  },
  needComponent: {
    fontSize: 12,
    color: "var(--text-muted, #7A7672)",
  },
  meta: {
    display: "flex",
    flexWrap: "wrap",
    gap: 8,
  },
  metaItem: {
    fontSize: 12,
    color: "var(--text-muted, #7A7672)",
    background: "var(--surface-3, #1E1E1E)",
    padding: "3px 8px",
    borderRadius: 6,
  },
  notes: {
    fontSize: 12,
    color: "var(--text-muted, #7A7672)",
    background: "var(--surface-3, #1E1E1E)",
    padding: "8px 10px",
    borderRadius: 6,
    borderLeft: "2px solid rgba(255,255,255,0.1)",
    lineHeight: 1.5,
  },
  cardActions: {
    display: "flex",
    gap: 8,
    borderTop: "1px solid rgba(255,255,255,0.06)",
    paddingTop: 10,
  },
  fulfillBtn: {
    flex: 1,
    background: "#C0202A",
    border: "none",
    borderRadius: 7,
    padding: "9px 12px",
    color: "#fff",
    fontSize: 13,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
  },
  cancelReqBtn: {
    background: "var(--surface-4, #272727)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 7,
    padding: "9px 14px",
    color: "var(--text-muted, #7A7672)",
    fontSize: 13,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
  },
  footer: {
    fontSize: 12,
    color: "var(--text-dim, #4A4643)",
    textAlign: "right",
  },
};