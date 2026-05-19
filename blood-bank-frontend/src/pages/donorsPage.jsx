import { useState } from "react";
import DonorList from "../components/donorList";
import DonorForm from "../components/donorForm";

export default function DonorsPage() {
  const [showForm, setShowForm]   = useState(false);
  const [editing, setEditing]     = useState(null);   // donor object or null
  const [refreshKey, setRefresh]  = useState(0);
  const [toast, setToast]         = useState(null);

  function showToast(msg, type = "success") {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3200);
  }

  function handleAdd() {
    setEditing(null);
    setShowForm(true);
  }

  function handleEdit(donor) {
    setEditing(donor);
    setShowForm(true);
  }

  function handleSuccess(saved) {
    setShowForm(false);
    setEditing(null);
    setRefresh((k) => k + 1);
    showToast(editing ? "Donor updated successfully." : "Donor registered successfully.");
  }

  function handleCancel() {
    setShowForm(false);
    setEditing(null);
  }

  return (
    <div style={S.page}>
      {/* Header */}
      <div style={S.header}>
        <div>
          <h1 style={S.pageTitle}>Donors</h1>
          <p style={S.pageSub}>Manage registered blood donors and their eligibility</p>
        </div>
        <button style={S.addBtn} onClick={handleAdd}>
          + Register Donor
        </button>
      </div>

      {/* Toast */}
      {toast && (
        <div style={{
          ...S.toast,
          background: toast.type === "success" ? "rgba(45,189,126,0.15)" : "rgba(192,32,42,0.15)",
          borderColor: toast.type === "success" ? "rgba(45,189,126,0.35)" : "rgba(192,32,42,0.35)",
          color:       toast.type === "success" ? "#2DBD7E"               : "#E8474F",
        }}>
          {toast.type === "success" ? "✓" : "✕"} {toast.msg}
        </div>
      )}

      {/* Info strip */}
      <div style={S.infoStrip}>
        <span style={S.infoItem}>♥ Active donors can donate if 90+ days have passed since last donation</span>
        <span style={S.infoItem}>⚡ Age must be 18–65 to be eligible</span>
      </div>

      {/* Donor list */}
      <div style={S.listCard}>
        <DonorList
          onEdit={handleEdit}
          refreshKey={refreshKey}
        />
      </div>

      {/* Modal form */}
      {showForm && (
        <DonorForm
          donor={editing}
          onSuccess={handleSuccess}
          onCancel={handleCancel}
        />
      )}
    </div>
  );
}

const S = {
  page:    { display: "flex", flexDirection: "column", gap: 20 },
  header:  { display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 12 },
  pageTitle: { fontFamily: "Syne, sans-serif", fontSize: 26, fontWeight: 800, color: "var(--text, #e7e5f4)", letterSpacing: "-0.02em" },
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
    whiteSpace: "nowrap",
  },
  toast: {
    padding: "11px 16px",
    borderRadius: 9,
    border: "1px solid",
    fontSize: 13,
    fontWeight: 500,
    animation: "fadeIn 0.2s ease",
  },
  infoStrip: {
    display: "flex",
    flexWrap: "wrap",
    gap: 20,
    padding: "10px 16px",
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.06)",
    borderRadius: 9,
  },
  infoItem: {
    fontSize: 12,
    color: "var(--text-muted, #7A7672)",
  },
  listCard: {
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.07)",
    borderRadius: 14,
    padding: 20,
  },
};