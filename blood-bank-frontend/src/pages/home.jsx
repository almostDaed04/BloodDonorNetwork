import { useState, useEffect } from "react";

const API_URL = "http://localhost:5000/api";

// No MOCK data anymore

// ── Small reusable components ───────────────────────────────────────────────
function StatCard({ label, value, sub, accentColor, icon }) {
  return (
    <div style={{ ...S.statCard, borderColor: `${accentColor}28` }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <div>
          <div style={S.statLabel}>{label}</div>
          <div style={{ ...S.statValue, color: accentColor }}>{value ?? "—"}</div>
          {sub && <div style={S.statSub}>{sub}</div>}
        </div>
        <div style={{ ...S.statIconBox, background: `${accentColor}12` }}>
          <span style={{ fontSize: 18 }}>{icon}</span>
        </div>
      </div>
    </div>
  );
}

function timeAgo(ts) {
  if (!ts) return "—";
  const diff = (Date.now() - new Date(ts)) / 1000;
  if (diff < 60) return "just now";
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return `${Math.floor(diff / 86400)}d ago`;
}

// ── Page ────────────────────────────────────────────────────────────────────
export default function Home() {
  const [stats, setStats] = useState({});
  const [inventory, setInventory] = useState([]);
  const [urgent, setUrgent] = useState([]);
  const [topDonors, setTopDonors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch(`${API_URL}/dashboard/stats`).then(async r => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => ({})),
      fetch(`${API_URL}/dashboard/inventory-by-type`).then(async r => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => []),
      fetch(`${API_URL}/dashboard/urgent-requests`).then(async r => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => []),
      fetch(`${API_URL}/dashboard/top-donors`).then(async r => { if (!r.ok) throw new Error(); return r.json(); }).catch(() => []),
    ]).then(([s, inv, urg, top]) => {
      setStats(s || {});
      setInventory(Array.isArray(inv) ? inv : []);
      setUrgent(Array.isArray(urg) ? urg : []);
      setTopDonors(Array.isArray(top) ? top : []);
      setLoading(false);
    });
  }, []);

  const maxUnits = Math.max(...inventory.map(i => i.units), 1);

  return (

    <div style={S.page}>

      <div style={S.header}>
        <div>
          <h1 style={S.pageTitle}>Dashboard</h1>
          <p style={S.pageSub}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
        {loading && <span style={S.loadingPill}>Syncing…</span>}
      </div>

      {/* ── Stats row ── */}
      <div style={{ ...S.statsGrid, color: "#a770b4" }}>
        <StatCard label="Total Donors" value={stats.total_donors?.toLocaleString("en-IN")} sub="Registered profiles" icon="♥" accentColor="#C0202A" />
        <StatCard label="Donations This Month" value={stats.donations_this_month} sub="Accepted donations" icon="⊕" accentColor="#2DBD7E" />
        <StatCard label="Pending Requests" value={stats.pending_requests} sub={`${stats.critical_requests ?? 0} critical`} icon="⚡" accentColor="#F0A500" />
        <StatCard label="Units Available" value={stats.units_available?.toLocaleString("en-IN")} sub={`Across ${stats.blood_banks ?? "—"} banks`} icon="◈" accentColor="#4A9EE8" />
      </div>

      {/* ── Main grid ── */}
      <div style={S.mainGrid}>
        {/* Blood Inventory */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <h2 style={S.cardTitle}>Blood Inventory</h2>
            <span style={S.cardSub}>Available units by type</span>
          </div>
          <div style={S.inventoryList}>
            {inventory.map(item => (
              <div key={item.blood_type} style={S.inventoryRow}>
                <span className="blood-chip blood-chip-sm">{item.blood_type}</span>
                <div style={S.barTrack}>
                  <div style={{
                    ...S.barFill,
                    width: `${(item.units / maxUnits) * 100}%`,
                    background: item.low
                      ? "linear-gradient(90deg, #8B0000, #C0202A)"
                      : "linear-gradient(90deg, #1a5c38, #2DBD7E)",
                  }} />
                </div>

              </div>
            ))}
          </div>
        </div>

        {/* Urgent Requests */}
        <div style={S.card}>
          <div style={S.cardHead}>
            <h2 style={S.cardTitle}>Urgent Requests</h2>
            <span style={S.cardSub}>{urgent.length} active</span>
          </div>
          {urgent.length === 0 ? (
            <div style={S.emptyState}>No urgent requests right now ✓</div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {urgent.map(req => (
                <div
                  key={req.request_id}
                  style={{
                    ...S.urgentCard,
                    borderColor: req.urgency === "Critical"
                      ? "rgba(192,32,42,0.5)"
                      : "rgba(240,165,0,0.35)",
                    color: "white"
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div style={S.urgentHospital}>{req.hospital_name ?? `Hospital #${req.hospital_id}`}</div>
                    <span className={req.urgency === "Critical" ? "badge badge-critical" : "badge badge-urgent"}>
                      {req.urgency}
                    </span>
                  </div>
                  <div style={S.urgentBody}>
                    <span className="blood-chip blood-chip-sm">{req.blood_type}</span>
                    <span style={{ ...S.urgentUnits, color: "white" }}>{req.units_needed} unit{req.units_needed !== 1 ? "s" : ""} needed</span>
                    <span style={{ ...S.urgentTime, color: "#ae7337" }}>{timeAgo(req.requested_at)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Donors */}
      <div style={S.card}>
        <div style={S.cardHead}>
          <h2 style={S.cardTitle}>Top Donors</h2>
          <span style={S.cardSub}>Most engaged community members</span>
        </div>
        {topDonors.length === 0 ? (
          <div style={S.emptyState}>No donors data available.</div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={S.table}>
              <thead>
                <tr>
                  <th style={S.th}>Rank</th>
                  <th style={S.th}>Donor</th>
                  <th style={S.th}>Total Donations</th>
                </tr>
              </thead>
              <tbody>
                {topDonors.map((td, idx) => (
                  <tr key={td.donor_id} style={S.tr}>
                    <td style={{ ...S.td, width: 60 }}>
                      <span style={{
                        ...S.rank,
                        background: idx === 0 ? "rgba(240, 165, 0, 0.2)" : "rgba(255,255,255,0.05)",
                        color: idx === 0 ? "#F0A500" : "var(--text-dim, #4A4643)"
                      }}>
                        #{idx + 1}
                      </span>
                    </td>
                    <td style={S.td}>
                      <div style={S.donorCell}>
                        <div style={S.avatar}>
                          {(td.full_name ?? "D").charAt(0).toUpperCase()}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500, fontSize: 13, color: "white" }}>{td.full_name}</div>
                          <div style={{ fontSize: 11, color: "var(--text-dim, #4A4643)" }}>ID #{td.donor_id} • <span className="blood-chip text-sm">{td.blood_type}</span></div>
                        </div>
                      </div>
                    </td>
                    <td style={S.td}>
                      <div style={S.donationCount}>{td.total_donations}</div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* ── Compatibility reference ── */}
      <div style={S.card}>
        <div style={S.cardHead}>
          <h2 style={S.cardTitle}>Blood Type Compatibility</h2>
          <span style={S.cardSub}>Who can donate to whom</span>
        </div>
        <div style={{ ...S.compatGrid, color: "#baca82" }}>
          {[
            { type: "O-", label: "Universal Donor", canGiveTo: "Everyone", canReceive: "O− only", note: "donor" },
            { type: "AB+", label: "Universal Recipient", canGiveTo: "AB+ only", canReceive: "All types", note: "recipient" },
            { type: "O+", label: "", canGiveTo: "O+, A+, B+, AB+", canReceive: "O+, O−", note: "" },
            { type: "A+", label: "", canGiveTo: "A+, AB+", canReceive: "A+, A−, O+, O−", note: "" },
            { type: "A-", label: "", canGiveTo: "A+, A−, AB+, AB−", canReceive: "A−, O−", note: "" },
            { type: "B+", label: "", canGiveTo: "B+, AB+", canReceive: "B+, B−, O+, O−", note: "" },
            { type: "B-", label: "", canGiveTo: "B+, B−, AB+, AB−", canReceive: "B−, O−", note: "" },
            { type: "AB-", label: "", canGiveTo: "AB+, AB−", canReceive: "AB−, A−, B−, O−", note: "" },
          ].map(bt => (
            <div key={bt.type} style={{
              ...S.compatCard,
              borderColor: bt.note === "donor" ? "rgba(45,189,126,0.3)" :
                bt.note === "recipient" ? "rgba(192,32,42,0.3)" :
                  "rgba(255,255,255,0.06)",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                <span className="blood-chip">{bt.type}</span>
                {bt.label && (
                  <span style={{
                    fontSize: 10,
                    fontWeight: 700,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: bt.note === "donor" ? "#2DBD7E" : "#E8474F",
                  }}>
                    {bt.label}
                  </span>
                )}
              </div>
              <div style={{ ...S.compatRow }}>
                <span style={{ ...S.compatKey, color: "#71bebc" }}>Gives to</span>
                <span style={{ ...S.compatVal, color: "#cfe40c" }}>{bt.canGiveTo}</span>
              </div>
              <div style={S.compatRow}>
                <span style={{ ...S.compatKey, color: "#71bebc" }}>Receives</span>
                <span style={{ ...S.compatVal, color: "#cfe40c" }}>{bt.canReceive}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Styles ──────────────────────────────────────────────────────────────────
const S = {
  page: { display: "flex", flexDirection: "column", gap: 24 },
  header: { display: "flex", justifyContent: "space-between", alignItems: "flex-start" },
  pageTitle: { fontFamily: "Syne, sans-serif", fontSize: 26, fontWeight: 800, color: "var(--text, #ebeaef)", letterSpacing: "-0.02em" },
  pageSub: { fontSize: 13, color: "var(--text-muted, #7A7672)", marginTop: 3 },
  loadingPill: { fontSize: 12, color: "var(--text-muted, #7A7672)", background: "var(--surface-3, #1E1E1E)", padding: "5px 12px", borderRadius: 20, border: "1px solid rgba(255,255,255,0.07)" },

  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 14 },
  statCard: { background: "var(--surface-2, #161616)", border: "1px solid", borderRadius: 12, padding: 18 },
  statLabel: { fontSize: 11, fontWeight: 600, color: "#b2b9d7", textTransform: "uppercase", letterSpacing: "0.07em", marginBottom: 6 },
  statValue: { fontFamily: "Syne, sans-serif", fontSize: 28, fontWeight: 800, lineHeight: 1 },
  statSub: { fontSize: 11, color: "var(--text-muted, #cec2b7)", marginTop: 4 },
  statIconBox: { width: 38, height: 38, borderRadius: 10, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 },

  mainGrid: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 },

  card: { background: "var(--surface-2, #161616)", border: "1px solid rgba(255,255,255,0.07)", borderRadius: 14, padding: 20 },
  cardHead: { display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 },
  cardTitle: { fontFamily: "Syne, sans-serif", fontSize: 16, fontWeight: 700, color: "var( #F2EEE9)" },
  cardSub: { fontSize: 12, color: "var(--text-dim, #cac59e)" },

  inventoryList: { display: "flex", flexDirection: "column", gap: 9 },
  inventoryRow: { display: "flex", alignItems: "center", gap: 10, color: "#ffffff" },
  barTrack: { flex: 1, height: 6, background: "var(--surface-4, #272727)", borderRadius: 3, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 3, transition: "width 0.4s ease" },
  inventoryCount: { fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14, minWidth: 42, textAlign: "right", display: "flex", alignItems: "center", gap: 4 },
  lowTag: { fontSize: 8, fontWeight: 800, letterSpacing: "0.08em", background: "rgb(237, 17, 31)", color: "#E8474F", padding: "1px 4px", borderRadius: 3 },

  urgentCard: { background: "var(--surface-3, #1E1E1E)", border: "1px solid", borderRadius: 10, padding: 12, display: "flex", flexDirection: "column", gap: 8 },
  urgentHospital: { fontSize: 13, fontWeight: 500, color: "var(--text, #F2EEE9)" },
  urgentBody: { display: "flex", alignItems: "center", gap: 8 },
  urgentUnits: { fontSize: 13, color: "var(--text-muted, #7A7672)", flex: 1 },
  urgentTime: { fontSize: 11, color: "var(--text-dim, #4A4643)" },

  emptyState: { textAlign: "center", padding: "32px 0", color: "var(--accent-green, #2DBD7E)", fontSize: 13 },

  table: { width: "100%", borderCollapse: "collapse" },
  th: { padding: "10px 12px", textAlign: "left", fontSize: 10, fontWeight: 600, color: "var(--text-dim, #4A4643)", letterSpacing: "0.07em", textTransform: "uppercase", borderBottom: "1px solid rgba(255,255,255,0.06)" },
  tr: { borderBottom: "1px solid rgba(255,255,255,0.04)" },
  td: { padding: "11px 12px", color: "var(--text, #F2EEE9)", verticalAlign: "middle" },
  rank: { width: 26, height: 26, borderRadius: "50%", display: "inline-flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 12 },
  avatar: { width: 30, height: 30, borderRadius: "50%", background: "rgba(192,32,42,0.15)", border: "1px solid rgba(192,32,42,0.3)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 12, color: "#E8474F", flexShrink: 0 },
  donationBar: { display: "flex", alignItems: "center", gap: 8 },
  donationBarFill: { height: 5, background: "linear-gradient(90deg, #8B0000, #C0202A)", borderRadius: 3, minWidth: 4, maxWidth: 120, transition: "width 0.4s" },
  donationCount: { fontFamily: "Syne, sans-serif", fontWeight: 700, fontSize: 14, color: "var(--blood-light, #E8474F)" },

  compatGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))", gap: 10 },
  compatCard: { background: "var(--surface-3, #1E1E1E)", border: "1px solid", borderRadius: 10, padding: 12 },
  compatRow: { display: "flex", justifyContent: "space-between", gap: 6, marginBottom: 4 },
  compatKey: { fontSize: 11, color: "var(--text-dim, #4A4643)", textTransform: "uppercase", letterSpacing: "0.05em" },
  compatVal: { fontSize: 11, color: "var(--text-muted, #7A7672)", textAlign: "right", lineHeight: 1.4 },
};