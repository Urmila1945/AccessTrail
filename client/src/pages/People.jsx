import { useEffect, useMemo, useState } from "react";
import { getUsers, createUser, updateUser } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import LeavingBadge from "../components/LeavingBadge.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

const STATUS_STYLE = {
  active:      { bg: "var(--color-green-light)", border: "var(--color-green-border)", color: "var(--color-green)" },
  offboarding: { bg: "var(--color-red-light)",   border: "var(--color-red-border)",   color: "var(--color-red)" },
  offboarded:  { bg: "var(--color-slate-light)", border: "var(--color-slate-border)", color: "var(--color-slate-badge)" },
};

const EMPTY_FORM = { name: "", email: "", password: "", role: "employee", department: "" };

export default function People() {
  const { user: currentUser } = useAuth();
  const { toast } = useToast();

  const [users, setUsers] = useState(null);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");

  const load = () => getUsers().then((r) => setUsers(r.data.data || []));
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => {
    if (!users) return [];
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (statusFilter !== "all" && u.status !== statusFilter) return false;
      if (q) {
        const hay = `${u.name || ""} ${u.email || ""} ${u.department || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [users, search, roleFilter, statusFilter]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setFormError("");
    if (form.password.length < 8) {
      return setFormError("Password must be at least 8 characters.");
    }
    setSaving(true);
    try {
      await createUser({
        ...form,
        email: form.email.trim().toLowerCase(),
        department: form.department.trim() || undefined,
      });
      toast(`Added ${form.name} as ${form.role}.`);
      setForm(EMPTY_FORM);
      setShowAdd(false);
      load();
    } catch (err) {
      setFormError(err.response?.data?.error?.message || "Could not create user.");
    } finally {
      setSaving(false);
    }
  };

  const handleRoleChange = async (target, newRole) => {
    if (newRole === target.role) return;
    try {
      await updateUser(target._id, { role: newRole });
      toast(`Updated ${target.name}'s role to ${newRole}.`);
      load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not change role.", "error");
    }
  };

  if (!users) return <Loader />;

  return (
    <div className="page-container" style={{ maxWidth: 1120, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="People"
        subtitle={`${users.length} member${users.length !== 1 ? "s" : ""}. Add accounts and manage roles.`}
        action={
          <Btn onClick={() => { setShowAdd(!showAdd); setFormError(""); }}>
            {showAdd ? "Close form" : "Add person"}
          </Btn>
        }
      />

      {showAdd && (
        <Card style={{ padding: "24px", marginBottom: 22 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 14px" }}>
            Add a new person
          </h2>

          {formError && (
            <div
              role="alert"
              style={{
                marginBottom: 14,
                padding: "10px 12px",
                borderRadius: 10,
                background: "var(--color-red-light)",
                border: "1px solid var(--color-red-border)",
                color: "var(--color-red)",
                fontSize: 13,
              }}
            >
              {formError}
            </div>
          )}

          <form
            onSubmit={handleCreate}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(190px, 1fr))",
              gap: 12,
              alignItems: "end",
            }}
          >
            <div>
              <label htmlFor="u-name" className="at-label">Full name</label>
              <input
                id="u-name"
                className="at-input"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Asha Verma"
              />
            </div>
            <div>
              <label htmlFor="u-email" className="at-label">Email</label>
              <input
                id="u-email"
                className="at-input"
                type="email"
                required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="asha@accesstrail.dev"
              />
            </div>
            <div>
              <label htmlFor="u-pw" className="at-label">Temporary password</label>
              <input
                id="u-pw"
                className="at-input"
                type="password"
                required
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="Min 8 characters"
              />
            </div>
            <div>
              <label htmlFor="u-dept" className="at-label">Department</label>
              <input
                id="u-dept"
                className="at-input"
                value={form.department}
                onChange={(e) => setForm({ ...form, department: e.target.value })}
                placeholder="Engineering"
              />
            </div>
            <div>
              <label htmlFor="u-role" className="at-label">Role</label>
              <select
                id="u-role"
                className="at-input"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="employee">Employee</option>
                <option value="owner">Tool owner</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <Btn type="submit" disabled={saving}>
              {saving ? "Creating…" : "Create account"}
            </Btn>
          </form>
        </Card>
      )}

      {/* Search & filters */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginBottom: 18 }}>
        <input
          type="search"
          className="at-input"
          placeholder="Search by name, email, or department…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          aria-label="Search people"
          style={{ maxWidth: 300, padding: "9px 13px", fontSize: 13 }}
        />
        <select
          className="at-input"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          aria-label="Filter by role"
          style={{ maxWidth: 160, padding: "9px 13px", fontSize: 13 }}
        >
          <option value="all">All roles</option>
          <option value="admin">Admin</option>
          <option value="owner">Owner</option>
          <option value="employee">Employee</option>
        </select>
        <select
          className="at-input"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          aria-label="Filter by status"
          style={{ maxWidth: 170, padding: "9px 13px", fontSize: 13 }}
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="offboarding">Offboarding</option>
          <option value="offboarded">Offboarded</option>
        </select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState message="No people match your filters. Clear filters to view everyone." />
      ) : (
        <Card>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Role</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const isSelf = Boolean(u?._id && currentUser?._id) && String(u._id) === String(currentUser._id);
                  const isOffboarded = u.status === "offboarded";
                  const st = STATUS_STYLE[u.status] || STATUS_STYLE.active;
                  return (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                          <span style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14 }}>
                            {u.name}
                          </span>
                          {isSelf && (
                            <span style={{ fontSize: 12, color: "var(--color-text-muted)", marginLeft: 6 }}>
                              (you)
                            </span>
                          )}
                          {u.status === "offboarding" && <LeavingBadge />}
                        </div>
                      </td>
                      <td style={{ fontSize: 13, color: "var(--color-text-secondary)" }}>{u.email}</td>
                      <td style={{ fontSize: 13, color: "var(--color-text-muted)" }}>{u.department || "—"}</td>
                      <td>
                        <select
                          aria-label={`Role for ${u.name}`}
                          className="at-input"
                          disabled={isSelf || isOffboarded}
                          title={
                            isSelf
                              ? "You cannot change your own role"
                              : isOffboarded
                                ? "Offboarded accounts cannot be edited"
                                : "Change role"
                          }
                          value={u.role}
                          onChange={(e) => handleRoleChange(u, e.target.value)}
                          style={{
                            maxWidth: 140,
                            padding: "6px 10px",
                            fontSize: 12.5,
                            opacity: isSelf || isOffboarded ? 0.65 : 1,
                          }}
                        >
                          <option value="employee">Employee</option>
                          <option value="owner">Owner</option>
                          <option value="admin">Admin</option>
                        </select>
                      </td>
                      <td>
                        <span
                          style={{
                            display: "inline-flex",
                            alignItems: "center",
                            padding: "2px 8px",
                            borderRadius: 3,
                            fontSize: 12,
                            fontWeight: 500,
                            textTransform: "capitalize",
                            background: st.bg,
                            border: `1px solid ${st.border}`,
                            color: st.color,
                          }}
                        >
                          {u.status}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}

