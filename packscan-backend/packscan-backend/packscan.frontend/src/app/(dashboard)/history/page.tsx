"use client";

import { useState, useEffect } from "react";
import { format } from "date-fns";
import { Download, ChevronRight, Search, CheckCircle, XCircle, Loader } from "lucide-react";
import clsx from "clsx";

interface ScanRecord {
  id: string;
  createdAt: string;
  fileName?: string;
  status: "COMPLETE" | "FAILED" | "PROCESSING" | "PENDING";
  confidence?: number;
  fields: string[];
  result?: Record<string, unknown>;
  durationMs?: number;
}

export default function HistoryPage() {
  const [scans, setScans] = useState<ScanRecord[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ScanRecord | null>(null);
  const [search, setSearch] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch(`/api/scans?page=${page}`)
      .then((r) => r.json())
      .then((d) => { setScans(d.scans ?? []); setTotal(d.total); setPages(d.pages); })
      .finally(() => setLoading(false));
  }, [page]);

  const filtered = scans.filter((s) =>
    !search || (s.fileName ?? "").toLowerCase().includes(search.toLowerCase())
  );

  function downloadJson(scan: ScanRecord) {
    const blob = new Blob([JSON.stringify(scan.result, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `scan-${scan.id}.json`;
    a.click();
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-8">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Scan history</h1>
          <p className="text-slate-500 text-sm mt-1">{total} total scans</p>
        </div>
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by filename…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9 pr-4 py-2 text-sm rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#7ee8a2]/40"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Table */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
            {loading ? (
              <div className="flex items-center justify-center py-20 text-slate-400">
                <Loader className="w-5 h-5 animate-spin" />
              </div>
            ) : filtered.length === 0 ? (
              <div className="py-20 text-center text-slate-400 text-sm">
                No scans yet.{" "}
                <a href="/scan" className="text-[#0f1117] underline">Run your first scan</a>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {filtered.map((scan) => (
                  <li key={scan.id}>
                    <button
                      onClick={() => setSelected(scan)}
                      className={clsx(
                        "w-full text-left px-4 py-3.5 flex items-center gap-3 hover:bg-slate-50 transition-colors",
                        selected?.id === scan.id && "bg-slate-50"
                      )}
                    >
                      {scan.status === "COMPLETE" ? (
                        <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                      ) : scan.status === "FAILED" ? (
                        <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                      ) : (
                        <Loader className="w-4 h-4 text-slate-400 flex-shrink-0 animate-spin" />
                      )}
                      <div className="flex-1 overflow-hidden">
                        <p className="text-sm font-medium text-slate-800 truncate">
                          {scan.fileName ?? `Scan ${scan.id.slice(-6)}`}
                        </p>
                        <p className="text-xs text-slate-400">
                          {format(new Date(scan.createdAt), "MMM d, yyyy · h:mm a")}
                        </p>
                      </div>
                      {scan.confidence !== null && scan.confidence !== undefined && (
                        <span className="text-xs text-slate-400 flex-shrink-0">
                          {Math.round(scan.confidence * 100)}%
                        </span>
                      )}
                      <ChevronRight className="w-3.5 h-3.5 text-slate-300 flex-shrink-0" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Pagination */}
          {pages > 1 && (
            <div className="flex items-center justify-between mt-4 text-sm">
              <button
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
              >
                Previous
              </button>
              <span className="text-slate-400">Page {page} of {pages}</span>
              <button
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
                disabled={page === pages}
                className="px-3 py-1.5 rounded-lg border border-slate-200 text-slate-600 disabled:opacity-40"
              >
                Next
              </button>
            </div>
          )}
        </div>

        {/* Detail panel */}
        <div className="lg:col-span-3">
          {selected ? (
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden sticky top-6">
              <div className="flex items-center justify-between px-5 py-4 border-b border-slate-100">
                <div>
                  <p className="text-sm font-medium text-slate-800">
                    {selected.fileName ?? `Scan ${selected.id.slice(-6)}`}
                  </p>
                  <p className="text-xs text-slate-400">
                    {format(new Date(selected.createdAt), "PPpp")}
                    {selected.durationMs && ` · ${(selected.durationMs / 1000).toFixed(1)}s`}
                  </p>
                </div>
                {selected.result && (
                  <button
                    onClick={() => downloadJson(selected)}
                    className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs text-slate-600 hover:bg-slate-50"
                  >
                    <Download className="w-3.5 h-3.5" />
                    Download JSON
                  </button>
                )}
              </div>
              {selected.result ? (
                <pre className="bg-[#0f1117] text-slate-300 font-mono text-xs p-5 overflow-auto max-h-[60vh] leading-relaxed">
                  {JSON.stringify(selected.result, null, 2)}
                </pre>
              ) : (
                <div className="py-12 text-center text-slate-400 text-sm">No data available</div>
              )}
            </div>
          ) : (
            <div className="h-full rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center p-10 text-center">
              <div>
                <p className="text-sm text-slate-500">Select a scan to view its data</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
