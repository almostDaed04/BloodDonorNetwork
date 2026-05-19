import { useState } from "react";

const API_URL = "http://localhost:5000/api";

const BLOOD_TYPES = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];
const GENDERS = [
  { value: "M", label: "Male" },
  { value: "F", label: "Female" },
  { value: "O", label: "Other" },
];

/**
 * DonorForm
 * Props:
 *   donor     – existing donor object (for edit mode), or null/undefined (for create)
 *   onSuccess – callback(savedDonor) after successful save
 *   onCancel  – callback to close/hide the form
 */
export default function DonorForm({ donor = null, onSuccess, onCancel }) {
  const isEdit = Boolean(donor);

  const [form, setForm] = useState({
    full_name:  donor?.full_name  ?? "",
    dob:        donor?.dob        ?? "",
    gender:     donor?.gender     ?? "M",
    blood_type: donor?.blood_type ?? "",
    phone:      donor?.phone      ?? "",
    email:      donor?.email      ?? "",
    address:    donor?.address    ?? "",
    city:       donor?.city       ?? "",
    is_active:  donor?.is_active  ?? true,
  });

  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState(null);

  function handleChange(e) {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === "checkbox" ? checked : value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const url    = isEdit ? `${API_URL}/donors/${donor.donor_id}` : `${API_URL}/donors`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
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
          <h2 style={styles.modalTitle}>
            {isEdit ? "Edit Donor" : "Register New Donor"}
          </h2>
          <button style={styles.closeBtn} onClick={onCancel} type="button">
            ✕
          </button>
        </div>

        {error && <div style={styles.errorBox}>{error}</div>}

        <form onSubmit={handleSubmit} style={styles.form}>
          {/* Row 1 */}
          <div style={styles.row}>
            <Field label="Full Name" required>
              <input
                style={styles.input}
                name="full_name"
                value={form.full_name}
                onChange={handleChange}
                placeholder="e.g. Ravi Kumar"
                required
              />
            </Field>
            <Field label="Date of Birth" required>
              <input
                style={styles.input}
                type="date"
                name="dob"
                value={form.dob}
                onChange={handleChange}
                required
              />
            </Field>
          </div>

          {/* Row 2 */}
          <div style={styles.row}>
            <Field label="Gender" required>
              <select
                style={styles.input}
                name="gender"
                value={form.gender}
                onChange={handleChange}
                required
              >
                {GENDERS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {g.label}
                  </option>
                ))}
              </select>
            </Field>
            <Field label="Blood Type" required>
              <select
                style={styles.input}
                name="blood_type"
                value={form.blood_type}
                onChange={handleChange}
                required
              >
                <option value="">Select blood type</option>
                {BLOOD_TYPES.map((bt) => (
                  <option key={bt} value={bt}>
                    {bt}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          {/* Row 3 */}
          <div style={styles.row}>
            <Field label="Phone" required>
              <input
                style={styles.input}
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="+91 98765 43210"
                required
              />
            </Field>
            <Field label="Email">
              <input
                style={styles.input}
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                placeholder="donor@email.com"
              />
            </Field>
          </div>

          {/* Row 4 */}
          <div style={styles.row}>
            <Field label="City" required>
              <input
                style={styles.input}
                name="city"
                value={form.city}
                onChange={handleChange}
                placeholder="e.g. Mangaluru"
                required
              />
            </Field>
            <Field label="Address">
              <input
                style={styles.input}
                name="address"
                value={form.address}
                onChange={handleChange}
                placeholder="Street, Area"
              />
            </Field>
          </div>

          {/* Active toggle (edit only) */}
          {isEdit && (
            <label style={styles.checkRow}>
              <input
                type="checkbox"
                name="is_active"
                checked={form.is_active}
                onChange={handleChange}
                style={styles.checkbox}
              />
              <span style={styles.checkLabel}>Donor is active and eligible</span>
            </label>
          )}

          {/* Actions */}
          <div style={styles.actions}>
            <button
              type="button"
              style={styles.cancelBtn}
              onClick={onCancel}
              disabled={loading}
            >
              Cancel
            </button>
            <button type="submit" style={styles.submitBtn} disabled={loading}>
              {loading ? "Saving…" : isEdit ? "Update Donor" : "Register Donor"}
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
        {required && <span style={{ color: "var(--blood-light)", marginLeft: 2 }}>*</span>}
      </label>
      {children}
    </div>
  );
}

const styles = {
  overlay: {
    position: "fixed",
    inset: 0,
    background: "rgba(0,0,0,0.7)",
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
    maxHeight: "90vh",
    overflowY: "auto",
    boxShadow: "0 20px 60px rgba(0,0,0,0.6)",
  },
  modalHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "20px 24px",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
  },
  modalTitle: {
    fontFamily: "Syne, sans-serif",
    fontSize: 18,
    fontWeight: 700,
    color: "var(--text, #F2EEE9)",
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
    transition: "border-color 0.15s",
  },
  checkRow: {
    display: "flex",
    alignItems: "center",
    gap: 10,
    cursor: "pointer",
  },
  checkbox: {
    width: 16,
    height: 16,
    accentColor: "var(--blood, #C0202A)",
  },
  checkLabel: {
    fontSize: 14,
    color: "var(--text, #F2EEE9)",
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
    background: "var(--blood, #C0202A)",
    border: "none",
    borderRadius: 8,
    padding: "10px 24px",
    color: "#fff",
    fontSize: 14,
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "DM Sans, sans-serif",
    transition: "background 0.15s",
  },
};