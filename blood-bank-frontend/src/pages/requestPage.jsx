import { useState } from "react";
import RequestList from "../components/requestList";
import RequestForm from "../components/requestForm";

export default function RequestsPage() {
  const [showForm, setShowForm]  = useState(false);
  const [refreshKey, setRefresh] = useState(0);
  const [toast, setToast]        = useState(null);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }

  function handleSuccess(saved) {
    setShowForm(false);
    setRefresh((k) => k + 1);
    showToast(
      saved.urgency === "Critical"
        ? "Critical request submitted — eligible donors will be alerted."
        : "Blood request submitted successfully."
    );
  }

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.pageTitle}>Blood Requests</h1>
          <p style={S.pageSub}>Hospital requests — pending, fulfilled, and cancelled</p>
        </div>
        <button style={S.addBtn} onClick={() => setShowForm(true)}>
          + New Request
        </button>
      </div>

      {toast && (
        <div style={{
          ...S.toast,
          background: "rgba(45,189,126,0.15)",
          borderColor: "rgba(45,189,126,0.35)",
          color: "#2DBD7E",
        }}>
          ✓ {toast.msg}
        </div>
      )}

      {/* Info strip */}
      <div style={S.infoStrip}>
        <div style={S.infoItem}>
          <span style={S.infoIcon}>⚡</span>
          <span><strong>Auto-match</strong> — click "Auto-match Inventory" on any pending request to run the stored procedure and reserve compatible units (oldest-first, by expiry date).</span>
        </div>
        <div style={S.infoItem}>
          <span style={S.infoIcon}>🚨</span>
          <span><strong>Critical requests</strong> automatically trigger donor alerts to eligible nearby donors when inventory is insufficient.</span>
        </div>
      </div>

      {/* List */}
      <div style={S.listCard}>
        <RequestList refreshKey={refreshKey} />
      </div>

      {/* Fulfillment chain note */}
      <div style={S.chainCard}>
        <div style={S.chainTitle}>Audit Chain</div>
        <div style={S.chainFlow}>
          {["Donor", "Donation", "Blood Bank Inventory", "Dispatch Record", "Hospital", "Patient"].map((step, i, arr) => (
            <span key={step} style={{ display: "flex", alignItems: "center", gap: 6 }}>
              <span style={S.chainStep}>{step}</span>
              {i < arr.length - 1 && <span style={S.chainArrow}>→</span>}
            </span>
          ))}
        </div>
        <p style={S.chainDesc}>
          Every unit dispatched is traceable from the original donor through to the patient via dispatch_records, ensuring a complete audit trail.
        </p>
      </div>

      {showForm && (
        <RequestForm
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
  pageTitle: { fontFamily: "Syne, sans-serif", fontSize: 26, fontWeight: 800, color: "var(--text, #e5e5ed)", letterSpacing: "-0.02em" },
  pageSub:   { fontSize: 13, color: "var(--text-muted, #7A7672)", marginTop: 3 },
  addBtn: {
    background: "#C0202A",
    border: "none",
    borderRadius: 9,
    padding: "11px 22px",
    color: "#ffffff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
  },
  toast: {
    padding: "11px 16px",
    borderRadius: 9,
    border: "1px solid",
    fontSize: 13,
    fontWeight: 500,
  },
  infoStrip: {
    display: "flex",
    flexDirection: "column",
    gap: 8,
    padding: "14px 16px",
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 10,
  },
  infoItem: {
    display: "flex",
    alignItems: "flex-start",
    gap: 10,
    fontSize: 13,
    color: "var(--text-muted, #7A7672)",
    lineHeight: 1.5,
  },
  infoIcon: {
    fontSize: 15,
    flexShrink: 0,
    marginTop: 1,
  },
  listCard: {
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 14,
    padding: 20,
  },
  chainCard: {
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 12,
    padding: "16px 20px",
  },
  chainTitle: {
    fontFamily: "Syne, sans-serif",
    fontSize: 13,
    fontWeight: 700,
    color: "var(--text-muted, #7A7672)",
    textTransform: "uppercase",
    letterSpacing: "0.06em",
    marginBottom: 12,
  },
  chainFlow: {
    display: "flex",
    flexWrap: "wrap",
    alignItems: "center",
    gap: 4,
    marginBottom: 10,
  },
  chainStep: {
    fontSize: 12,
    fontWeight: 500,
    color: "var(--text, #F2EEE9)",
    background: "var(--surface-3, #1E1E1E)",
    padding: "4px 10px",
    borderRadius: 6,
    border: "1px solid rgba(255,255,255,0.07)",
  },
  chainArrow: {
    color: "var(--blood-light, #E8474F)",
    fontSize: 13,
  },
  chainDesc: {
    fontSize: 12,
    color: "var(--text-dim, #4A4643)",
    lineHeight: 1.5,
  },
};