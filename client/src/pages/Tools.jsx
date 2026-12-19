import { useEffect, useMemo, useState } from "react";
import { getTools, getUsers, createTool, updateTool } from "../api/endpoints.js";
import { useAuth } from "../context/AuthContext.jsx";
import { useToast } from "../context/ToastContext.jsx";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";
import PageHeader from "../components/PageHeader.jsx";
import Card from "../components/Card.jsx";
import Btn from "../components/Btn.jsx";

export default function Tools() {
  const { user } = useAuth();
  const { toast } = useToast();
  const isAdmin = user?.role === "admin";

  const [tools, setTools] = useState(null);
  const [owners, setOwners] = useState([]);
  const [search, setSearch] = useState("");
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({ name: "", description: "", owner: "" });
  const [saving, setSaving] = useState(false);

  const load = () => {
    getTools().then((r) => setTools(r.data.data || []));
    if (isAdmin) {
      getUsers().then((r) =>
        setOwners((r.data.data || []).filter((u) => u.role === "owner" && u.status !== "offboarded"))
      );
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const filtered = useMemo(() => {
    if (!tools) return [];
    const q = search.trim().toLowerCase();
    if (!q) return tools;
    return tools.filter(
      (t) =>
        (t.name || "").toLowerCase().includes(q) ||
        (t.description || "").toLowerCase().includes(q) ||
        (t.owner?.name || "").toLowerCase().includes(q)
    );
  }, [tools, search]);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      await createTool(form);
      toast(`Added tool "${form.name}".`);
      setForm({ name: "", description: "", owner: "" });
      setShowAdd(false);
      load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not create tool.", "error");
    } finally {
      setSaving(false);
    }
  };

  const handleReassign = async (toolId, ownerId) => {
    try {
      await updateTool(toolId, { owner: ownerId });
      toast("Tool owner updated.");
      load();
    } catch (err) {
      toast(err.response?.data?.error?.message || "Could not update tool owner.", "error");
    }
  };

  if (!tools) return <Loader />;

  return (
    <div className="page-container" style={{ maxWidth: 1120, margin: "0 auto", padding: "32px 40px" }}>
      <PageHeader
        title="Tools"
        subtitle={`${tools.length} tool${tools.length !== 1 ? "s" : ""} tracked in the directory.`}
        action={
          isAdmin && (
            <Btn onClick={() => setShowAdd(!showAdd)}>
              {showAdd ? "Close form" : "Add tool"}
            </Btn>
          )
        }
      />

      {isAdmin && showAdd && (
        <Card style={{ padding: "22px 24px", marginBottom: 22 }}>
          <h2 style={{ fontSize: 15, fontWeight: 600, color: "var(--color-text-primary)", margin: "0 0 14px" }}>
            Register a new tool
          </h2>
          <form
            onSubmit={handleCreate}
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 12,
              alignItems: "end",
            }}
          >
            <div>
              <label htmlFor="tool-name" className="at-label">Tool name</label>
              <input
                id="tool-name"
                className="at-input"
                required
                minLength={2}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g. Jira Cloud"
              />
            </div>
            <div>
              <label htmlFor="tool-desc" className="at-label">Description</label>
              <input
                id="tool-desc"
                className="at-input"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="What this tool is used for"
              />
            </div>
            <div>
              <label htmlFor="tool-owner" className="at-label">Owner</label>
              <select
                id="tool-owner"
                className="at-input"
                required
                value={form.owner}
                onChange={(e) => setForm({ ...form, owner: e.target.value })}
              >
                <option value="">Choose an owner…</option>
                {owners.map((o) => (
                  <option key={o._id} value={o._id}>{o.name}</option>
                ))}
              </select>
            </div>
            <Btn type="submit" disabled={saving}>
              {saving ? "Adding…" : "Save tool"}
            </Btn>
          </form>
        </Card>
      )}

      {tools.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <input
            type="search"
            className="at-input"
            placeholder="Search tools or owners…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search tools"
            style={{ maxWidth: 320, padding: "9px 13px", fontSize: 13 }}
          />
        </div>
      )}

      {tools.length === 0 ? (
        <EmptyState
          message={
            isAdmin
              ? "No tools registered yet. Click “Add tool” above to create your first tool."
              : "No tools have been registered yet. Ask an admin to add tools."
          }
        />
      ) : filtered.length === 0 ? (
        <EmptyState message="No tools match your search. Clear the search box to see everything." />
      ) : (
        <Card>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Tool</th>
                  <th>Description</th>
                  <th>Owner</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((tool) => (
                  <tr key={tool._id}>
                    <td style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 14, whiteSpace: "nowrap" }}>
                      {tool.name}
                    </td>
                    <td style={{ fontSize: 13, color: "var(--color-text-secondary)", maxWidth: 380 }}>
                      {tool.description || "—"}
                    </td>
                    <td>
                      {isAdmin && owners.length > 0 ? (
                        <select
                          aria-label={`Owner for ${tool.name}`}
                          className="at-input"
                          value={tool.owner?._id || ""}
                          onChange={(e) => handleReassign(tool._id, e.target.value)}
                          style={{ maxWidth: 220, padding: "6px 10px", fontSize: 12.5 }}
                        >
                          {owners.map((o) => (
                            <option key={o._id} value={o._id}>{o.name}</option>
                          ))}
                        </select>
                      ) : (
                        <span style={{ fontWeight: 500, color: "var(--color-text-primary)", fontSize: 13 }}>
                          {tool.owner?.name || "Unassigned"}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
