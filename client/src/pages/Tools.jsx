import { useEffect, useState } from "react";
import { getTools } from "../api/endpoints.js";
import Loader from "../components/Loader.jsx";
import EmptyState from "../components/EmptyState.jsx";

const CATEGORY_ICON = {
  repo: "🗂️", database: "🗄️", chat: "💬", cloud: "☁️", design: "🎨", other: "🔧",
};

export default function Tools() {
  const [tools, setTools] = useState(null);

  useEffect(() => { getTools().then((r) => setTools(r.data.data)); }, []);

  if (!tools) return <Loader />;

  return (
    <div className="mx-auto max-w-7xl px-6 py-8">
      <h1 className="text-xl font-semibold text-slate-900">Tool Directory</h1>
      <p className="mt-1 text-sm text-slate-500">{tools.length} tools available</p>
      {tools.length === 0 ? (
        <EmptyState message="No tools have been added yet." />
      ) : (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tools.map((tool) => (
            <div
              key={tool._id}
              className="rounded-xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:shadow-md"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl">{CATEGORY_ICON[tool.category] || "🔧"}</span>
                <div>
                  <p className="font-semibold text-slate-900">{tool.name}</p>
                  <p className="text-xs capitalize text-slate-400">{tool.category}</p>
                </div>
              </div>
              {tool.description && (
                <p className="mt-3 text-sm text-slate-500 line-clamp-2">{tool.description}</p>
              )}
              <p className="mt-3 text-xs text-slate-400">
                Owner: <span className="font-medium text-slate-600">{tool.ownerUser?.name}</span>
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
