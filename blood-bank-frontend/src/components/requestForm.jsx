import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000/api";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const COMPONENTS  = ["Whole Blood", "RBC", "Plasma", "Platelets"];
const URGENCIES   = ["Normal", "Urgent", "Critical"];

/**
 * RequestForm
 * Props:
 *   onSuccess(savedRequest) – called after successful POST
 *   onCancel                – close the form
 */
export default function RequestForm({ onSuccess, onCancel }) {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading]     = useState(false);
  const [error, setError]         = useState(null);

  const [form, setForm] = useState({
    hospital_id:  "",
    blood_type:   "",
    component:    "Whole Blood",
    units_needed: 1,
    urgency:      "Normal",
    patient_name: "",
    required_by:  "",
    notes:        "",
  });

  useEffect(() => {
    fetch(`${API_URL}/hospitals`)
      .then((r) => r.json())
      .then((d) => setHospitals(Array.isArray(d) ? d : d.hospitals ?? []))
      .catch(() => {});
  }, []);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const payload = { ...form, units_needed: Number(form.units_needed) };
      if (!payload.patient_name) delete payload.patient_name;
      if (!payload.required_by)  delete payload.required_by;
      if (!payload.notes)        delete payload.notes;

      const res = await fetch(`${API_URL}/requests`, {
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

  const isCritical = form.urgency === "Critical";
  const isUrgent   = form.urgency === "Urgent";

  return (
    <div style={styles.overlay}>
      <div style={styles.modal}>
        {/* Header */}
        <div style={{
          ...styles.modalHeader,
          borderBottom: isCritical
            ? "1px solid rgba(192,32,42,0.4)"
            : "1px solid rgba(255,255,255,0.07)",
        }}>
          <div>
            <h2 style={styles.modalTitle}>
              {isCritical && <span style={{ color: "#E8474F" }}>⚡ </span>}
              New Blood Request
            </h2>
            <p style={styles.modalSub}>Submit a blood request from a hospital</p>
          </div>
          <button style={styles.closeBtn} onClick={onCancel} type="button">✕</button>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>

          {/* Urgency banner when critical */}
          {isCritical && (
            <div style={styles.criticalBanner}>
              🚨 CRITICAL — This request will be prioritised immediately and eligible donors alerted.
            </div>
          )}
          {isUrgent && (
            <div style={styles.urgentBanner}>
              ⚡ URGENT — Compatible inventory will be matched as soon as possible.
            </div>
          )}

          {/* Hospital */}
          <Field label="Hospital" required>
            <select
              style={styles.input}
              name="hospital_id"
              value={form.hospital_id}
              onChange={handleChange}
              required
            >
              <option value="">Select hospital…</option>
              {hospitals.map((h) => (
                <option key={h.hospital_id} value={h.hospital_id}>
                  {h.name} — {h.city}
                </option>
              ))}
            </select>
          </Field>

          {/* Blood type + Component */}
          <div style={styles.row}>
            <Field label="Blood Type Required" required>
              <select
                style={styles.input}
                name="blood_type"
                value={form.blood_type}
                onChange={handleChange}
                required
              >
                <option value="">Select blood type…</option>
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>{bt}</option>
                ))}
              </select>
            </Field>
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
          </div>

          {/* Units + Urgency */}
          <div style={styles.row}>
            <Field label="Units Needed" required>
              <input
                style={styles.input}
                type="number"
                name="units_needed"
                value={form.units_needed}
                onChange={handleChange}
                min={1}
                max={50}
                required
              />
            </Field>
            <Field label="Urgency Level" required>
              <select
                style={{
                  ...styles.input,
                  color: isCritical ? "#E8474F" : isUrgent ? "#F0A500" : "var(--text, #F2EEE9)",
                }}
                name="urgency"
                value={form.urgency}
                onChange={handleChange}
                required
              >
                {URGENCIES.map((u) => (
                  <option key={u} value={u}>{u}</option>
                ))}
              </select>
            </Field>
          </div>

          {/* Patient name + Required by */}
          <div style={styles.row}>
            <Field label="Patient Name (optional)">
              <input
                style={styles.input}
                name="patient_name"
                value={form.patient_name}
                onChange={handleChange}
                placeholder="For patient records"
              />
            </Field>
            <Field label="Required By (optional)">
              <input
                style={styles.input}
                type="datetime-local"
                name="required_by"
                value={form.required_by}
                onChange={handleChange}
              />
            </Field>
          </div>

          {/* Notes */}
          <Field label="Additional Notes">
            <textarea
              style={{ ...styles.input, minHeight: 72, resize: "vertical" }}
              name="notes"
              value={form.notes}
              onChange={handleChange}
              placeholder="Any special handling instructions or context…"
            />
          </Field>

          {/* Compatibility hint */}
          {form.blood_type && (
            <div style={styles.compatBox}>
              <strong>Compatibility note:</strong>{" "}
              {compatibilityHint(form.blood_type)}
            </div>
          )}

          {/* Actions */}
          <div style={styles.actions}>
            <button type="button" style={styles.cancelBtn} onClick={onCancel} disabled={loading}>
              Cancel
            </button>
            <button
              type="submit"
              style={{
                ...styles.submitBtn,
                background: isCritical ? "#8B0000" : "#C0202A",
              }}
              disabled={loading}
            >
              {loading ? "Submitting…" : "Submit Request"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function compatibilityHint(bt) {
  const map = {
    "A+":  "Can receive from: A+, A−, O+, O−",
    "A-":  "Can receive from: A−, O−",
    "B+":  "Can receive from: B+, B−, O+, O−",
    "B-":  "Can receive from: B−, O−",
    "AB+": "Universal recipient — can receive from ALL blood types",
    "AB-": "Can receive from: AB−, A−, B−, O−",
    "O+":  "Can receive from: O+, O−",
    "O-":  "Can only receive O− (universal donor — rarest need)",
  };
  return map[bt] ?? "";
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
    maxWidth: 620,
    maxHeight: "92vh",
    overflowY: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    padding: "20px 24px",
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
    margin: "0 24px 0",
    padding: "10px 14px",
    background: "rgba(192,32,42,0.15)",
    border: "1px solid rgba(192,32,42,0.3)",
    borderRadius: 8,
    color: "#E8474F",
    fontSize: 13,
  },
  criticalBanner: {
    padding: "10px 14px",
    background: "rgba(192,32,42,0.18)",
    border: "1px solid rgba(192,32,42,0.4)",
    borderRadius: 8,
    color: "#E8474F",
    fontSize: 13,
    fontWeight: 500,
  },
  urgentBanner: {
    padding: "10px 14px",
    background: "rgba(240,165,0,0.1)",
    border: "1px solid rgba(240,165,0,0.3)",
    borderRadius: 8,
    color: "#F0A500",
    fontSize: 13,
  },
  compatBox: {
    padding: "10px 14px",
    background: "rgba(74,158,232,0.07)",
    border: "1px solid rgba(74,158,232,0.18)",
    borderRadius: 8,
    color: "#4A9EE8",
    fontSize: 12,
    lineHeight: 1.5,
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