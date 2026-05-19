import { useState, useEffect, useCallback } from "react";
import DonationForm from "../components/donationForm";

const API_URL = "http://localhost:5000/api";

const STATUS_OPTIONS = ["", "Accepted", "Rejected"];

export default function DonationsPage() {
  const [donations, setDonations] = useState([]);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [showForm, setShowForm]   = useState(false);
  const [refreshKey, setRefresh]  = useState(0);
  const [toast, setToast]         = useState(null);

  // Filters
  const [statusFilter, setStatusFilter]     = useState("");
  const [donorFilter, setDonorFilter]       = useState("");
  const [componentFilter, setComponentFilter] = useState("");

  const fetchDonations = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (statusFilter)    params.set("status",    statusFilter);
      if (donorFilter)     params.set("donor_id",  donorFilter);
      if (componentFilter) params.set("component", componentFilter);

      const res = await fetch(`${API_URL}/donations?${params}`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      setDonations(Array.isArray(data) ? data : data.donations ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [statusFilter, donorFilter, componentFilter]);

  useEffect(() => { fetchDonations(); }, [fetchDonations, refreshKey]);

  function showToast(msg) {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  }

  function handleSuccess() {
    setShowForm(false);
    setRefresh((k) => k + 1);
    showToast("Donation recorded successfully.");
  }

  function statusBadge(s) {
    return s === "Accepted"
      ? <span className="badge badge-accepted">Accepted</span>
      : <span className="badge badge-rejected">Rejected</span>;
  }

  const COMPONENTS = ["", "Whole Blood", "RBC", "Plasma", "Platelets"];

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.pageTitle}>Donations</h1>
          <p style={S.pageSub}>All blood donation events — accepted and rejected</p>
        </div>
        <button style={S.addBtn} onClick={() => setShowForm(true)}>
          + Record Donation
        </button>
      </div>

      {toast && (
        <div style={S.toast}>✓ {toast}</div>
      )}

      {/* Filters */}
      <div style={S.filters}>
        <select style={S.select} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          {STATUS_OPTIONS.map(s => (
            <option key={s} value={s}>{s === "" ? "All statuses" : s}</option>
          ))}
        </select>
        <select style={S.select} value={componentFilter} onChange={e => setComponentFilter(e.target.value)}>
          {COMPONENTS.map(c => (
            <option key={c} value={c}>{c === "" ? "All components" : c}</option>
          ))}
        </select>
        <input
          style={{ ...S.select, width: 140 }}
          placeholder="Donor ID"
          value={donorFilter}
          onChange={e => setDonorFilter(e.target.value)}
          type="number"
          min="1"
        />
      </div>

      {/* States */}
      {loading && <div style={S.stateMsg}>Loading donations…</div>}
      {error   && <div style={S.errorMsg}>{error}</div>}
      {!loading && !error && donations.length === 0 && (
        <div style={S.stateMsg}>No donations found. Record one to get started.</div>
      )}

      {/* Table */}
      {!loading && donations.length > 0 && (
        <div style={S.tableCard}>
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr>
                  {["ID", "Donor", "Blood Type", "Component", "Date", "Volume", "Hb", "Blood Bank", "Status"].map(h => (
                    <th key={h} style={S.th}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {donations.map(d => (
                  <tr key={d.donation_id} style={S.tr}>
                    <td style={{ ...S.td, color: "var(--text-dim, #4A4643)", fontSize: 12 }}>#{d.donation_id}</td>
                    <td style={S.td}>
                      <div style={S.donorCell}>
                        <div style={S.avatar}>{(d.donor_name ?? "D").charAt(0).toUpperCase()}</div>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 13 }}>{d.donor_name ?? `Donor #${d.donor_id}`}</div>
                          <div style={{ fontSize: 11, color: "var(--text-dim, #4A4643)" }}>ID #{d.donor_id}</div>
                        </div>
                      </div>
                    </td>
                    <td style={S.td}>
                      <span className="blood-chip blood-chip-sm">{d.blood_type ?? "—"}</span>
                    </td>
                    <td style={{ ...S.td, fontSize: 13, color: "var(--text-muted, #7A7672)" }}>{d.component}</td>
                    <td style={{ ...S.td, fontSize: 13 }}>
                      {d.donated_on ? new Date(d.donated_on).toLocaleDateString("en-IN") : "—"}
                    </td>
                    <td style={{ ...S.td, fontSize: 13, color: "var(--text-muted, #7A7672)" }}>{d.volume_ml ?? 450} mL</td>
                    <td style={{ ...S.td, fontSize: 13 }}>
                      {d.hemoglobin_level
                        ? <span style={{ color: Number(d.hemoglobin_level) >= 12.5 ? "#2DBD7E" : "#E8474F" }}>{d.hemoglobin_level} g/dL</span>
                        : <span style={{ color: "var(--text-dim, #4A4643)" }}>—</span>
                      }
                    </td>
                    <td style={{ ...S.td, fontSize: 13, color: "var(--text-muted, #7A7672)" }}>
                      {d.bank_name ?? `Bank #${d.bank_id}`}
                    </td>
                    <td style={S.td}>{statusBadge(d.status)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div style={S.tableFooter}>
            {donations.length} record{donations.length !== 1 ? "s" : ""}
          </div>
        </div>
      )}

      {/* Expiry reference */}
      <div style={S.infoCard}>
        <div style={S.infoTitle}>Auto-set Expiry Dates (by component)</div>
        <div style={S.infoGrid}>
          {[
            { label: "Whole Blood", days: "42 days" },
            { label: "RBC",         days: "42 days" },
            { label: "Platelets",   days: "5 days",  warn: true },
            { label: "Plasma",      days: "365 days (frozen)" },
          ].map(item => (
            <div key={item.label} style={S.infoChip}>
              <span style={{ color: "var(--text-muted, #7A7672)" }}>{item.label}</span>
              <span style={{ fontWeight: 600, color: item.warn ? "#F0A500" : "#2DBD7E" }}>{item.days}</span>
            </div>
          ))}
        </div>
      </div>

      {showForm && (
        <DonationForm
          onSuccess={handleSuccess}
          onCancel={() => setShowForm(false)}
        />
      )}
    </div>
  );
}

const S = {
  page:    { display: "flex", flexDirection: "column", gap: 20 },
  header:  { display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 },
  pageTitle: { fontFamily: "Syne, sans-serif", fontSize: 26, fontWeight: 800, color: "var(--text, #ebeaf0)", letterSpacing: "-0.02em" },
  pageSub:   { fontSize: 13, color: "var(--text-muted, #7A7672)", marginTop: 3 },
  addBtn: {
    background: "#C0202A",
    border: "none",
    borderRadius: 9,
    padding: "11px 22px",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
  },
  toast: {
    padding: "11px 16px",
    background: "rgba(45,189,126,0.15)",
    border: "1px solid rgba(45,189,126,0.35)",
    borderRadius: 9,
    color: "#2DBD7E",
    fontSize: 13,
    fontWeight: 500,
  },
  filters: { display: "flex", flexWrap: "wrap", gap: 10 },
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
  stateMsg: { textAlign: "center", padding: "48px 0", color: "var(--text-muted, #7A7672)", fontSize: 14 },
  errorMsg: { padding: "12px 16px", background: "rgba(192,32,42,0.12)", border: "1px solid rgba(192,32,42,0.3)", borderRadius: 8, color: "#E8474F", fontSize: 13 },
  tableCard: { background: "var(--surface-2, #161616)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, overflow: "hidden" },
  table:     { width: "100%", borderCollapse: "collapse" },
  th:        { padding: "11px 14px", textAlign: "left", fontSize: 10, fontWeight: 600, color: "var(--text-dim, #4A4643)", letterSpacing: "0.07em", textTransform: "uppercase", background: "var(--surface-3, #1E1E1E)", borderBottom: "1px solid rgba(255,255,255,0.07)", whiteSpace: "nowrap" },
  tr:        { borderBottom: "1px solid rgba(255,255,255,0.04)" },
  td:        { padding: "12px 14px", color: "var(--text, #F2EEE9)", verticalAlign: "middle" },
  donorCell: { display: "flex", alignItems: "center", gap: 8 },
  avatar:    { width: 28, height: 28, borderRadius: "50%", background: "rgba(192,32,42,0.15)", border: "1px solid rgba(192,32,42,0.25)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 11, color: "#E8474F", flexShrink: 0 },
  tableFooter: { padding: "10px 16px", fontSize: 12, color: "var(--text-dim, #4A4643)", textAlign: "right", borderTop: "1px solid rgba(255,255,255,0.06)" },
  infoCard: { background: "var(--surface-2, #161616)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 12, padding: "16px 20px" },
  infoTitle: { fontSize: 13, fontWeight: 600, color: "var(--text-muted, #7A7672)", marginBottom: 12 },
  infoGrid:  { display: "flex", flexWrap: "wrap", gap: 10 },
  infoChip:  { display: "flex", gap: 8, fontSize: 13, padding: "7px 14px", background: "var(--surface-3, #1E1E1E)", borderRadius: 8 },
};