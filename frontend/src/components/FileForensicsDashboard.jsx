import React, { useState } from 'react';
import axios from 'axios';
import {
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  AlertCircle,
  UploadCloud,
  HardDrive,
  RefreshCw,
  Copy,
  Check,
  Lock,
  FileCode,
  Activity,
  Terminal,
  Database,
  CheckCircle2,
  XCircle
} from 'lucide-react';

export default function FileForensicsDashboard({ apiBase = 'http://127.0.0.1:8000', onScanComplete }) {
  const [file, setFile] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const validateAndSetFile = (selected) => {
    if (!selected) return;
    if (selected.size > 25 * 1024 * 1024) {
      setError('Defensive restriction: File exceeds maximum allowed size of 25MB.');
      return;
    }
    setFile(selected);
    setError(null);
    setResult(null);
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await axios.post(`${apiBase}/api/analyze-file`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setResult(res.data);
      if (onScanComplete) {
        onScanComplete({
          id: res.data.analysis_id,
          module: 'Digital File Forensics',
          target_name: res.data.filename,
          risk_level: res.data.risk_level,
          risk_score: res.data.risk_score,
          summary: `Verdict: ${res.data.verdict || res.data.risk_level} • Entropy: ${res.data.entropy?.overall ?? 'N/A'} • Magic: ${res.data.magic_signature}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        });
      }
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          'Failed to connect to backend forensics service. Ensure FastAPI server is running on port 8000.'
      );
    } finally {
      setAnalyzing(false);
    }
  };

  const copyText = (key, value) => {
    if (!value) return;
    navigator.clipboard.writeText(value);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey(null), 1800);
  };

  const score = result?.risk_score ?? 0;
  const verdict = result?.verdict || (score >= 61 ? 'High-Risk / Malicious Indicators' : score >= 26 ? 'Suspicious' : 'Safe / Low Risk');
  const isHigh = score >= 61;
  const isMed = score >= 26 && score < 61;

  const gaugeColor = isHigh ? '#f43f5e' : isMed ? '#f59e0b' : '#10b981';
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (score / 100) * circumference;

  const entropyVal = result?.entropy?.overall ?? 0;
  const entropyPct = Math.min(100, (entropyVal / 8.0) * 100);
  const thresholdPct = (7.2 / 8.0) * 100;

  const identity = result?.file_identity || {};
  const iocs = result?.extracted_iocs || {};
  const metaEntries = Object.entries(result?.metadata || {});
  const totalIocs =
    (iocs.ipv4_addresses?.length || 0) +
    (iocs.urls?.length || 0) +
    (iocs.base64_blobs?.length || 0) +
    (iocs.powershell_patterns?.length || 0) +
    (iocs.windows_apis?.length || 0);

  return (
    <div className="space-y-6">
      {/* Upload Card */}
      <div className="glass-panel-pro rounded-2xl p-6 relative overflow-hidden">
        <div className="absolute -top-24 -right-24 w-56 h-56 bg-violet-600/10 rounded-full blur-3xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div>
            <h3 className="font-semibold text-white text-base flex items-center gap-2">
              <HardDrive className="w-5 h-5 text-violet-400" />
              Static File Forensics & Risk Triage Engine
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Inspects magic-byte signatures, Shannon entropy, PDF/Office active scripts, PE headers, metadata, and embedded IOCs in memory.
            </p>
          </div>
          <span className="px-3 py-1 rounded-full text-[11px] font-mono font-semibold bg-emerald-950/80 text-emerald-300 border border-emerald-700/50 flex items-center gap-1.5 self-start sm:self-auto">
            <Lock className="w-3.5 h-3.5" />
            100% Static Analysis — Zero Execution
          </span>
        </div>

        {/* Drag-and-Drop Upload Zone */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={handleDrop}
          className={`mt-5 glass-dropzone rounded-2xl p-8 text-center cursor-pointer relative group overflow-hidden ${
            dragActive
              ? 'border-violet-400 bg-violet-950/35 scale-[1.01]'
              : ''
          }`}
        >
          <div className="pointer-events-none absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-violet-500/10 to-transparent animate-scan-beam" />
          <input
            type="file"
            onChange={handleFileChange}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          />
          <div className="w-14 h-14 rounded-2xl bg-violet-950/40 border border-violet-800/30 flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform">
            <UploadCloud className="w-7 h-7 text-violet-400" />
          </div>
          <p className="text-sm font-semibold text-slate-200">
            {file ? file.name : 'Drag & drop any file here, or click to browse'}
          </p>
          <p className="text-xs text-slate-400 mt-1 font-mono">
            {file
              ? `${(file.size / 1024).toFixed(1)} KB • Ready for zero-execution triage`
              : 'Supports EXE, DLL, PDF, DOCX/XLSM, ZIP, Images & Scripts • Max 25MB'}
          </p>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-950/50 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleAnalyze}
            disabled={!file || analyzing}
            className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <ShieldCheck className="w-4 h-4" />}
            {analyzing ? 'Running Static Triage...' : 'Execute Static Forensic Analysis'}
          </button>
        </div>
      </div>

      {/* Results Section */}
      {result && (
        <div className="space-y-6 animate-result-enter">
          {/* Top Summary Banner: Risk Gauge + Verdict + SHA-256 Copy */}
          <div className="glass-panel-pro rounded-2xl p-6 border-white/10">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
              <div className="flex items-center gap-5">
                {/* Radial Risk Gauge 0-100 */}
                <div className="relative w-24 h-24 flex-shrink-0 flex items-center justify-center">
                  <svg className="w-24 h-24 -rotate-90" viewBox="0 0 88 88">
                    <circle cx="44" cy="44" r={radius} stroke="#1e293b" strokeWidth="8" fill="none" />
                    <circle
                      cx="44"
                      cy="44"
                      r={radius}
                      stroke={gaugeColor}
                      strokeWidth="8"
                      strokeLinecap="round"
                      fill="none"
                      strokeDasharray={circumference}
                      strokeDashoffset={dashOffset}
                      className="transition-all duration-700"
                    />
                  </svg>
                  <div className="absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-xl font-black font-mono text-white">{score}</span>
                    <span className="text-[9px] font-mono text-slate-400 uppercase">/ 100</span>
                  </div>
                </div>

                <div>
                  <div className="flex flex-wrap items-center gap-2.5 mb-1.5">
                    <span className="text-[11px] font-mono text-violet-400">ID: #{result.analysis_id}</span>
                    <span
                      className={`px-3 py-0.5 rounded-full text-xs font-mono font-bold border flex items-center gap-1.5 ${
                        isHigh
                          ? 'bg-rose-950 text-rose-300 border-rose-700/60'
                          : isMed
                            ? 'bg-amber-950 text-amber-300 border-amber-700/60'
                            : 'bg-emerald-950 text-emerald-300 border-emerald-700/60'
                      }`}
                    >
                      {isHigh ? <ShieldAlert className="w-3.5 h-3.5" /> : isMed ? <AlertTriangle className="w-3.5 h-3.5" /> : <ShieldCheck className="w-3.5 h-3.5" />}
                      {verdict}
                    </span>
                  </div>
                  <h4 className="text-lg font-bold text-white break-all">{result.filename}</h4>
                  <p className="text-xs text-slate-400 font-mono mt-1">
                    {result.file_size_formatted} • {result.magic_signature}
                  </p>
                </div>
              </div>

              {/* Quick SHA-256 Copy Banner */}
              <div className="lg:w-[420px] p-3.5 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-violet-400 font-bold">
                    SHA-256 Digest
                  </span>
                  <button
                    onClick={() => copyText('sha256', result.sha256)}
                    className="px-2.5 py-1 rounded-lg bg-violet-950/60 hover:bg-violet-900/60 border border-violet-800/40 text-violet-300 text-[10px] font-mono flex items-center gap-1 transition-colors"
                  >
                    {copiedKey === 'sha256' ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                    {copiedKey === 'sha256' ? 'Copied' : 'Copy SHA-256'}
                  </button>
                </div>
                <p className="text-[11px] font-mono text-slate-300 break-all select-all">{result.sha256}</p>
                <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/60">
                  <span className="truncate max-w-[180px]" title={result.md5}>MD5: {result.md5}</span>
                  <span className="truncate max-w-[180px]" title={result.sha1}>SHA1: {result.sha1}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Evidence Breakdown Grid: Signature Check + Entropy Meter */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Card 1: Signature & Header Check */}
            <div className="glass-panel-pro glass-card-hover rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                  <FileCode className="w-4 h-4 text-violet-400" />
                  Signature & Header Check
                </h5>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border flex items-center gap-1 ${
                    identity.mismatch_status === 'FAIL'
                      ? 'bg-rose-950 text-rose-300 border-rose-800/50'
                      : 'bg-emerald-950 text-emerald-300 border-emerald-800/50'
                  }`}
                >
                  {identity.mismatch_status === 'FAIL' ? <XCircle className="w-3 h-3" /> : <CheckCircle2 className="w-3 h-3" />}
                  {identity.mismatch_status === 'FAIL' ? 'SPOOFING / MISMATCH' : 'HEADER VERIFIED'}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                <div className="p-3 rounded-xl bg-[#070A18] border border-slate-800/70">
                  <span className="text-[10px] text-slate-500 block">Claimed Extension</span>
                  <span className="text-white font-bold mt-0.5 block">{identity.claimed_extension || result.extension}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#070A18] border border-slate-800/70">
                  <span className="text-[10px] text-slate-500 block">Actual Magic Header</span>
                  <span className={`font-bold mt-0.5 block ${identity.extension_mismatch ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {identity.magic_description || result.magic_signature}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#070A18] border border-slate-800/70">
                  <span className="text-[10px] text-slate-500 block">True MIME Type</span>
                  <span className="text-slate-200 mt-0.5 block truncate">{identity.actual_mime || result.mime_type}</span>
                </div>
                <div className="p-3 rounded-xl bg-[#070A18] border border-slate-800/70">
                  <span className="text-[10px] text-slate-500 block">Spoofing Checks</span>
                  <span className={`mt-0.5 block font-semibold ${identity.rtlo_spoofing || identity.double_extension ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {identity.rtlo_spoofing ? 'RTLO Detected' : identity.double_extension ? 'Double Ext' : 'No RTLO / Double Ext'}
                  </span>
                </div>
              </div>
            </div>

            {/* Card 2: Shannon Entropy Meter */}
            <div className="glass-panel-pro glass-card-hover rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                  <Activity className="w-4 h-4 text-cyan-400" />
                  Shannon Entropy Meter (0.0 – 8.0)
                </h5>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    entropyVal > 7.2
                      ? 'bg-rose-950 text-rose-300 border-rose-800/50'
                      : 'bg-cyan-950 text-cyan-300 border-cyan-800/50'
                  }`}
                >
                  {entropyVal.toFixed(2)} / 8.00 {entropyVal > 7.2 ? '(PACKED / ENCRYPTED)' : '(NORMAL)'}
                </span>
              </div>

              <div className="p-4 rounded-xl bg-[#070A18] border border-slate-800/70 space-y-3">
                <div className="relative w-full h-4 bg-slate-800 rounded-full overflow-visible">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      entropyVal > 7.2 ? 'bg-gradient-to-r from-amber-500 to-rose-500' : 'bg-gradient-to-r from-emerald-500 to-cyan-500'
                    }`}
                    style={{ width: `${entropyPct}%` }}
                  />
                  {/* 7.2 Threshold Marker */}
                  <div
                    className="absolute -top-1 -bottom-1 w-0.5 bg-rose-400 shadow-[0_0_8px_#fb7185]"
                    style={{ left: `${thresholdPct}%` }}
                    title="7.2 Packing / Encryption Threshold"
                  />
                </div>
                <div className="flex justify-between text-[10px] font-mono text-slate-400">
                  <span>0.0 (Uniform)</span>
                  <span className="text-rose-400 font-semibold">7.2 Threshold</span>
                  <span>8.0 (Random/Encrypted)</span>
                </div>
              </div>

              {result.entropy?.pe_sections?.length > 0 && (
                <div className="space-y-1.5">
                  <span className="text-[10px] font-mono text-slate-400 uppercase">PE Section Entropy</span>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {result.entropy.pe_sections.slice(0, 6).map((sec, idx) => (
                      <div key={idx} className="px-2.5 py-1.5 rounded-lg bg-[#070A18] border border-slate-800/70 text-[11px] font-mono flex justify-between">
                        <span className="text-slate-300 truncate">{sec.name || 'sec'}</span>
                        <span className={sec.entropy > 7.2 ? 'text-rose-400 font-bold' : 'text-cyan-400'}>{sec.entropy.toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Active Content & Triggered Forensic Flags */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active Content & Script Findings */}
            <div className="glass-panel-pro rounded-2xl p-5 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                <Terminal className="w-4 h-4 text-amber-400" />
                Active Content & Script Findings ({result.active_content?.length || 0})
              </h5>
              {result.active_content && result.active_content.length > 0 ? (
                <div className="space-y-2">
                  {result.active_content.map((item, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-[#070A18] border border-amber-900/40 flex items-start justify-between gap-3">
                      <div>
                        <span className="text-xs font-mono font-bold text-amber-300">{item.tag}</span>
                        <p className="text-xs text-slate-300 mt-0.5">{item.description}</p>
                      </div>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        item.severity === 'HIGH' ? 'bg-rose-950 text-rose-300' : 'bg-amber-950 text-amber-300'
                      }`}>
                        {item.severity}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-xl bg-[#070A18] border border-emerald-900/30 text-xs text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                  <span>No embedded PDF scripts, Office VBA macros, DDE links, or anomalous PE sections detected.</span>
                </div>
              )}
            </div>

            {/* Triggered Heuristic Flags */}
            <div className="glass-panel-pro rounded-2xl p-5 space-y-3">
              <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-400" />
                Explainable Forensic Flags
              </h5>
              <div className="space-y-2">
                {(result.triggered_flags || []).map((flag, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-[#070A18] border border-violet-950/50 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-white">{flag.title}</span>
                      <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold ${
                        flag.severity === 'CRITICAL' || flag.severity === 'HIGH'
                          ? 'bg-rose-950 text-rose-300'
                          : flag.severity === 'MEDIUM'
                            ? 'bg-amber-950 text-amber-300'
                            : 'bg-emerald-950 text-emerald-300'
                      }`}>
                        {flag.severity} {flag.weight > 0 ? `(+${flag.weight})` : ''}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{flag.explanation}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Metadata & Extracted IOCs Table */}
          <div className="glass-panel-pro rounded-2xl p-5 space-y-4">
            <h5 className="text-xs font-bold uppercase tracking-wider text-slate-200 font-mono flex items-center gap-2">
              <Database className="w-4 h-4 text-violet-400" />
              Document Metadata & Extracted IOCs ({totalIocs} IOCs)
            </h5>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {/* Metadata Table */}
              <div className="rounded-xl bg-[#070A18] border border-slate-800/70 p-4">
                <h6 className="text-[11px] font-mono uppercase text-slate-400 mb-2.5">Internal Metadata & Timestamps</h6>
                {metaEntries.length > 0 ? (
                  <table className="w-full text-xs font-mono">
                    <tbody className="divide-y divide-slate-800/60">
                      {metaEntries.map(([k, v]) => (
                        <tr key={k}>
                          <td className="py-1.5 pr-3 text-violet-400 capitalize">{k.replace(/_/g, ' ')}</td>
                          <td className="py-1.5 text-slate-200 break-all">{String(v)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <p className="text-xs text-slate-500 font-mono">No internal document/EXIF/PE metadata attributes found.</p>
                )}
              </div>

              {/* Extracted IOCs Table */}
              <div className="rounded-xl bg-[#070A18] border border-slate-800/70 p-4 space-y-2.5 text-xs font-mono">
                <h6 className="text-[11px] font-mono uppercase text-slate-400">Extracted Static IOCs</h6>
                {totalIocs > 0 ? (
                  <div className="space-y-2">
                    {iocs.windows_apis?.length > 0 && (
                      <div>
                        <span className="text-rose-400 font-semibold">High-Risk Windows APIs: </span>
                        <span className="text-slate-300">{iocs.windows_apis.join(', ')}</span>
                      </div>
                    )}
                    {iocs.powershell_patterns?.length > 0 && (
                      <div>
                        <span className="text-amber-400 font-semibold">PowerShell / Script Flags: </span>
                        <span className="text-slate-300">{iocs.powershell_patterns.join(', ')}</span>
                      </div>
                    )}
                    {iocs.ipv4_addresses?.length > 0 && (
                      <div>
                        <span className="text-cyan-400 font-semibold">IPv4 Addresses: </span>
                        <span className="text-slate-300">{iocs.ipv4_addresses.join(', ')}</span>
                      </div>
                    )}
                    {iocs.urls?.length > 0 && (
                      <div>
                        <span className="text-violet-400 font-semibold">URLs: </span>
                        <span className="text-slate-300 break-all">{iocs.urls.join(', ')}</span>
                      </div>
                    )}
                    {iocs.base64_blobs?.length > 0 && (
                      <div>
                        <span className="text-amber-300 font-semibold">Base64 Blobs (&gt;50 chars): </span>
                        <span className="text-slate-400">{iocs.base64_blobs.length} detected</span>
                      </div>
                    )}
                  </div>
                ) : (
                  <p className="text-xs text-slate-500">No suspicious IPv4s, URLs, PowerShell flags, Base64 blobs, or WinAPIs found.</p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
