"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, Scan, Copy, Check, AlertCircle, ExternalLink, X } from "lucide-react";
import clsx from "clsx";
import { SCAN_FIELDS } from "@/types";
import type { ScanResult, ScanField } from "@/types";

interface Props {
  scansUsed: number;
  scansLimit: number | null;
  planName: string;
}

const DEFAULT_FIELDS: ScanField[] = [
  "product_name", "brand", "category", "price",
  "weight_volume", "ingredients", "allergens", "barcode",
  "country_of_origin", "certifications",
];

export default function ScanClient({ scansUsed, scansLimit, planName }: Props) {
  const [fields, setFields] = useState<ScanField[]>(DEFAULT_FIELDS);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageBase64, setImageBase64] = useState<string | null>(null);
  const [imageUrl, setImageUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ScanResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [durationMs, setDurationMs] = useState<number | null>(null);

  const onDrop = useCallback((files: File[]) => {
    const file = files[0];
    if (!file) return;
    setImageFile(file);
    setResult(null);
    setError(null);
    const reader = new FileReader();
    reader.onload = (e) => {
      const dataUrl = e.target?.result as string;
      setImagePreview(dataUrl);
      setImageBase64(dataUrl.split(",")[1]);
    };
    reader.readAsDataURL(file);
  }, []);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "image/*": [".jpg", ".jpeg", ".png", ".webp"] },
    maxFiles: 1,
    maxSize: 10 * 1024 * 1024,
  });

  function toggleField(key: ScanField) {
    setFields((f) => f.includes(key) ? f.filter((x) => x !== key) : [...f, key]);
  }

  function clearImage() {
    setImageFile(null);
    setImagePreview(null);
    setImageBase64(null);
    setResult(null);
    setError(null);
  }

  async function handleScan() {
    if (!imageBase64 && !imageUrl) return;
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64,
          imageMime: imageFile?.type ?? "image/jpeg",
          imageUrl: imageBase64 ? undefined : imageUrl,
          fileName: imageFile?.name,
          fields,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Scan failed");
      setResult(data.result);
      setDurationMs(data.durationMs);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function copyJson() {
    if (!result) return;
    const { confidence, notes, ...rest } = result;
    void confidence; void notes;
    navigator.clipboard.writeText(JSON.stringify(rest, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const atLimit = scansLimit !== null && scansUsed >= scansLimit;
  const canScan = (!!imageBase64 || !!imageUrl) && fields.length > 0 && !loading && !atLimit;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* Left: image + fields */}
      <div className="space-y-5">
        {/* Upload zone */}
        {imagePreview ? (
          <div className="relative rounded-xl overflow-hidden border border-slate-200 bg-white">
            <img src={imagePreview} alt="Product" className="w-full max-h-72 object-contain p-4" />
            <button
              onClick={clearImage}
              className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-900/70 text-white flex items-center justify-center hover:bg-slate-900 transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          <div
            {...getRootProps()}
            className={clsx(
              "border-2 border-dashed rounded-xl p-10 text-center cursor-pointer transition-colors",
              isDragActive
                ? "border-[#7ee8a2] bg-[#f0fff7]"
                : "border-slate-200 bg-white hover:border-slate-300"
            )}
          >
            <input {...getInputProps()} />
            <Upload className="w-8 h-8 text-slate-300 mx-auto mb-3" />
            <p className="text-sm text-slate-600 font-medium">Drop a product image here</p>
            <p className="text-xs text-slate-400 mt-1">or click to browse — JPG, PNG, WEBP up to 10MB</p>
          </div>
        )}

        {/* URL input */}
        {!imagePreview && (
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Or paste an image URL…"
              value={imageUrl}
              onChange={(e) => { setImageUrl(e.target.value); setResult(null); setError(null); }}
              className="flex-1 text-sm px-3 py-2.5 rounded-xl border border-slate-200 bg-white focus:outline-none focus:ring-2 focus:ring-[#7ee8a2]/50 focus:border-[#7ee8a2]"
            />
            {imageUrl && (
              <button
                onClick={() => setImagePreview(imageUrl)}
                className="px-3 py-2.5 rounded-xl border border-slate-200 bg-white text-sm text-slate-600 hover:bg-slate-50"
              >
                Preview
              </button>
            )}
          </div>
        )}

        {/* Field selector */}
        <div>
          <p className="text-xs font-medium text-slate-500 uppercase tracking-wide mb-2">Fields to extract</p>
          <div className="flex flex-wrap gap-1.5">
            {SCAN_FIELDS.map(({ key, label }) => (
              <button
                key={key}
                onClick={() => toggleField(key as ScanField)}
                className={clsx(
                  "px-3 py-1.5 rounded-full text-xs font-medium border transition-colors",
                  fields.includes(key as ScanField)
                    ? "bg-[#0f1117] text-[#7ee8a2] border-[#0f1117]"
                    : "bg-white text-slate-500 border-slate-200 hover:border-slate-400"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Scan button */}
        {atLimit && (
          <div className="flex items-center gap-2 text-sm text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-4 py-3">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            Monthly limit reached on {planName} plan.{" "}
            <a href="/billing" className="underline font-medium">Upgrade</a>
          </div>
        )}

        <button
          onClick={handleScan}
          disabled={!canScan}
          className={clsx(
            "w-full py-3 rounded-xl text-sm font-medium flex items-center justify-center gap-2 transition-all",
            canScan
              ? "bg-[#0f1117] text-[#7ee8a2] hover:opacity-90"
              : "bg-slate-100 text-slate-400 cursor-not-allowed"
          )}
        >
          {loading ? (
            <>
              <span className="inline-flex gap-1">
                {[0,1,2].map(i => (
                  <span key={i} className="w-1.5 h-1.5 rounded-full bg-[#7ee8a2] animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </span>
              Extracting data…
            </>
          ) : (
            <>
              <Scan className="w-4 h-4" />
              Scan product
            </>
          )}
        </button>
      </div>

      {/* Right: result */}
      <div>
        {error && (
          <div className="flex items-start gap-3 bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700">
            <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
            {error}
          </div>
        )}

        {!result && !error && !loading && (
          <div className="h-full rounded-xl border-2 border-dashed border-slate-200 flex items-center justify-center p-10 text-center">
            <div>
              <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center mx-auto mb-3">
                <Scan className="w-5 h-5 text-slate-400" />
              </div>
              <p className="text-sm text-slate-500">Results will appear here</p>
              <p className="text-xs text-slate-400 mt-1">Upload an image and hit Scan</p>
            </div>
          </div>
        )}

        {result && (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            {/* Result header */}
            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <span className="text-xs font-medium text-slate-500 uppercase tracking-wide">Extracted data</span>
                {durationMs && (
                  <span className="text-xs text-slate-400">{(durationMs / 1000).toFixed(1)}s</span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {/* Confidence */}
                <div className="flex items-center gap-2">
                  <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-[#7ee8a2] rounded-full"
                      style={{ width: `${Math.round((result.confidence ?? 0) * 100)}%` }}
                    />
                  </div>
                  <span className="text-xs text-slate-500">{Math.round((result.confidence ?? 0) * 100)}%</span>
                </div>
                <button
                  onClick={copyJson}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  {copied ? "Copied" : "Copy JSON"}
                </button>
                <a
                  href="/history"
                  className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-500 hover:bg-slate-100 border border-slate-200 transition-colors"
                >
                  <ExternalLink className="w-3 h-3" />
                  History
                </a>
              </div>
            </div>

            {/* JSON output */}
            <pre className="bg-[#0f1117] text-slate-300 font-mono text-xs p-5 overflow-x-auto leading-relaxed max-h-[480px] overflow-y-auto">
              {syntaxHighlight(result)}
            </pre>

            {result.notes && (
              <div className="px-4 py-3 border-t border-slate-100 text-xs text-slate-400 italic">
                {result.notes}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function syntaxHighlight(obj: object): string {
  const { confidence, notes, ...rest } = obj as Record<string, unknown>;
  void confidence; void notes;
  return JSON.stringify(rest, null, 2)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}
