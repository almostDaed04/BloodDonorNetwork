import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000/api";

const COMPONENTS  = ["Whole Blood", "RBC", "Plasma", "Platelets"];
const STATUSES    = ["Accepted", "Rejected"];

/**
 * DonationForm
 * Props:
 *   donorId    – pre-fill donor (optional); lets user pick if not provided
 *   onSuccess  – callback(savedDonation)
 *   onCancel   – callback to close
 */
export default function DonationForm({ donorId = null, onSuccess, onCancel }) {
  const [donors, setDonors]         = useState([]);
  const [bloodBanks, setBloodBanks] = useState([]);
  const [staff, setStaff]           = useState([]);
  const [loading, setLoading]       = useState(false);
  const [error, setError]           = useState(null);

  const [form, setForm] = useState({
    donor_id:          donorId ?? "",
    bank_id:           "",
    donated_on:        new Date().toISOString().split("T")[0],
    volume_ml:         450,
    component:         "Whole Blood",
    hemoglobin_level:  "",
    blood_pressure:    "",
    status:            "Accepted",
    rejection_reason:  "",
    staff_id:          "",
  });

  // Load donors, blood banks on mount
  useEffect(() => {
    async function loadLookups() {
      try {
        const [dRes, bRes] = await Promise.all([
          fetch(`${API_URL}/donors?is_active=true`),
          fetch(`${API_URL}/blood-banks`),
        ]);
        const dData = await dRes.json();
        const bData = await bRes.json();
        setDonors(Array.isArray(dData) ? dData : dData.donors ?? []);
        setBloodBanks(Array.isArray(bData) ? bData : bData.blood_banks ?? []);
      } catch {
        // non-fatal: user can still fill form manually
      }
    }
    loadLookups();
  }, []);

  // Load staff when bank changes
  useEffect(() => {
    if (!form.bank_id) { setStaff([]); return; }
    fetch(`${API_URL}/staff?bank_id=${form.bank_id}`)
      .then((r) => r.json())
      .then((d) => setStaff(Array.isArray(d) ? d : d.staff ?? []))
      .catch(() => setStaff([]));
  }, [form.bank_id]);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = { ...form };
      if (!payload.hemoglobin_level) delete payload.hemoglobin_level;
      if (!payload.blood_pressure)   delete payload.blood_pressure;
      if (!payload.staff_id)         delete payload.staff_id;
      if (payload.status !== "Rejected") delete payload.rejection_reason;

      const res = await fetch(`${API_URL}/donations`, {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        throw new Error(err.message || `Request failed (${res.status})`);
      }

      const saved = await res.json();
      onSuccess?.(saved);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={styles.modalHeader}>
          <div>
            <h2 style={styles.modalTitle}>Record Donation</h2>
            <p style={styles.modalSub}>Log a new blood donation event</p>
          </div>
          <button style={styles.closeBtn} onClick={onCancel} type="button">✕</button>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Donor */}
          <Field label="Donor" required>
            {donorId ? (
              <input
                style={{ ...styles.input, opacity: 0.6 }}
                value={donors.find((d) => String(d.donor_id) === String(donorId))?.full_name ?? `Donor #${donorId}`}
                disabled
              />
            ) : (
              <select
                style={styles.input}
                name="donor_id"
                value={form.donor_id}
                onChange={handleChange}
                required
              >
                <option value="">Select donor…</option>
                {donors.map((d) => (
                  <option key={d.donor_id} value={d.donor_id}>
                    {d.full_name} — {d.blood_type} ({d.city})
                  </option>
                ))}
              </select>
            )}
          </Field>

          {/* Bank + Date */}
          <div style={styles.row}>
            <Field label="Blood Bank" required>
              <select
                style={styles.input}
                name="bank_id"
                value={form.bank_id}
                onChange={handleChange}
                required
              >
                <option value="">Select blood bank…</option>
                {bloodBanks.map((b) => (
                  <option key={b.bank_id} value={b.bank_id}>
                    {b.name} — {b.city}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Donation Date" required>
              <input
                style={styles.input}
                type="date"
                name="donated_on"
                value={form.donated_on}
                onChange={handleChange}
                required
              />
            </Field>
          </div>

          {/* Component + Volume */}
          <div style={styles.row}>
            <Field label="Component" required>
              <select
                style={styles.input}
                name="component"
                value={form.component}
                onChange={handleChange}
                required
              >
                {COMPONENTS.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </Field>
            <Field label="Volume (mL)" required>
              <input
                style={styles.input}
                type="number"
                name="volume_ml"
                value={form.volume_ml}
                onChange={handleChange}
                min={100}
                max={600}
                required
              />
            </Field>
          </div>

          {/* Health checks */}
          <div style={styles.row}>
            <Field label="Hemoglobin (g/dL)">
              <input
                style={styles.input}
                type="number"
                step="0.1"
                name="hemoglobin_level"
                value={form.hemoglobin_level}
                onChange={handleChange}
                placeholder="e.g. 13.5"
              />
            </Field>
            <Field label="Blood Pressure">
              <input
                style={styles.input}
                name="blood_pressure"
                value={form.blood_pressure}
                onChange={handleChange}
                placeholder="e.g. 120/80"
              />
            </Field>
          </div>

          {/* Status + Staff */}
          <div style={styles.row}>
            <Field label="Donation Status" required>
              <select
                style={styles.input}
                name="status"
                value={form.status}
                onChange={handleChange}
                required
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </Field>
            <Field label="Processed By (Staff)">
              <select
                style={styles.input}
                name="staff_id"
                value={form.staff_id}
                onChange={handleChange}
              >
                <option value="">Select staff member…</option>
                {staff.map((s) => (
                  <option key={s.staff_id} value={s.staff_id}>
                    {s.full_name} ({s.role})
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* Rejection reason (conditional) */}
          {form.status === "Rejected" && (
            <Field label="Rejection Reason">
              <textarea
                style={{ ...styles.input, minHeight: 80, resize: "vertical" }}
                name="rejection_reason"
                value={form.rejection_reason}
                onChange={handleChange}
                placeholder="Describe the reason for rejection…"
              />
            </Field>
          )}

          {/* Info note about 90-day trigger */}
          <div style={styles.infoBox}>
            ⚡ The 90-day cooldown between donations is enforced automatically by the database trigger.
          </div>

          {/* Actions */}
          <div style={styles.actions}>
            <button type="button" style={styles.cancelBtn} onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? "Saving…" : "Record Donation"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({ label, required, children }) {
  return (
    <div style={{ flex: 1, minWidth: 0 }}>
      <label style={styles.label}>
        {label}
        {required && <span style={{ color: "#E8474F", marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.75)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    zIndex: 200,
    padding: 16,
  },
  modal: {
    background: "var(--surface-2, #161616)",
    border: "1px solid rgba(255,255,255,0.08)",
    borderRadius: 14,
    width: "100%",
    maxWidth: 640,
    maxHeight: "92vh",
    overflowY: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "20px 24px",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
  },
  modalTitle: {
    fontFamily: "Syne, sans-serif",
    fontSize: 18,
    fontWeight: 700,
    color: "var(--text, #F2EEE9)",
  },
  modalSub: {
    fontSize: 12,
    color: "var(--text-muted, #7A7672)",
    marginTop: 2,
  },
  closeBtn: {
    background: "none",
    border: "none",
    color: "var(--text-muted, #7A7672)",
    fontSize: 18,
    cursor: "pointer",
    padding: "4px 8px",
    borderRadius: 6,
  },
  errorBox: {
    margin: "12px 24px 0",
    padding: "10px 14px",
    background: "rgba(192,32,42,0.15)",
    border: "1px solid rgba(192,32,42,0.3)",
    borderRadius: 8,
    color: "#E8474F",
    fontSize: 13,
  },
  infoBox: {
    padding: "10px 14px",
    background: "rgba(74,158,232,0.08)",
    border: "1px solid rgba(74,158,232,0.2)",
    borderRadius: 8,
    color: "#4A9EE8",
    fontSize: 12,
  },
  form: {
    padding: "20px 24px 24px",
    display: "flex",
    flexDirection: "column",
    gap: 16,
  },
  row: {
    display: "flex",
    gap: 14,
    flexWrap: "wrap",
  },
  label: {
    display: "block",
    fontSize: 12,
    color: "var(--text-muted, #7A7672)",
    marginBottom: 6,
    fontWeight: 500,
    letterSpacing: "0.03em",
    textTransform: "uppercase",
  },
  input: {
    width: "100%",
    background: "var(--surface-3, #1E1E1E)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 8,
    padding: "10px 12px",
    color: "var(--text, #F2EEE9)",
    fontSize: 14,
    outline: "none",
    fontFamily: "DM Sans, sans-serif",
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: 10,
    paddingTop: 8,
    borderTop: "1px solid rgba(255,255,255,0.07)",
  },
  cancelBtn: {
    background: "var(--surface-4, #272727)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 8,
    padding: "10px 20px",
    color: "var(--text-muted, #7A7672)",
    fontSize: 14,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
  },
  submitBtn: {
    background: "#C0202A",
    border: "none",
    borderRadius: 8,
    padding: "10px 24px",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
  },
};