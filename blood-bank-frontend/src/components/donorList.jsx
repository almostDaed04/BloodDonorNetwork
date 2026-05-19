import { useState, useEffect, useCallback } from "react";

const API_URL = "http://localhost:5000/api";

const BLOOD_TYPES = ["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"];

/**
 * DonorList
 * Props:
 *   onEdit(donor)  – called when user clicks Edit on a row
 *   refreshKey     – increment this from parent to trigger a re-fetch
 */
export default function DonorList({ onEdit, refreshKey = 0 }) {
  const [donors, setDonors]     = useState([]);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState(null);
  const [deleting, setDeleting] = useState(null); // donor_id being deleted

  // Filters
  const [search, setSearch]         = useState("");
  const [bloodFilter, setBloodFilter] = useState("");
  const [cityFilter, setCityFilter]   = useState("");
  const [activeOnly, setActiveOnly]   = useState(false);

  const fetchDonors = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (search)      params.set("search",     search);
      if (bloodFilter) params.set("blood_type",  bloodFilter);
      if (cityFilter)  params.set("city",        cityFilter);
      if (activeOnly)  params.set("is_active",   "true");

      const res = await fetch(`${API_URL}/donors?${params}`);
      if (!res.ok) throw new Error(`Server error ${res.status}`);
      const data = await res.json();
      setDonors(Array.isArray(data) ? data : data.donors ?? []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, bloodFilter, cityFilter, activeOnly]);

  useEffect(() => { fetchDonors(); }, [fetchDonors, refreshKey]);

  async function handleDelete(donor) {
    if (!window.confirm(`Remove donor "${donor.full_name}"? This cannot be undone.`)) return;
    setDeleting(donor.donor_id);
    try {
      const res = await fetch(`${API_URL}/donors/${donor.donor_id}`, { method: "DELETE" });
      if (!res.ok) throw new Error(`Delete failed (${res.status})`);
      setDonors((prev) => prev.filter((d) => d.donor_id !== donor.donor_id));
    } catch (err) {
      alert(err.message);
    } finally {
      setDeleting(null);
    }
  }

  function isEligible(donor) {
    if (!donor.is_active) return false;
    if (!donor.last_donation_date) return true;
    const last = new Date(donor.last_donation_date);
    const diff  = (Date.now() - last) / (1000 * 60 * 60 * 24);
    return diff >= 90;
  }

  return (
    <div style={styles.wrapper}>
      {/* Filters */}
      <div style={styles.filters}>
        <input
          style={styles.search}
          placeholder="Search by name, phone, email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          style={styles.select}
          value={bloodFilter}
          onChange={(e) => setBloodFilter(e.target.value)}
        >
          {BLOOD_TYPES.map((bt) => (
            <option key={bt} value={bt}>
              {bt === "" ? "All blood types" : bt}
            </option>
          ))}
        </select>
        <input
          style={{ ...styles.select, width: 130 }}
          placeholder="City"
          value={cityFilter}
          onChange={(e) => setCityFilter(e.target.value)}
        />
        <label style={styles.checkLabel}>
          <input
            type="checkbox"
            checked={activeOnly}
            onChange={(e) => setActiveOnly(e.target.checked)}
            style={{ accentColor: "var(--blood, #C0202A)" }}
          />
          Active only
        </label>
      </div>

      {/* States */}
      {loading && <div style={styles.stateMsg}>Loading donors…</div>}
      {error   && <div style={styles.errorMsg}>{error}</div>}

      {!loading && !error && donors.length === 0 && (
        <div style={styles.stateMsg}>No donors found. Try adjusting your filters.</div>
      )}

      {/* Table */}
      {!loading && donors.length > 0 && (
        <div style={styles.tableWrap}>
          <table style={styles.table}>
            <thead>
              <tr>
                {["Name", "Blood", "Phone", "City", "Last Donated", "Donations", "Status", ""].map(
                  (h) => <th key={h} style={styles.th}>{h}</th>
                )}
              </tr>
            </thead>
            <tbody>
              {donors.map((donor) => {
                const eligible = isEligible(donor);
                return (
                  <tr key={donor.donor_id} style={styles.tr}>
                    <td style={styles.td}>
                      <div style={styles.nameCell}>
                        <div style={styles.avatar}>
                          {donor.full_name?.charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={styles.donorName}>{donor.full_name}</div>
                          <div style={styles.donorEmail}>{donor.email || "—"}</div>
                        </div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      <span className="blood-chip blood-chip-sm">{donor.blood_type}</span>
                    </td>
                    <td style={{ ...styles.td, color: "var(--text-muted, #7A7672)", fontSize: 13 }}>
                      {donor.phone}
                    </td>
                    <td style={{ ...styles.td, color: "var(--text-muted, #7A7672)", fontSize: 13 }}>
                      {donor.city}
                    </td>
                    <td style={{ ...styles.td, fontSize: 13 }}>
                      {donor.last_donation_date
                        ? new Date(donor.last_donation_date).toLocaleDateString("en-IN")
                        : <span style={{ color: "var(--text-dim, #4A4643)" }}>Never</span>}
                    </td>
                    <td style={{ ...styles.td, textAlign: "center" }}>
                      <span style={styles.donationCount}>{donor.total_donations ?? 0}</span>
                    </td>
                    <td style={styles.td}>
                      {!donor.is_active ? (
                        <span className="badge badge-expired">Inactive</span>
                      ) : eligible ? (
                        <span className="badge badge-available">Eligible</span>
                      ) : (
                        <span className="badge badge-reserved">Cooldown</span>
                      )}
                    </td>
                    <td style={styles.td}>
                      <div style={styles.actions}>
                        <button
                          style={styles.editBtn}
                          onClick={() => onEdit?.(donor)}
                          title="Edit donor"
                        >
                          ✎
                        </button>
                        <button
                          style={styles.deleteBtn}
                          onClick={() => handleDelete(donor)}
                          disabled={deleting === donor.donor_id}
                          title="Remove donor"
                        >
                          {deleting === donor.donor_id ? "…" : "✕"}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {!loading && (
        <div style={styles.footer}>
          Showing {donors.length} donor{donors.length !== 1 ? "s" : ""}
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
  search: {
    flex: "1 1 220px",
    background: "var(--surface-3, #1E1E1E)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 8,
    padding: "9px 14px",
    color: "var(--text, #F2EEE9)",
    fontSize: 14,
    fontFamily: "DM Sans, sans-serif",
    outline: "none",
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
    width: 160,
  },
  checkLabel: {
    display: "flex",
    alignItems: "center",
    gap: 7,
    fontSize: 13,
    color: "var(--text-muted, #7A7672)",
    cursor: "pointer",
    userSelect: "none",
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
  tableWrap: {
    overflowX: "auto",
    borderRadius: 10,
    border: "1px solid rgba(255,255,255,0.07)",
  },
  table: {
    width: "100%",
    borderCollapse: "collapse",
    fontSize: 14,
  },
  th: {
    padding: "11px 14px",
    textAlign: "left",
    fontSize: 11,
    fontWeight: 600,
    color: "var(--text-dim, #4A4643)",
    letterSpacing: "0.07em",
    textTransform: "uppercase",
    background: "var(--surface-3, #1E1E1E)",
    borderBottom: "1px solid rgba(255,255,255,0.07)",
    whiteSpace: "nowrap",
  },
  tr: {
    borderBottom: "1px solid rgba(255,255,255,0.04)",
    transition: "background 0.1s",
  },
  td: {
    padding: "12px 14px",
    color: "var(--text, #F2EEE9)",
    verticalAlign: "middle",
  },
  nameCell: {
    display: "flex",
    alignItems: "center",
    gap: 10,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: "50%",
    background: "rgba(192,32,42,0.15)",
    border: "1px solid rgba(192,32,42,0.3)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontFamily: "Syne, sans-serif",
    fontWeight: 700,
    fontSize: 13,
    color: "#E8474F",
    flexShrink: 0,
  },
  donorName: {
    fontWeight: 500,
    fontSize: 14,
    color: "var(--text, #F2EEE9)",
  },
  donorEmail: {
    fontSize: 11,
    color: "var(--text-dim, #4A4643)",
    marginTop: 1,
  },
  donationCount: {
    fontFamily: "Syne, sans-serif",
    fontWeight: 700,
    fontSize: 15,
    color: "var(--text, #F2EEE9)",
  },
  actions: {
    display: "flex",
    gap: 6,
  },
  editBtn: {
    background: "var(--surface-4, #272727)",
    border: "1px solid rgba(255,255,255,0.09)",
    borderRadius: 6,
    padding: "4px 10px",
    color: "var(--text-muted, #7A7672)",
    cursor: "pointer",
    fontSize: 14,
    fontFamily: "DM Sans, sans-serif",
    transition: "all 0.12s",
  },
  deleteBtn: {
    background: "rgba(192,32,42,0.1)",
    border: "1px solid rgba(192,32,42,0.25)",
    borderRadius: 6,
    padding: "4px 10px",
    color: "#E8474F",
    cursor: "pointer",
    fontSize: 13,
    fontFamily: "DM Sans, sans-serif",
    transition: "all 0.12s",
  },
  footer: {
    fontSize: 12,
    color: "var(--text-dim, #4A4643)",
    textAlign: "right",
  },
};