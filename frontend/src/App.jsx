import React, { useState, useEffect } from 'react';
import axios from 'axios';
import FileForensicsDashboard from './components/FileForensicsDashboard';
import {
  Shield,
  ShieldAlert,
  ShieldCheck,
  AlertTriangle,
  FileText,
  Mail,
  Globe,
  Image as ImageIcon,
  Video,
  Mic,
  Activity,
  HardDrive,
  RefreshCw,
  UploadCloud,
  CheckCircle2,
  XCircle,
  Copy,
  ExternalLink,
  ChevronRight,
  ChevronLeft,
  Database,
  BarChart2,
  Search,
  Download,
  Terminal,
  AlertCircle,
  Menu,
  X,
  Cpu,
  Clock,
  Radio,
  Sparkles,
  Layers,
  Eye,
  Flame,
  Waves,
  Microscope,
  Camera,
  Maximize2,
  Heart,
  Play,
  Pause,
  TrendingUp,
  Target,
  Zap,
  Lock,
  Check
} from 'lucide-react';

// Automatically adapts to localhost, 127.0.0.1, or LAN network IP (e.g. 10.55.217.238)
const API_BASE = typeof window !== 'undefined' && window.location.port === '8000'
  ? ''
  : `http://${(typeof window !== 'undefined' && window.location.hostname ? window.location.hostname : '127.0.0.1')}:8000`;

export default function App() {
  const [activeTab, setActiveTab] = useState('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [currentTime, setCurrentTime] = useState('');
  const [backendStatus, setBackendStatus] = useState({ online: false, data: null, checking: true, latency: null });
  
  // History state
  const [history, setHistory] = useState([
    {
      id: 'CS-8492',
      module: 'Phishing Email Detection',
      target_name: 'Urgent: Wire Transfer Invoice #8921',
      risk_level: 'HIGH',
      risk_score: 85,
      summary: 'Urgency pressure tactics + suspicious IP link detected',
      timestamp: '2026-11-23 18:40:12 UTC'
    },
    {
      id: 'CS-7104',
      module: 'Digital File Forensics',
      target_name: 'document_scan.pdf.exe',
      risk_level: 'HIGH',
      risk_score: 90,
      summary: 'Executable MZ header disguised as PDF document',
      timestamp: '2026-11-23 18:32:05 UTC'
    },
    {
      id: 'CS-6019',
      module: 'Malicious URL Detection',
      target_name: 'https://security-verify-login.xyz/auth',
      risk_level: 'HIGH',
      risk_score: 75,
      summary: 'Suspicious TLD .xyz + high Shannon entropy (4.32)',
      timestamp: '2026-11-23 18:15:44 UTC'
    },
    {
      id: 'CS-5512',
      module: 'Digital File Forensics',
      target_name: 'annual_report_2026.pdf',
      risk_level: 'LOW',
      risk_score: 8,
      summary: 'Authentic PDF header (%PDF) • Clean SHA-256 hash',
      timestamp: '2026-11-23 17:50:20 UTC'
    },
    {
      id: 'CS-4921',
      module: 'Deepfake Audio Forensics',
      target_name: 'executive_voicemail_auth.wav',
      risk_level: 'HIGH',
      risk_score: 96,
      summary: 'Attentive Statistics Pooling flagged synthetic harmonic rolloff (97.7% AI Spoof)',
      timestamp: '2026-11-23 17:30:10 UTC'
    },
    {
      id: 'CS-3280',
      module: 'AI Image Manipulation',
      target_name: 'cctv_suspect_frame_04.jpg',
      risk_level: 'LOW',
      risk_score: 12,
      summary: 'Physical Sony ILCE-7M3 sensor verified • Natural optical noise',
      timestamp: '2026-11-23 16:15:02 UTC'
    }
  ]);

  // Selected report modal
  const [selectedReport, setSelectedReport] = useState(null);

  // Live UTC Clock
  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setCurrentTime(now.toISOString().replace('T', ' ').slice(0, 19) + ' UTC');
    };
    updateClock();
    const timer = setInterval(updateClock, 1000);
    return () => clearInterval(timer);
  }, []);

  // Poll backend health
  const checkBackendHealth = async () => {
    setBackendStatus(prev => ({ ...prev, checking: true }));
    const startTime = Date.now();
    try {
      const res = await axios.get(`${API_BASE}/api/health`, { timeout: 8000 });
      const latency = Date.now() - startTime;
      setBackendStatus({ online: true, data: res.data, checking: false, latency });
      
      // Fetch backend history if available
      try {
        const histRes = await axios.get(`${API_BASE}/api/history`, { timeout: 8000 });
        if (histRes.data && histRes.data.length > 0) {
          setHistory(histRes.data);
        }
      } catch (e) {
        // Fallback to local state
      }
    } catch (err) {
      // Only mark offline after 2 consecutive failures, not a single timeout
      setBackendStatus(prev => {
        const failCount = (prev._failCount || 0) + 1;
        if (failCount >= 2) {
          return { online: false, data: null, checking: false, latency: null, _failCount: failCount };
        }
        // Keep showing online while doing heavy inference, just note the miss
        return { ...prev, checking: false, _failCount: failCount };
      });
    }
  };

  useEffect(() => {
    checkBackendHealth();
    const interval = setInterval(checkBackendHealth, 25000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="relative flex h-screen bg-[#040712] text-slate-100 font-sans overflow-hidden">
      {/* Ambient Animated Gradient Mesh & Cyber Coordinate Backdrop */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        <div className="absolute inset-0 cyber-grid-mesh opacity-90" />
        <div className="absolute -top-40 -left-32 w-[540px] h-[540px] rounded-full bg-violet-600/20 blur-[130px] animate-float-slow" />
        <div className="absolute top-1/3 -right-36 w-[520px] h-[520px] rounded-full bg-cyan-500/15 blur-[140px] animate-float-reverse" />
        <div className="absolute -bottom-44 left-1/3 w-[480px] h-[480px] rounded-full bg-indigo-600/15 blur-[130px] animate-float-slow" />
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div 
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-black/75 backdrop-blur-md z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Sidebar Navigation */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-50 flex flex-col justify-between bg-[#070B1A]/75 backdrop-blur-2xl border-r border-white/[0.08] shadow-[12px_0_40px_-15px_rgba(2,6,23,0.9)] transition-all duration-300 select-none ${
        sidebarCollapsed ? 'w-20' : 'w-64'
      } ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}`}>
        <div>
          {/* Brand Header */}
          <div className="p-4 flex items-center justify-between border-b border-white/[0.07] bg-gradient-to-r from-violet-950/25 via-transparent to-cyan-950/15">
            <div className={`flex items-center gap-3 overflow-hidden ${sidebarCollapsed ? 'justify-center w-full' : ''}`}>
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-violet-600 via-indigo-500 to-cyan-400 flex items-center justify-center shadow-lg shadow-violet-600/35 ring-1 ring-white/25 flex-shrink-0 relative group transition-transform duration-300 hover:scale-105">
                <Shield className="w-5 h-5 text-white drop-shadow" />
                <span className="absolute -top-1 -right-1 flex h-2.5 w-2.5">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400 border-2 border-[#070B1A]" />
                </span>
              </div>
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <h1 className="font-extrabold text-base tracking-tight text-white flex items-center gap-1.5 truncate">
                    CyberSleuth <span className="text-transparent bg-clip-text bg-gradient-to-r from-violet-400 to-cyan-400 font-black">AI</span>
                  </h1>
                  <p className="text-[10px] text-violet-300/80 font-mono tracking-wider uppercase truncate">SOC Forensics Suite</p>
                </div>
              )}
            </div>
            
            {/* Collapse toggle (desktop only) */}
            {!sidebarCollapsed && (
              <button 
                onClick={() => setSidebarCollapsed(true)}
                className="hidden lg:flex p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-violet-950/40 transition-colors"
                title="Collapse Sidebar"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* Collapsed expand button */}
          {sidebarCollapsed && (
            <div className="hidden lg:flex justify-center py-2 border-b border-violet-950/30">
              <button 
                onClick={() => setSidebarCollapsed(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-violet-950/40 transition-colors"
                title="Expand Sidebar"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Nav Items */}
          <nav className="p-2.5 space-y-1 overflow-y-auto max-h-[calc(100vh-210px)]">
            {!sidebarCollapsed && (
              <div className="px-3 pt-2 pb-1.5 text-[10px] font-bold text-violet-400/80 uppercase font-mono tracking-wider">
                Operations HUD
              </div>
            )}

            <NavItem
              icon={<Activity className="w-4 h-4" />}
              label="Overview Dashboard"
              active={activeTab === 'overview'}
              onClick={() => { setActiveTab('overview'); setMobileMenuOpen(false); }}
              collapsed={sidebarCollapsed}
            />

            {!sidebarCollapsed && (
              <div className="px-3 pt-3 pb-1.5 text-[10px] font-bold text-violet-400/80 uppercase font-mono tracking-wider">
                Detection Engines
              </div>
            )}

            <NavItem
              icon={<FileText className="w-4 h-4" />}
              label="Digital File Forensics"
              active={activeTab === 'file'}
              onClick={() => { setActiveTab('file'); setMobileMenuOpen(false); }}
              badge="Ready"
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={<Mail className="w-4 h-4" />}
              label="Phishing Email Detection"
              active={activeTab === 'email'}
              onClick={() => { setActiveTab('email'); setMobileMenuOpen(false); }}
              badge="Active"
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={<Globe className="w-4 h-4" />}
              label="Malicious URL Detection"
              active={activeTab === 'url'}
              onClick={() => { setActiveTab('url'); setMobileMenuOpen(false); }}
              badge="Active"
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={<ImageIcon className="w-4 h-4" />}
              label="AI Image Detection"
              active={activeTab === 'image'}
              onClick={() => { setActiveTab('image'); setMobileMenuOpen(false); }}
              badge="Neural"
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={<Video className="w-4 h-4" />}
              label="Deepfake Video Detection"
              active={activeTab === 'video'}
              onClick={() => { setActiveTab('video'); setMobileMenuOpen(false); }}
              badge="Temporal"
              badgeColor="bg-cyan-950/80 text-cyan-400 border border-cyan-800/50"
              collapsed={sidebarCollapsed}
            />
            <NavItem
              icon={<Mic className="w-4 h-4" />}
              label="Deepfake Audio Detection"
              active={activeTab === 'audio'}
              onClick={() => { setActiveTab('audio'); setMobileMenuOpen(false); }}
              badge="Acoustic"
              badgeColor="bg-violet-950/80 text-violet-300 border border-violet-800/50"
              collapsed={sidebarCollapsed}
            />

            {!sidebarCollapsed && (
              <div className="px-3 pt-3 pb-1.5 text-[10px] font-bold text-violet-400/80 uppercase font-mono tracking-wider">
                Audit & Intelligence
              </div>
            )}

            <NavItem
              icon={<BarChart2 className="w-4 h-4" />}
              label="Analysis History & Logs"
              active={activeTab === 'history'}
              onClick={() => { setActiveTab('history'); setMobileMenuOpen(false); }}
              count={history.length}
              collapsed={sidebarCollapsed}
            />
          </nav>
        </div>

        {/* System Status Footer */}
        <div className={`p-3 border-t border-white/[0.07] bg-[#060916]/65 backdrop-blur-xl text-xs ${sidebarCollapsed ? 'text-center' : ''}`}>
          {!sidebarCollapsed ? (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-slate-400 font-mono text-[11px] flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-violet-400" />
                  API Core
                </span>
                <span className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-mono font-medium ${
                  backendStatus.online 
                    ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-800/60' 
                    : 'bg-rose-950/80 text-rose-400 border border-rose-800/60'
                }`}>
                  <span className={`w-1.5 h-1.5 rounded-full ${backendStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
                  {backendStatus.online ? (backendStatus.latency ? `${backendStatus.latency}ms` : 'Online') : 'Offline'}
                </span>
              </div>
              <div className="text-[11px] text-slate-400 flex items-center justify-between pt-1 border-t border-slate-800/40">
                <span className="truncate">FastAPI • 6 Engines</span>
                <button 
                  onClick={checkBackendHealth} 
                  disabled={backendStatus.checking}
                  className="text-violet-400 hover:text-violet-300 transition-colors p-1"
                  title="Ping backend server"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${backendStatus.checking ? 'animate-spin' : ''}`} />
                </button>
              </div>
            </div>
          ) : (
            <button 
              onClick={checkBackendHealth}
              className="w-full flex justify-center py-1 text-violet-400 hover:text-violet-300"
              title={backendStatus.online ? 'Backend Online' : 'Backend Offline'}
            >
              <span className={`w-2.5 h-2.5 rounded-full ${backendStatus.online ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="relative z-10 flex-1 flex flex-col overflow-y-auto">
        {/* Top Header */}
        <header className="h-16 border-b border-white/[0.08] bg-[#070B19]/65 px-4 sm:px-8 flex items-center justify-between sticky top-0 z-30 backdrop-blur-2xl shadow-[0_8px_32px_-12px_rgba(2,6,23,0.8)]">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg text-slate-300 hover:bg-slate-800"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-mono uppercase tracking-widest text-violet-400 font-bold hidden sm:inline">
                  CYBERSLEUTH_SOC //
                </span>
                <h2 className="text-base sm:text-lg font-bold text-white capitalize tracking-tight truncate">
                  {activeTab === 'overview' && 'System Overview & Threat Telemetry'}
                  {activeTab === 'file' && 'Digital File Forensics & Hashing Engine'}
                  {activeTab === 'email' && 'AI Phishing Email Detection & NLP Scanner'}
                  {activeTab === 'url' && 'Malicious URL & Domain Heuristics'}
                  {activeTab === 'image' && 'AI Image Manipulation & EXIF Forensics'}
                  {activeTab === 'video' && 'Deepfake Video Detection & Temporal Forensics'}
                  {activeTab === 'audio' && 'Deepfake Audio Detection & Voice Clone Forensics'}
                  {activeTab === 'history' && 'Forensic Investigation History & Audit Logs'}
                </h2>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Live Clock Pill */}
            <div className="hidden md:flex px-3.5 py-1.5 rounded-xl bg-white/[0.04] backdrop-blur-md border border-white/[0.09] text-xs font-mono text-slate-300 items-center gap-2 shadow-inner">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>{currentTime || 'Syncing UTC...'}</span>
            </div>

            {/* Neural Shield Status */}
            <div className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-950/70 to-teal-950/50 border border-emerald-500/35 text-xs font-semibold text-emerald-300 flex items-center gap-2 shadow-lg shadow-emerald-950/30">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <span className="hidden sm:inline">Defended</span>
            </div>
          </div>
        </header>

        {/* Tab Views */}
        <div key={activeTab} className="p-4 sm:p-8 flex-1 max-w-7xl w-full mx-auto space-y-6 animate-tab-enter">
          {activeTab === 'overview' && (
            <OverviewModule 
              history={history} 
              onNavigate={setActiveTab} 
              backendOnline={backendStatus.online} 
            />
          )}

          {activeTab === 'file' && (
            <FileForensicsModule 
              backendOnline={backendStatus.online} 
              onScanComplete={(newRecord) => setHistory(prev => [newRecord, ...prev])} 
            />
          )}

          {activeTab === 'email' && (
            <PhishingEmailModule 
              backendOnline={backendStatus.online} 
              onScanComplete={(newRecord) => setHistory(prev => [newRecord, ...prev])} 
            />
          )}

          {activeTab === 'url' && (
            <UrlAnalysisModule 
              backendOnline={backendStatus.online} 
              onScanComplete={(newRecord) => setHistory(prev => [newRecord, ...prev])} 
            />
          )}

          {activeTab === 'image' && (
            <ImageForensicsModule 
              backendOnline={backendStatus.online} 
              onScanComplete={(newRecord) => setHistory(prev => [newRecord, ...prev])} 
            />
          )}

          {activeTab === 'video' && (
            <VideoForensicsModule 
              backendOnline={backendStatus.online} 
              onScanComplete={(newRecord) => setHistory(prev => [newRecord, ...prev])} 
            />
          )}

          {activeTab === 'audio' && (
            <AudioForensicsModule 
              backendOnline={backendStatus.online} 
              onScanComplete={(newRecord) => setHistory(prev => [newRecord, ...prev])} 
            />
          )}

          {activeTab === 'history' && (
            <HistoryModule 
              history={history} 
              onViewReport={setSelectedReport} 
              onClear={() => setHistory([])} 
            />
          )}
        </div>
      </main>

      {/* Report Modal */}
      {selectedReport && (
        <ReportModal report={selectedReport} onClose={() => setSelectedReport(null)} />
      )}
    </div>
  );
}

// -------------------------------------------------------------
// Sub-Components & Navigation
// -------------------------------------------------------------

function NavItem({ icon, label, active, onClick, badge, badgeColor, count, collapsed }) {
  return (
    <button
      onClick={onClick}
      title={collapsed ? label : undefined}
      className={`relative w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 group ${
        active
          ? 'bg-gradient-to-r from-violet-600/25 via-indigo-600/15 to-cyan-500/10 text-white border border-violet-400/40 shadow-[0_6px_20px_-6px_rgba(139,92,246,0.45),inset_0_1px_0_rgba(255,255,255,0.1)]'
          : 'text-slate-400 hover:text-slate-100 hover:bg-white/[0.04] border border-transparent hover:border-white/[0.06]'
      } ${collapsed ? 'justify-center px-0' : ''}`}
    >
      {active && !collapsed && (
        <span className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-gradient-to-b from-violet-400 to-cyan-400 shadow-[0_0_10px_#8B5CF6]" />
      )}
      <div className={`flex items-center gap-3 ${collapsed ? 'justify-center' : ''}`}>
        <span className={`transition-transform duration-200 group-hover:scale-110 ${
          active ? 'text-violet-300' : 'text-slate-400 group-hover:text-slate-200'
        }`}>
          {icon}
        </span>
        {!collapsed && <span className="truncate">{label}</span>}
      </div>
      {!collapsed && badge && (
        <span className={`text-[10px] px-2 py-0.5 rounded-md font-mono font-semibold ${badgeColor || 'bg-violet-950/80 text-violet-300 border border-violet-800/40'}`}>
          {badge}
        </span>
      )}
      {!collapsed && count !== undefined && (
        <span className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 font-mono">
          {count}
        </span>
      )}
    </button>
  );
}

// -------------------------------------------------------------
// Professional Pure SVG Charts (Zero External Dependencies)
// -------------------------------------------------------------

function SecurityGauge({ score = 94, status = "DEFENDED" }) {
  // Arc calculation for 180-degree semi-circle gauge
  const radius = 62;
  const strokeWidth = 10;
  const circumference = Math.PI * radius; // Half-circle
  const strokeDashoffset = circumference - (score / 100) * circumference;

  return (
    <div className="relative flex flex-col items-center justify-center p-3">
      <svg width="150" height="85" viewBox="0 0 150 85" className="overflow-visible">
        <defs>
          <linearGradient id="gaugeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#06B6D4" />
            <stop offset="100%" stopColor="#10B981" />
          </linearGradient>
        </defs>
        {/* Background Track */}
        <path
          d="M 15 75 A 60 60 0 0 1 135 75"
          fill="none"
          stroke="#1B253D"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
        />
        {/* Progress Arc */}
        <path
          d="M 15 75 A 60 60 0 0 1 135 75"
          fill="none"
          stroke="url(#gaugeGradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          className="transition-all duration-1000 ease-out"
        />
      </svg>
      <div className="absolute top-10 flex flex-col items-center text-center">
        <span className="text-2xl font-black font-mono text-white tracking-tight">{score}%</span>
        <span className="text-[9px] font-mono tracking-widest text-emerald-400 font-bold uppercase">{status}</span>
      </div>
      <span className="text-[10px] text-slate-400 font-mono mt-1">Platform Posture Index</span>
    </div>
  );
}

function ThreatDonutChart({ high = 2, medium = 1, low = 3 }) {
  const total = high + medium + low || 1;
  const highAngle = (high / total) * 360;
  const medAngle = (medium / total) * 360;
  const lowAngle = (low / total) * 360;

  // Polar to cartesian helper for SVG arc paths
  const getArc = (startAngle, endAngle, radius, cx = 60, cy = 60) => {
    const toRad = deg => (deg - 90) * Math.PI / 180.0;
    const x1 = cx + radius * Math.cos(toRad(startAngle));
    const y1 = cy + radius * Math.sin(toRad(startAngle));
    const x2 = cx + radius * Math.cos(toRad(endAngle));
    const y2 = cy + radius * Math.sin(toRad(endAngle));
    const largeArc = endAngle - startAngle <= 180 ? 0 : 1;
    return `M ${x1} ${y1} A ${radius} ${radius} 0 ${largeArc} 1 ${x2} ${y2}`;
  };

  return (
    <div className="glass-panel-pro flex flex-col sm:flex-row items-center justify-around gap-4 p-5 rounded-2xl">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg width="120" height="120" viewBox="0 0 120 120">
          <circle cx="60" cy="60" r="46" fill="none" stroke="#162035" strokeWidth="12" />
          {high > 0 && (
            <path
              d={getArc(0, highAngle, 46)}
              fill="none"
              stroke="#F43F5E"
              strokeWidth="12"
              strokeLinecap="round"
            />
          )}
          {medium > 0 && (
            <path
              d={getArc(highAngle, highAngle + medAngle, 46)}
              fill="none"
              stroke="#F59E0B"
              strokeWidth="12"
              strokeLinecap="round"
            />
          )}
          {low > 0 && (
            <path
              d={getArc(highAngle + medAngle, 359.9, 46)}
              fill="none"
              stroke="#10B981"
              strokeWidth="12"
              strokeLinecap="round"
            />
          )}
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-xl font-bold font-mono text-white">{total}</span>
          <span className="text-[9px] font-mono uppercase tracking-wider text-slate-400">Threats</span>
        </div>
      </div>

      <div className="space-y-2 text-xs font-mono">
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-rose-500" />
            Critical Threats
          </span>
          <span className="font-bold text-rose-400">{high}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-amber-500" />
            Medium Suspicious
          </span>
          <span className="font-bold text-amber-400">{medium}</span>
        </div>
        <div className="flex items-center justify-between gap-4">
          <span className="flex items-center gap-2 text-slate-300">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            Verified Clean
          </span>
          <span className="font-bold text-emerald-400">{low}</span>
        </div>
      </div>
    </div>
  );
}

function ForensicTrendChart() {
  const [hoveredIdx, setHoveredIdx] = useState(null);
  // 7-day forensic scan volume data
  const points = [
    { day: 'Mon', count: 18 },
    { day: 'Tue', count: 24 },
    { day: 'Wed', count: 19 },
    { day: 'Thu', count: 32 },
    { day: 'Fri', count: 28 },
    { day: 'Sat', count: 14 },
    { day: 'Today', count: 37 }
  ];

  // SVG Area calculation
  const width = 340;
  const height = 90;
  const maxVal = 40;
  
  const pathD = points.map((p, i) => {
    const x = (i / (points.length - 1)) * (width - 20) + 10;
    const y = height - (p.count / maxVal) * (height - 20) - 10;
    return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const areaD = `${pathD} L ${width - 10} ${height} L 10 ${height} Z`;

  return (
    <div className="glass-panel-pro p-5 rounded-2xl space-y-2">
      <div className="flex items-center justify-between text-xs">
        <span className="font-semibold text-slate-300 flex items-center gap-1.5">
          <Activity className="w-3.5 h-3.5 text-violet-400" />
          7-Day Forensic Activity Volume
        </span>
        <span className="font-mono text-cyan-400 text-[11px] font-bold">
          {hoveredIdx !== null ? `${points[hoveredIdx].day}: ${points[hoveredIdx].count} scans` : '+28% this week'}
        </span>
      </div>

      <div className="w-full overflow-hidden">
        <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-24 overflow-visible">
          <defs>
            <linearGradient id="trendGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.48" />
              <stop offset="60%" stopColor="#06B6D4" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
            </linearGradient>
            <linearGradient id="trendStrokeGradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="50%" stopColor="#A78BFA" />
              <stop offset="100%" stopColor="#22D3EE" />
            </linearGradient>
          </defs>
          {/* Grid lines */}
          <line x1="10" y1="20" x2={width - 10} y2="20" stroke="#1E293B" strokeDasharray="3 3" />
          <line x1="10" y1="55" x2={width - 10} y2="55" stroke="#1E293B" strokeDasharray="3 3" />
          {/* Gradient area */}
          <path d={areaD} fill="url(#trendGradient)" />
          {/* Line stroke */}
          <path d={pathD} fill="none" stroke="url(#trendStrokeGradient)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {/* Node points */}
          {points.map((p, i) => {
            const x = (i / (points.length - 1)) * (width - 20) + 10;
            const y = height - (p.count / maxVal) * (height - 20) - 10;
            const active = hoveredIdx === i;
            return (
              <g
                key={i}
                className="cursor-pointer"
                onMouseEnter={() => setHoveredIdx(i)}
                onMouseLeave={() => setHoveredIdx(null)}
              >
                {active && <circle cx={x} cy={y} r="9" fill="#22D3EE" opacity="0.22" />}
                <circle 
                  cx={x} 
                  cy={y} 
                  r={active ? '5' : '3.5'} 
                  fill="#050814" 
                  stroke={active ? '#A78BFA' : '#22D3EE'} 
                  strokeWidth="2"
                  className="transition-all duration-150"
                />
              </g>
            );
          })}
        </svg>
      </div>

      <div className="flex justify-between text-[10px] font-mono text-slate-400 px-2">
        {points.map((p, i) => (
          <span key={i} className={hoveredIdx === i ? 'text-cyan-300 font-bold' : ''}>{p.day}</span>
        ))}
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 1: Overview Dashboard (Modernized SOC Hub)
// -------------------------------------------------------------
function OverviewModule({ history, onNavigate, backendOnline }) {
  const highRiskCount = history.filter(h => h.risk_level === 'HIGH').length;
  const mediumRiskCount = history.filter(h => h.risk_level === 'MEDIUM').length;
  const lowRiskCount = history.filter(h => h.risk_level === 'LOW').length;

  return (
    <div className="space-y-6">
      {/* Telemetry HUD Hero Banner */}
      <div className="p-[1px] rounded-3xl bg-gradient-to-r from-violet-500/40 via-cyan-500/30 to-indigo-500/35 shadow-2xl shadow-violet-950/40">
        <div className="relative overflow-hidden rounded-[23px] bg-gradient-to-br from-[#0F1733]/90 via-[#0A1024]/85 to-[#060916]/90 backdrop-blur-2xl p-6 sm:p-8">
          <div className="absolute -top-24 right-0 w-96 h-96 bg-violet-600/20 rounded-full blur-3xl pointer-events-none animate-float-slow" />
          <div className="absolute -bottom-24 left-12 w-72 h-72 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none animate-float-reverse" />
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-cyan-400/[0.06] to-transparent animate-scan-beam" />
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-3 max-w-xl">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-violet-950/70 backdrop-blur-md border border-violet-400/30 text-[11px] font-mono text-violet-200 shadow-inner">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
                <span>Multi-Modal Forensics & Anti-Deepfake Suite</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-white via-slate-100 to-cyan-200 tracking-tight">
                Real-Time SOC Command & Neural Verification
              </h2>
              <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
                Detect synthetic deepfakes, phishing social engineering, executable masquerading, and adversarial payloads with unified acoustic, temporal, and cryptographic models.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <button
                  onClick={() => onNavigate('audio')}
                  className="btn-cyber-primary px-4 py-2.5 rounded-xl text-white font-semibold text-xs flex items-center gap-2"
                >
                  <Mic className="w-4 h-4" />
                  Analyze Audio Deepfake
                </button>
                <button
                  onClick={() => onNavigate('file')}
                  className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] backdrop-blur-md border border-white/[0.12] hover:border-violet-400/40 text-slate-100 font-medium text-xs flex items-center gap-2 transition-all hover:-translate-y-0.5"
                >
                  <FileText className="w-4 h-4 text-violet-400" />
                  Inspect File Checksum
                </button>
              </div>
            </div>

            <div className="flex-shrink-0 glass-subcard p-4 rounded-2xl border border-white/10 shadow-2xl glow-violet">
              <SecurityGauge score={94} status="DEFENDED" />
            </div>
          </div>
        </div>
      </div>

      {/* 4 Risk Metric Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Total Analyses"
          value={history.length}
          subtext="+6 in last 24h"
          icon={<Activity className="w-5 h-5 text-violet-400" />}
          gradient="from-violet-950/30 to-[#0A0F20]"
          border="border-violet-900/30"
          valueColor="text-white"
        />
        <StatCard
          title="High Risk Detected"
          value={highRiskCount}
          subtext="Urgent intervention needed"
          icon={<ShieldAlert className="w-5 h-5 text-rose-400" />}
          gradient="from-rose-950/30 to-[#0A0F20]"
          border="border-rose-900/30"
          valueColor="text-rose-400"
        />
        <StatCard
          title="Medium Threats"
          value={mediumRiskCount}
          subtext="Heuristic flags triggered"
          icon={<AlertTriangle className="w-5 h-5 text-amber-400" />}
          gradient="from-amber-950/30 to-[#0A0F20]"
          border="border-amber-900/30"
          valueColor="text-amber-400"
        />
        <StatCard
          title="Clean Artifacts"
          value={lowRiskCount}
          subtext="Verified authentic & safe"
          icon={<ShieldCheck className="w-5 h-5 text-emerald-400" />}
          gradient="from-emerald-950/30 to-[#0A0F20]"
          border="border-emerald-900/30"
          valueColor="text-emerald-400"
        />
      </div>

      {/* Visual Analytics & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider mb-3 flex items-center gap-2">
            <Radio className="w-3.5 h-3.5 text-rose-400" />
            Threat Severity Distribution
          </h3>
          <ThreatDonutChart high={highRiskCount} medium={mediumRiskCount} low={lowRiskCount} />
        </div>
        <div>
          <h3 className="text-xs font-bold text-slate-400 uppercase font-mono tracking-wider mb-3 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-cyan-400" />
            Forensic Incident Timeline
          </h3>
          <ForensicTrendChart />
        </div>
      </div>

      {/* Active Forensic Analysis Engines Launchpad */}
      <div>
        <h3 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider mb-4 flex items-center gap-2">
          <Terminal className="w-4 h-4 text-violet-400" />
          Active Forensic Analysis Engines (6 Deployed)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <ModuleCard
            title="Digital File Forensics"
            desc="Inspect file magic bytes, MIME types and calculate SHA-256, MD5, SHA-1 cryptographic hashes."
            icon={<FileText className="w-6 h-6 text-violet-400" />}
            tag="SHA-256 Checksum"
            tagColor="text-emerald-300 bg-emerald-950/80 border-emerald-800/40"
            onClick={() => onNavigate('file')}
          />
          <ModuleCard
            title="Phishing Email Detection"
            desc="NLP keyword extraction, urgency pressure detection, header spoofing & link validation."
            icon={<Mail className="w-6 h-6 text-indigo-400" />}
            tag="Scikit-Learn NLP"
            tagColor="text-emerald-300 bg-emerald-950/80 border-emerald-800/40"
            onClick={() => onNavigate('email')}
          />
          <ModuleCard
            title="Malicious URL Detection"
            desc="Shannon entropy analysis, IP host checks, malicious TLD filtering, and domain spoofing detection."
            icon={<Globe className="w-6 h-6 text-cyan-400" />}
            tag="Shannon Heuristics"
            tagColor="text-emerald-300 bg-emerald-950/80 border-emerald-800/40"
            onClick={() => onNavigate('url')}
          />
          <ModuleCard
            title="AI Image Manipulation"
            desc="Scan EXIF camera hardware tags, check AI software signatures, and detect metadata tampering."
            icon={<ImageIcon className="w-6 h-6 text-fuchsia-400" />}
            tag="Sensor EXIF + Noise"
            tagColor="text-emerald-300 bg-emerald-950/80 border-emerald-800/40"
            onClick={() => onNavigate('image')}
          />
          <ModuleCard
            title="Deepfake Video Analysis"
            desc="Analyze visual frame inconsistencies, temporal blinking anomalies, and facial boundary artifacts."
            icon={<Video className="w-6 h-6 text-violet-400" />}
            tag="EfficientNet-B0 Temporal"
            tagColor="text-cyan-300 bg-cyan-950/80 border-cyan-800/40"
            onClick={() => onNavigate('video')}
          />
          <ModuleCard
            title="Deepfake Audio Forensics"
            desc="Wav2Vec2 neural speech anti-spoofing, Attentive Statistics Pooling, and vocal cord micro-tremor verification."
            icon={<Mic className="w-6 h-6 text-violet-300" />}
            tag="Wav2Vec2 + Acoustic Ensemble"
            tagColor="text-violet-300 bg-violet-950/80 border-violet-800/40"
            onClick={() => onNavigate('audio')}
          />
        </div>
      </div>

      {/* Recent Alerts Feed */}
      <div className="glass-panel-pro rounded-2xl p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-semibold text-white text-sm flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-violet-400" />
            Recent Forensic Detections & Audits
          </h3>
          <button 
            onClick={() => onNavigate('history')}
            className="text-xs text-violet-400 hover:text-violet-300 flex items-center gap-1 font-medium font-mono"
          >
            Full Investigation Logs <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="divide-y divide-slate-800/50">
          {history.slice(0, 5).map((item, idx) => (
            <div key={idx} className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-3">
                <RiskBadge level={item.risk_level} />
                <div>
                  <p className="font-medium text-slate-200">{item.target_name}</p>
                  <p className="text-[11px] text-slate-400 truncate max-w-md">{item.summary}</p>
                </div>
              </div>
              <div className="text-right sm:flex-shrink-0">
                <span className="font-mono text-violet-300 font-semibold">{item.risk_score}/100</span>
                <p className="text-[10px] text-slate-500 font-mono">{item.timestamp}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function StatCard({ title, value, subtext, icon, gradient, border, valueColor }) {
  return (
    <div className={`p-5 rounded-2xl bg-gradient-to-br ${gradient} backdrop-blur-xl border ${border} relative overflow-hidden group hover:border-white/25 hover:-translate-y-1 transition-all duration-300 shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_32px_-16px_rgba(2,6,23,0.85)]`}>
      <div className="absolute -right-6 -top-6 w-20 h-20 rounded-full bg-white/[0.04] blur-xl group-hover:scale-150 transition-transform duration-500 pointer-events-none" />
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-mono font-medium text-slate-400 uppercase tracking-wider">{title}</span>
        <div className="p-2 rounded-xl bg-white/[0.05] border border-white/10 group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
          {icon}
        </div>
      </div>
      <div className={`text-3xl font-black font-mono tracking-tight ${valueColor || 'text-white'}`}>
        {value}
      </div>
      <p className="text-[11px] text-slate-400 mt-1 font-mono truncate">{subtext}</p>
    </div>
  );
}

function ModuleCard({ title, desc, icon, tag, tagColor, onClick }) {
  return (
    <div
      onClick={onClick}
      className="glass-card glass-card-pro p-5 rounded-2xl cursor-pointer flex flex-col justify-between group relative overflow-hidden"
    >
      <div className="absolute -right-12 -top-12 w-32 h-32 rounded-full bg-violet-500/[0.06] blur-2xl group-hover:bg-cyan-400/15 transition-colors duration-500 pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-br from-violet-950/70 to-indigo-950/50 border border-white/10 group-hover:scale-110 group-hover:border-violet-400/40 transition-all duration-300 shadow-inner">
            {icon}
          </div>
          <span className={`text-[10px] font-mono font-semibold px-2.5 py-0.5 rounded-full border backdrop-blur-sm ${tagColor}`}>
            {tag}
          </span>
        </div>
        <h4 className="font-bold text-white text-sm mb-1 group-hover:text-transparent group-hover:bg-clip-text group-hover:bg-gradient-to-r group-hover:from-white group-hover:to-cyan-300 transition-colors">
          {title}
        </h4>
        <p className="text-xs text-slate-400 leading-relaxed">
          {desc}
        </p>
      </div>
      <div className="relative z-10 mt-4 pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs font-mono text-violet-400 group-hover:text-cyan-300 transition-colors">
        <span>Launch Module</span>
        <ChevronRight className="w-4 h-4 group-hover:translate-x-1.5 transition-transform duration-300" />
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 2: Digital File Forensics
// -------------------------------------------------------------
function FileForensicsModule({ backendOnline, onScanComplete }) {
  return <FileForensicsDashboard apiBase={API_BASE} onScanComplete={onScanComplete} />;
}

function HashRow({ label, value }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    navigator.clipboard.writeText(value);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex items-center justify-between p-2.5 rounded-lg glass-subcard">
      <div className="flex items-center gap-3 overflow-hidden">
        <span className="text-violet-400 font-semibold w-16 text-[11px]">{label}:</span>
        <span className="text-slate-300 truncate text-[11px] select-all">{value}</span>
      </div>
      <button 
        onClick={handleCopy}
        className="p-1 hover:text-violet-300 text-slate-400 text-xs flex items-center gap-1 flex-shrink-0"
        title="Copy Hash"
      >
        <Copy className="w-3.5 h-3.5" />
        <span className="text-[10px]">{copied ? 'Copied' : 'Copy'}</span>
      </button>
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 3: Phishing Email Detection & SOC-Grade NLP Forensics
// -------------------------------------------------------------
function PhishingEmailModule({ backendOnline, onScanComplete }) {
  const [emailText, setEmailText] = useState('');
  const [subject, setSubject] = useState('');
  const [sender, setSender] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeSpanTooltip, setActiveSpanTooltip] = useState(null);
  const [copiedIndex, setCopiedIndex] = useState(null);
  const [completedActions, setCompletedActions] = useState({});
  const [viewMode, setViewMode] = useState('xray'); // 'xray' | 'raw'

  const loadPhishingSample = () => {
    setSubject('URGENT: Immediate Account Verification Required');
    setSender('PayPal Security <security-alert@paypal-account-service.xyz>');
    setEmailText(`Dear Valued Member,

We detected unauthorized login attempts from an unknown device. Your PayPal account has been temporarily suspended to protect your financial balance. 

Failure to verify your identity within 24 hours will result in permanent account termination.

Please click here to verify your credentials immediately:
http://192.168.1.105/auth/secure-login

Sincerely,
PayPal Security and Fraud Protection Team`);
    setActiveSpanTooltip(null);
  };

  const loadSafeSample = () => {
    setSubject('Meeting Agenda for Thursday Development Sprint');
    setSender('Engineering Lead <team-lead@enterprise.com>');
    setEmailText(`Hi Team,

Attached is the agenda for our upcoming project review session scheduled for Thursday at 10:00 AM. 
Please review the repository tasks beforehand and update your progress notes.

Best regards,
Engineering Team`);
    setActiveSpanTooltip(null);
  };

  const handleAnalyze = async () => {
    if (!emailText.trim()) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    setActiveSpanTooltip(null);

    try {
      const res = await axios.post(`${API_BASE}/api/detect/email`, {
        email_text: emailText,
        subject: subject || null,
        sender: sender || null
      });
      setResult(res.data);
      if (onScanComplete) {
        onScanComplete({
          id: res.data.analysis_id,
          module: 'Phishing Email Detection',
          target_name: subject || emailText.slice(0, 35) + '...',
          risk_level: res.data.risk_level,
          risk_score: res.data.risk_score,
          summary: `Score: ${res.data.risk_score}/100 • Typosquatting: ${res.data.sender_forensics?.typosquatting_detected ? 'YES' : 'NO'} • URLs: ${res.data.extracted_urls?.length || 0}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        });
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to communicate with email analysis service. Please verify that the backend server is running on port 8000.');
    } finally {
      setAnalyzing(false);
    }
  };

  const copyToClipboard = (text, idx) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(idx);
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const toggleAction = (idx) => {
    setCompletedActions(prev => ({
      ...prev,
      [idx]: !prev[idx]
    }));
  };

  // Renders the email text with interactive highlighted spans
  const renderHighlightedEmail = (text, spans) => {
    if (!spans || spans.length === 0) {
      return <span className="text-slate-300 font-mono whitespace-pre-wrap">{text}</span>;
    }

    const sorted = [...spans].sort((a, b) => a.start - b.start);
    const elements = [];
    let lastIndex = 0;

    sorted.forEach((span, idx) => {
      if (span.start > lastIndex) {
        elements.push(
          <span key={`plain-${idx}`} className="text-slate-300 font-mono whitespace-pre-wrap">
            {text.slice(lastIndex, span.start)}
          </span>
        );
      }

      let badgeBg = 'bg-rose-950/80 border-rose-500/80 text-rose-200';
      if (span.severity === 'CRITICAL') {
        badgeBg = 'bg-rose-950/90 border-rose-500 text-rose-100 shadow-sm shadow-rose-950/60';
      } else if (span.tactic?.includes('Urgency') || span.severity === 'HIGH') {
        badgeBg = 'bg-amber-950/90 border-amber-500 text-amber-100 shadow-sm shadow-amber-950/60';
      } else {
        badgeBg = 'bg-cyan-950/90 border-cyan-500 text-cyan-100 shadow-sm shadow-cyan-950/60';
      }

      elements.push(
        <span
          key={`highlight-${idx}`}
          onClick={() => setActiveSpanTooltip(activeSpanTooltip === idx ? null : idx)}
          onMouseEnter={() => setActiveSpanTooltip(idx)}
          className={`relative inline-block px-1.5 py-0.5 mx-0.5 rounded border text-xs font-mono font-semibold cursor-pointer transition-all ${badgeBg} hover:ring-2 hover:ring-white/50`}
        >
          {text.slice(span.start, span.end)}

          {activeSpanTooltip === idx && (
            <span className="absolute z-30 bottom-full left-1/2 -translate-x-1/2 mb-2 w-72 p-3 rounded-xl bg-[#030712] border border-violet-500/70 shadow-2xl shadow-black text-left text-xs pointer-events-auto block">
              <span className="flex items-center justify-between pb-1.5 border-b border-slate-800">
                <span className="font-mono font-bold text-violet-300 uppercase text-[10px]">
                  {span.tactic}
                </span>
                <span className="font-mono text-[9px] px-1.5 py-0.5 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800/40">
                  +{span.risk_weight}% Risk
                </span>
              </span>
              <span className="text-slate-300 text-[11px] block mt-1.5 leading-relaxed font-sans">
                {span.explanation}
              </span>
            </span>
          )}
        </span>
      );
      lastIndex = span.end;
    });

    if (lastIndex < text.length) {
      elements.push(
        <span key="plain-end" className="text-slate-300 font-mono whitespace-pre-wrap">
          {text.slice(lastIndex)}
        </span>
      );
    }

    return elements;
  };

  const isPhishing = result && (result.risk_level === 'HIGH' || result.risk_score >= 60);

  return (
    <div className="space-y-6">
      <div className="glass-panel-pro rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <h3 className="font-semibold text-white text-base flex items-center gap-2">
              <Mail className="w-5 h-5 text-violet-400" />
              AI Phishing Email Detection & SOC-Grade NLP Scanner
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Fuses TF-IDF classification + Transformer attention scoring, phrase-level token attribution, Levenshtein typosquatting, and SPF/DKIM/DMARC alignment.
            </p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadPhishingSample}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test Phishing (Typosquat)</span>
            </button>
            <button
              onClick={loadSafeSample}
              className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test Clean Email</span>
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Email Subject (Optional)</label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. URGENT: Account Security Verification Required"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-300 mb-1">Sender Address (Optional)</label>
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                placeholder="e.g. PayPal Security <security-alert@paypal-account-service.xyz>"
                className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-300 mb-1">Email Body / Raw Content</label>
            <textarea
              rows={6}
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              placeholder="Paste raw email message or suspected phishing bait..."
              className="w-full p-3.5 rounded-xl glass-input text-xs font-mono"
            />
          </div>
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
            disabled={!emailText.trim() || analyzing}
            className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Mail className="w-4 h-4" />}
            {analyzing ? 'Deconstructing Email NLP & Cryptographic Alignment...' : 'Run SOC Phishing Forensics'}
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-panel-pro animate-result-enter rounded-2xl p-6 space-y-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
            <div>
              <span className="text-[11px] font-mono text-violet-400">SOC Incident Analysis: #{result.analysis_id}</span>
              <h4 className="text-base font-bold text-white mt-0.5">
                {result.subject || 'Phishing & Social Engineering Assessment'}
              </h4>
            </div>
            <RiskBadge level={result.risk_level} score={result.risk_score} />
          </div>

          {/* Verdict Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            isPhishing
              ? 'bg-rose-950/40 border-rose-800/60 text-rose-300'
              : result.risk_level === 'MEDIUM'
                ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
          }`}>
            <div className="flex items-center gap-3">
              {isPhishing ? (
                <AlertTriangle className="w-6 h-6 text-rose-400 flex-shrink-0" />
              ) : result.risk_level === 'MEDIUM' ? (
                <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              )}
              <div>
                <h4 className="font-bold text-sm">
                  {isPhishing
                    ? 'Hostile Spear-Phishing Threat Detected'
                    : result.risk_level === 'MEDIUM'
                      ? 'Suspicious Social Engineering Pretext (Review Recommended)'
                      : 'Authentic Clean Communication Verified'}
                </h4>
                <p className="text-xs opacity-80 mt-0.5">
                  {isPhishing
                    ? 'Contains high-confidence credential harvesting triggers, artificial urgency, or deceptive typosquatted domains.'
                    : result.risk_level === 'MEDIUM'
                      ? 'Contains non-standard outbound links or administrative request patterns. Verify out-of-band.'
                      : 'No malicious typosquatting, credential prompts, or domain spoofing detected across natural language or transport headers.'}
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0 pl-4">
              <span className="text-2xl font-black font-mono">
                {result.risk_score}
                <span className="text-sm font-normal opacity-70">/100</span>
              </span>
              <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-75 font-mono">
                Phishing Risk
              </span>
            </div>
          </div>

          {/* Multi-Signal Ensemble Consensus Breakdown */}
          {result.ensemble_scores && (
            <div className="p-4 rounded-xl glass-subcard space-y-3">
              <div className="flex items-center justify-between">
                <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-violet-400" />
                  NLP & Machine Learning Ensemble Consensus
                </h5>
                <span className="text-[11px] font-mono text-slate-500">
                  Ensemble Confidence: {result.ensemble_scores.ensemble_confidence}%
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-[#04060F] border border-slate-800/80">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>Transformer Attention:</span>
                    <span className="text-violet-300 font-bold">{result.ensemble_scores.transformer_score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="bg-violet-500 h-full rounded-full" style={{ width: `${result.ensemble_scores.transformer_score}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">Contextual Social Engineering Density</span>
                </div>
                <div className="p-3 rounded-lg bg-[#04060F] border border-slate-800/80">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>TF-IDF Classifier:</span>
                    <span className="text-cyan-300 font-bold">{result.ensemble_scores.tfidf_score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="bg-cyan-500 h-full rounded-full" style={{ width: `${result.ensemble_scores.tfidf_score}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">Statistical N-Gram Vocabulary Fit</span>
                </div>
                <div className="p-3 rounded-lg bg-[#04060F] border border-slate-800/80">
                  <div className="flex justify-between text-[11px] font-mono text-slate-400 mb-1">
                    <span>Security Heuristics:</span>
                    <span className="text-amber-300 font-bold">{result.ensemble_scores.heuristic_score}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                    <div className="bg-amber-500 h-full rounded-full" style={{ width: `${result.ensemble_scores.heuristic_score}%` }} />
                  </div>
                  <span className="text-[10px] text-slate-500 mt-1 block">Typosquatting, Link & Rule Penalties</span>
                </div>
              </div>
            </div>
          )}

          {/* Interactive X-Ray Email Viewer */}
          <div className="p-5 rounded-xl glass-subcard space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/60">
              <div className="flex items-center gap-2">
                <Eye className="w-4 h-4 text-emerald-400" />
                <h5 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono">
                  Interactive X-Ray Email Viewer (Hover Highlights for Threat Explanations)
                </h5>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-slate-400">
                  {result.token_risk_spans?.length || 0} Suspicious Spans
                </span>
                <div className="flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-[10px] font-mono">
                  <button
                    onClick={() => setViewMode('xray')}
                    className={`px-2 py-0.5 rounded ${viewMode === 'xray' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    X-Ray
                  </button>
                  <button
                    onClick={() => setViewMode('raw')}
                    className={`px-2 py-0.5 rounded ${viewMode === 'raw' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                  >
                    Raw
                  </button>
                </div>
              </div>
            </div>

            {/* Content Display */}
            <div className="p-4 rounded-xl bg-[#04060F] border border-slate-800/80 min-h-[140px] text-xs leading-relaxed overflow-x-auto relative">
              {viewMode === 'xray' ? (
                renderHighlightedEmail(emailText, result.token_risk_spans)
              ) : (
                <pre className="text-slate-300 font-mono whitespace-pre-wrap">{emailText}</pre>
              )}
            </div>

            {/* Tactical Color Legend */}
            <div className="flex flex-wrap items-center gap-3 pt-1 text-[10px] font-mono text-slate-400">
              <span className="font-semibold text-slate-500">TACTIC COLOR KEY:</span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-rose-500" />
                <span>Credential Harvesting / Account Intimidation</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-amber-500" />
                <span>Artificial Urgency & Countdown</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded bg-cyan-500" />
                <span>Deceptive Call-to-Action Trap</span>
              </span>
            </div>
          </div>

          {/* Malicious Link & Sender Provenance Card */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Left: Sender Provenance & SPF/DKIM/DMARC */}
            <div className="p-4 rounded-xl glass-subcard space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
                <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-violet-400" />
                  Sender Provenance & Authentication
                </h5>
                {result.sender_forensics?.is_spoofed && (
                  <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-rose-950 text-rose-300 font-bold border border-rose-800/40">
                    SPOOFED SENDER
                  </span>
                )}
              </div>

              {/* Claimed vs Actual Sender Contrast */}
              <div className="space-y-2 text-xs font-mono">
                <div className="p-2.5 rounded-lg bg-[#04060F] border border-slate-800/80 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Claimed Identity:</span>
                  <span className="text-slate-200 font-bold">{result.sender_forensics?.claimed_sender || 'Unknown'}</span>
                </div>
                <div className="p-2.5 rounded-lg bg-[#04060F] border border-slate-800/80 flex items-center justify-between">
                  <span className="text-slate-400 text-[11px]">Actual Sending Envelope:</span>
                  <span className={`font-bold ${result.sender_forensics?.is_spoofed ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {result.sender_forensics?.actual_sender_email || 'None'}
                  </span>
                </div>
              </div>

              {/* Typosquatting Badge */}
              {result.sender_forensics?.typosquatting_detected && (
                <div className="p-2.5 rounded-lg bg-rose-950/40 border border-rose-800/60 text-rose-300 text-xs font-mono">
                  <div className="font-bold flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    Levenshtein Typosquatting Attack Detected
                  </div>
                  <div className="text-[11px] text-slate-300 mt-1">
                    Domain '{result.sender_forensics.sender_domain}' targets legitimate brand '{result.sender_forensics.target_brand}' (Edit Distance: {result.sender_forensics.levenshtein_distance}, Similarity: {(result.sender_forensics.similarity_score * 100).toFixed(0)}%).
                  </div>
                </div>
              )}

              {/* SPF / DKIM / DMARC Badges */}
              <div className="pt-1">
                <span className="text-[10px] font-mono uppercase text-slate-500 block mb-1.5">MTA Cryptographic Alignment:</span>
                <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-mono">
                  <div className="p-2 rounded-lg bg-[#04060F] border border-slate-800/80">
                    <span className="block text-slate-500">SPF</span>
                    <span className={`font-bold ${result.sender_forensics?.spf_status === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {result.sender_forensics?.spf_status || 'NONE'}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#04060F] border border-slate-800/80">
                    <span className="block text-slate-500">DKIM</span>
                    <span className={`font-bold ${result.sender_forensics?.dkim_status === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {result.sender_forensics?.dkim_status || 'NONE'}
                    </span>
                  </div>
                  <div className="p-2 rounded-lg bg-[#04060F] border border-slate-800/80">
                    <span className="block text-slate-500">DMARC</span>
                    <span className={`font-bold ${result.sender_forensics?.dmarc_status === 'PASS' ? 'text-emerald-400' : 'text-rose-400'}`}>
                      {result.sender_forensics?.dmarc_status || 'NONE'}
                    </span>
                  </div>
                </div>
                <p className="text-[10px] text-slate-400 mt-2 font-mono leading-relaxed">
                  {result.sender_forensics?.auth_summary}
                </p>
              </div>
            </div>

            {/* Right: Extracted Links & Destination Forensics */}
            <div className="p-4 rounded-xl glass-subcard space-y-3">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
                <h5 className="text-xs font-semibold text-slate-300 uppercase tracking-wider font-mono flex items-center gap-2">
                  <ExternalLink className="w-4 h-4 text-cyan-400" />
                  Hyperlink Infrastructure & Destination Analysis
                </h5>
                <span className="text-[11px] font-mono text-slate-500">
                  {result.link_forensics?.length || 0} Extracted
                </span>
              </div>

              {result.link_forensics && result.link_forensics.length > 0 ? (
                <div className="space-y-2.5 max-h-[280px] overflow-y-auto">
                  {result.link_forensics.map((link, i) => (
                    <div key={i} className="p-3 rounded-lg bg-[#04060F] border border-slate-800/80 space-y-2 text-xs font-mono">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-200 font-bold truncate max-w-[200px]" title={link.url}>
                          {link.url}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded font-bold border ${
                          link.security_verdict === 'MALICIOUS'
                            ? 'bg-rose-950 text-rose-300 border-rose-800/40'
                            : link.security_verdict === 'SUSPICIOUS'
                              ? 'bg-amber-950 text-amber-300 border-amber-800/40'
                              : 'bg-emerald-950 text-emerald-300 border-emerald-800/40'
                        }`}>
                          {link.security_verdict}
                        </span>
                      </div>
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {link.badges?.map((badge, bIdx) => (
                          <span
                            key={bIdx}
                            className={`text-[9px] px-2 py-0.5 rounded border font-bold ${
                              badge.includes('RAW IP') || badge.includes('HIGH-RISK') || badge.includes('TYPOSQUAT')
                                ? 'bg-rose-950/60 text-rose-300 border-rose-800/50'
                                : 'bg-slate-800 text-slate-300 border-slate-700'
                            }`}
                          >
                            {badge}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-4 rounded-lg bg-[#04060F] border border-slate-800/60 text-center text-xs text-slate-500 font-mono">
                  No hyperlinks detected in message content.
                </div>
              )}
            </div>
          </div>

          {/* Structured Forensic Verdict: 3 Severity-Ranked Root Cause Cards */}
          <div>
            <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 font-mono flex items-center gap-2">
              <Terminal className="w-4 h-4 text-violet-400" />
              Forensic Root Cause Findings (Severity-Ranked Proof)
            </h5>
            {result.root_causes && result.root_causes.length > 0 ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.root_causes.map((cause, i) => (
                  <div key={i} className="p-4 rounded-xl glass-subcard space-y-2 flex flex-col justify-between">
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between">
                        <span className="text-[10px] font-mono text-slate-500 uppercase tracking-wider font-bold">
                          {cause.category}
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                          cause.severity === 'CRITICAL'
                            ? 'bg-rose-950 text-rose-300 border-rose-800/40'
                            : cause.severity === 'HIGH'
                              ? 'bg-amber-950 text-amber-300 border-amber-800/40'
                              : 'bg-indigo-950 text-indigo-300 border-indigo-800/40'
                        }`}>
                          {cause.severity}
                        </span>
                      </div>
                      <h6 className="font-bold text-xs text-slate-200">{cause.title}</h6>
                      <p className="text-[11px] text-slate-400 leading-relaxed">{cause.description}</p>
                    </div>
                    <div className="pt-2 border-t border-slate-800/60 text-[10px] font-mono space-y-1">
                      <div className="text-violet-300">
                        <span className="text-slate-500">Evidence: </span>{cause.evidence}
                      </div>
                      <div className="text-slate-400">
                        <span className="text-slate-500">Impact: </span>{cause.impact}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="space-y-1.5 text-xs">
                {result.threat_indicators?.map((indicator, idx) => (
                  <div key={idx} className="p-2.5 rounded-lg glass-subcard flex items-center gap-2 text-slate-300">
                    <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0" />
                    <span>{indicator}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Actionable SOC Defensive Playbook Checklist */}
          {result.defensive_actions && result.defensive_actions.length > 0 && (
            <div className="p-5 rounded-xl glass-subcard space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-slate-800/60">
                <h5 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  Actionable SOC Defensive Playbook Checklist
                </h5>
                <span className="text-[11px] font-mono text-slate-400">
                  {Object.values(completedActions).filter(Boolean).length} of {result.defensive_actions.length} Completed
                </span>
              </div>

              <div className="space-y-3">
                {result.defensive_actions.map((act, i) => {
                  const isDone = !!completedActions[i];
                  return (
                    <div
                      key={i}
                      className={`p-3.5 rounded-xl border transition-all ${
                        isDone
                          ? 'bg-emerald-950/20 border-emerald-800/40 opacity-75'
                          : 'bg-[#04060F] border-slate-800/80 hover:border-violet-800/50'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <input
                            type="checkbox"
                            checked={isDone}
                            onChange={() => toggleAction(i)}
                            className="mt-1 h-4 w-4 rounded border-slate-700 text-violet-600 focus:ring-violet-500 cursor-pointer"
                          />
                          <div>
                            <div className="flex items-center gap-2">
                              <span className={`text-xs font-bold ${isDone ? 'line-through text-slate-400' : 'text-slate-200'}`}>
                                {act.action}
                              </span>
                              <span className="text-[9px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-bold">
                                {act.type}
                              </span>
                            </div>
                            <p className="text-[11px] text-slate-400 mt-1 leading-relaxed">
                              {act.description}
                            </p>
                          </div>
                        </div>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold whitespace-nowrap ${
                          act.priority.includes('P1')
                            ? 'bg-rose-950 text-rose-300 border border-rose-800/40'
                            : 'bg-amber-950 text-amber-300 border border-amber-800/40'
                        }`}>
                          {act.priority}
                        </span>
                      </div>

                      {/* Automated Script Box */}
                      {act.automated_script && (
                        <div className="mt-2.5 p-2 rounded-lg bg-[#02040A] border border-slate-800/80 flex items-center justify-between gap-2 text-[10px] font-mono">
                          <code className="text-violet-300 truncate max-w-[85%]">{act.automated_script}</code>
                          <button
                            onClick={() => copyToClipboard(act.automated_script, i)}
                            className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center gap-1 transition-colors flex-shrink-0"
                            title="Copy remediation script"
                          >
                            {copiedIndex === i ? (
                              <Check className="w-3 h-3 text-emerald-400" />
                            ) : (
                              <Copy className="w-3 h-3" />
                            )}
                            <span>{copiedIndex === i ? 'Copied' : 'Copy'}</span>
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 4: Malicious URL Detection & Threat Intelligence System
// -------------------------------------------------------------
function UrlAnalysisModule({ backendOnline, onScanComplete }) {
  const [mode, setMode] = useState('single'); // 'single' | 'batch'
  const [urlInput, setUrlInput] = useState('');
  const [batchInput, setBatchInput] = useState('');
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [batchResult, setBatchResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeDossierTab, setActiveDossierTab] = useState('lexical'); // 'lexical' | 'network' | 'content'
  const [activeFwVendor, setActiveFwVendor] = useState('palo_alto'); // 'palo_alto' | 'cisco_asa' | 'iptables' | 'fortinet' | 'snort_suricata'
  const [copiedRemediation, setCopiedRemediation] = useState(false);
  const [batchFilter, setBatchFilter] = useState('ALL');

  const testPresets = [
    {
      label: 'Zero-Day Phish',
      url: 'http://192.168.1.100/secure-banking/login.xyz',
      desc: 'Bare IP + Credential Path'
    },
    {
      label: 'DGA Malware C2',
      url: 'http://xkz819mf01zlw919.top/beacon/gate.php',
      desc: 'High-Entropy DGA + High-Risk TLD'
    },
    {
      label: 'Homograph (Punycode)',
      url: 'https://xn--pypal-4ve.com/account-verification',
      desc: 'Cyrillic IDN Spoofing (pаypal)'
    },
    {
      label: 'Clean Domain',
      url: 'https://www.google.com',
      desc: 'Legitimate Global Service'
    }
  ];

  const handleAnalyzeSingle = async (targetUrl = null) => {
    const toScan = targetUrl || urlInput;
    if (!toScan.trim()) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);

    try {
      const res = await axios.post(`${API_BASE}/api/detect/url`, { url: toScan.trim() });
      setResult(res.data);
      if (onScanComplete) {
        onScanComplete({
          id: res.data.analysis_id,
          module: 'Malicious URL Detection',
          target_name: res.data.url,
          risk_level: res.data.risk_level,
          risk_score: res.data.risk_score,
          summary: `Tier: ${res.data.severity_tier || res.data.risk_level} • Score: ${res.data.risk_score}% • Domain: ${res.data.domain}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        });
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to communicate with URL heuristics service. Ensure backend is running.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleAnalyzeBatch = async () => {
    if (!batchInput.trim()) return;
    const urls = batchInput
      .split('\n')
      .map(u => u.trim())
      .filter(u => u.length > 0);

    if (urls.length === 0) return;
    setAnalyzing(true);
    setError(null);
    setBatchResult(null);

    try {
      const res = await axios.post(`${API_BASE}/api/detect/url/batch`, { urls });
      setBatchResult(res.data);
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to process batch URL analysis.');
    } finally {
      setAnalyzing(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopiedRemediation(true);
    setTimeout(() => setCopiedRemediation(false), 2000);
  };

  const downloadStixJson = () => {
    if (!result?.remediation?.stix_bundle) return;
    const blob = new Blob([JSON.stringify(result.remediation.stix_bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CyberSleuth_STIX21_${result.analysis_id}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportBatchCsv = () => {
    if (!batchResult?.results) return;
    const headers = ['URL', 'Severity_Tier', 'Risk_Score', 'Domain', 'Bare_IP', 'HTTPS', 'Primary_Threat'];
    const rows = batchResult.results.map(r => [
      `"${r.url}"`,
      r.severity_tier || r.risk_level,
      r.risk_score,
      `"${r.domain}"`,
      r.is_ip_address ? 'YES' : 'NO',
      r.has_https ? 'YES' : 'NO',
      `"${(r.threat_indicators && r.threat_indicators[0] ? r.threat_indicators[0].replace(/"/g, '""') : 'None')}"`
    ]);
    const csvContent = [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CyberSleuth_Batch_Triage_${batchResult.batch_id}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Top Header & Mode Toggle */}
      <div className="glass-panel-pro rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/60">
          <div>
            <div className="flex items-center gap-2">
              <Globe className="w-5 h-5 text-violet-400" />
              <h3 className="font-semibold text-white text-base">
                Advanced Malicious URL Detection & Threat Intelligence
              </h3>
            </div>
            <p className="text-xs text-slate-400 mt-1">
              Multi-layered zero-day phishing, credential harvesting, DGA entropy, Punycode homograph, and bulletproof infrastructure forensics.
            </p>
          </div>
          <div className="flex items-center bg-slate-900 border border-slate-800 rounded-xl p-1 text-xs font-mono">
            <button
              onClick={() => setMode('single')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mode === 'single'
                  ? 'bg-violet-600 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Real-Time Scanner
            </button>
            <button
              onClick={() => setMode('batch')}
              className={`px-3 py-1.5 rounded-lg transition-all ${
                mode === 'batch'
                  ? 'bg-violet-600 text-white font-bold shadow'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Batch / CSV Triage
            </button>
          </div>
        </div>

        {/* SINGLE MODE SCANNER */}
        {mode === 'single' && (
          <div className="space-y-4 pt-4">
            <label className="block text-xs font-medium text-slate-300 font-mono">
              Target URL, FQDN or Bare IP Host
            </label>
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleAnalyzeSingle()}
                  placeholder="e.g. http://192.168.1.100/secure-banking/login.xyz or https://xn--pypal-4ve.com"
                  className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono pr-10"
                />
                {urlInput && (
                  <button
                    onClick={() => setUrlInput('')}
                    className="absolute right-3 top-2.5 text-slate-500 hover:text-slate-300 text-xs"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
              <button
                onClick={() => handleAnalyzeSingle()}
                disabled={!urlInput.trim() || analyzing}
                className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs font-mono flex items-center justify-center gap-2 flex-shrink-0"
              >
                {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Globe className="w-4 h-4" />}
                {analyzing ? 'Inspecting Multi-Vector Intelligence...' : 'Run Deep Threat Audit'}
              </button>
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-2 pt-1">
              <span className="text-[11px] text-slate-400 font-mono">SOC Threat Presets:</span>
              {testPresets.map((preset, i) => (
                <button
                  key={i}
                  onClick={() => {
                    setUrlInput(preset.url);
                    handleAnalyzeSingle(preset.url);
                  }}
                  className="text-[10px] font-mono text-violet-300 hover:text-white bg-[#070A18] hover:bg-violet-950/60 px-2.5 py-1 rounded-lg border border-violet-950/40 transition-colors flex items-center gap-1.5"
                  title={preset.desc}
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-violet-400" />
                  <span>{preset.label}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* BATCH MODE SCANNER */}
        {mode === 'batch' && (
          <div className="space-y-4 pt-4">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-medium text-slate-300 font-mono">
                Paste Multiple URLs (One Per Line)
              </label>
              <button
                onClick={() => {
                  setBatchInput(
                    "http://192.168.1.100/secure-banking/login.xyz\n" +
                    "http://xkz819mf01zlw919.top/beacon/gate.php\n" +
                    "https://xn--pypal-4ve.com/account-verification\n" +
                    "https://www.google.com\n" +
                    "http://paypal-security-check.cfd/auth/signin"
                  );
                }}
                className="text-[10px] text-violet-400 hover:text-violet-300 font-mono underline"
              >
                Load Sample Incident Batch (5 URLs)
              </button>
            </div>
            <textarea
              rows={5}
              value={batchInput}
              onChange={(e) => setBatchInput(e.target.value)}
              placeholder="https://example1.com&#10;http://192.168.1.1/login.php&#10;https://suspicious-domain.xyz"
              className="w-full px-3.5 py-2.5 rounded-xl glass-input text-xs font-mono"
            />
            <div className="flex justify-between items-center">
              <span className="text-[11px] font-mono text-slate-500">
                {batchInput.split('\n').filter(u => u.trim()).length} URLs ready to triage
              </span>
              <button
                onClick={handleAnalyzeBatch}
                disabled={!batchInput.trim() || analyzing}
                className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs font-mono flex items-center gap-2"
              >
                {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
                {analyzing ? 'Triaging Batch Queue...' : 'Triage Batch URLs'}
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="mt-4 p-3 bg-rose-950/50 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>

      {/* BATCH TRIAGE RESULTS TABLE */}
      {mode === 'batch' && batchResult && (
        <div className="glass-panel-pro rounded-2xl p-6 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
            <div>
              <span className="text-[10px] font-mono text-violet-400">Batch ID: #{batchResult.batch_id}</span>
              <h4 className="text-base font-bold text-white mt-0.5">Automated SOC Triage Queue</h4>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={exportBatchCsv}
                className="px-3 py-1.5 rounded-lg bg-violet-950/60 hover:bg-violet-900/60 border border-violet-800/40 text-violet-200 text-xs font-mono flex items-center gap-1.5"
              >
                <Download className="w-3.5 h-3.5 text-violet-400" />
                <span>Export Triage CSV</span>
              </button>
            </div>
          </div>

          {/* Quick Filter Counts */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
            <div
              onClick={() => setBatchFilter('ALL')}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                batchFilter === 'ALL' ? 'bg-violet-950/50 border-violet-700' : 'bg-[#070A18] border-violet-950/40'
              }`}
            >
              <span className="text-slate-400 text-[10px] block">Total Scanned:</span>
              <span className="text-lg font-bold text-white">{batchResult.total_analyzed ?? batchResult.total_scanned ?? batchResult.results?.length ?? 0}</span>
            </div>
            <div
              onClick={() => setBatchFilter('CRITICAL')}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                batchFilter === 'CRITICAL' ? 'bg-rose-950/50 border-rose-700' : 'bg-[#070A18] border-violet-950/40'
              }`}
            >
              <span className="text-rose-400 text-[10px] block">Critical / High Risk:</span>
              <span className="text-lg font-bold text-rose-300">{batchResult.malicious_count ?? batchResult.high_risk_count ?? 0}</span>
            </div>
            <div
              onClick={() => setBatchFilter('SUSPICIOUS')}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                batchFilter === 'SUSPICIOUS' ? 'bg-amber-950/50 border-amber-700' : 'bg-[#070A18] border-violet-950/40'
              }`}
            >
              <span className="text-amber-400 text-[10px] block">Suspicious:</span>
              <span className="text-lg font-bold text-amber-300">{batchResult.suspicious_count}</span>
            </div>
            <div
              onClick={() => setBatchFilter('SAFE')}
              className={`p-3 rounded-xl border cursor-pointer transition-all ${
                batchFilter === 'SAFE' ? 'bg-emerald-950/50 border-emerald-700' : 'bg-[#070A18] border-violet-950/40'
              }`}
            >
              <span className="text-emerald-400 text-[10px] block">Safe / Clean:</span>
              <span className="text-lg font-bold text-emerald-300">{batchResult.safe_count}</span>
            </div>
          </div>

          {/* Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-800/80">
            <table className="w-full text-left text-xs font-mono">
              <thead className="bg-[#070A18] text-slate-400 border-b border-slate-800 uppercase text-[10px]">
                <tr>
                  <th className="py-2.5 px-3">Target URL</th>
                  <th className="py-2.5 px-3">Tier</th>
                  <th className="py-2.5 px-3">Risk Score</th>
                  <th className="py-2.5 px-3">Primary Trigger</th>
                  <th className="py-2.5 px-3 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 bg-[#0B1021]/60">
                {batchResult.results
                  .filter(r => {
                    if (batchFilter === 'ALL') return true;
                    if (batchFilter === 'CRITICAL') return r.severity_tier === 'CRITICAL' || r.severity_tier === 'HIGH_RISK';
                    if (batchFilter === 'SUSPICIOUS') return r.severity_tier === 'SUSPICIOUS';
                    if (batchFilter === 'SAFE') return r.severity_tier === 'SAFE';
                    return true;
                  })
                  .map((item, idx) => (
                    <tr key={idx} className="hover:bg-[#121B34] transition-colors">
                      <td className="py-2.5 px-3 text-slate-200 max-w-xs truncate" title={item.url}>
                        {item.url}
                      </td>
                      <td className="py-2.5 px-3">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold border ${
                          item.severity_tier === 'CRITICAL'
                            ? 'bg-rose-950 text-rose-300 border-rose-800/50'
                            : item.severity_tier === 'HIGH_RISK'
                              ? 'bg-rose-950/60 text-rose-300 border-rose-800/30'
                              : item.severity_tier === 'SUSPICIOUS'
                                ? 'bg-amber-950 text-amber-300 border-amber-800/40'
                                : 'bg-emerald-950 text-emerald-300 border-emerald-800/40'
                        }`}>
                          {item.severity_tier || item.risk_level}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 font-bold text-white">{item.risk_score}%</td>
                      <td className="py-2.5 px-3 text-slate-400 max-w-sm truncate" title={item.threat_indicators?.[0]}>
                        {item.threat_indicators?.[0] || 'Clean heuristics'}
                      </td>
                      <td className="py-2.5 px-3 text-right">
                        <button
                          onClick={() => {
                            setResult(item);
                            setUrlInput(item.url);
                            setMode('single');
                          }}
                          className="px-2.5 py-1 rounded-lg bg-violet-950 hover:bg-violet-900 border border-violet-800/50 text-violet-300 text-[10px]"
                        >
                          Dossier
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* SINGLE RESULT VIEW: ADVANCED ANALYST DOSSIER */}
      {mode === 'single' && result && (
        <div className="space-y-6">
          {/* 1. Threat Gauge & Verdict Banner */}
          <div className="glass-panel-pro animate-result-enter rounded-2xl p-6 space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/60">
              <div>
                <span className="text-[10px] font-mono text-violet-400">Analysis ID: #{result.analysis_id}</span>
                <h4 className="text-base font-bold text-white mt-0.5 truncate max-w-xl font-mono" title={result.url}>
                  {result.url}
                </h4>
              </div>
              <div className="flex items-center gap-2">
                <span className={`px-3 py-1 rounded-lg text-xs font-mono font-bold border ${
                  result.severity_tier === 'CRITICAL'
                    ? 'bg-rose-950 text-rose-300 border-rose-700 shadow-lg shadow-rose-950/50'
                    : result.severity_tier === 'HIGH_RISK'
                      ? 'bg-rose-950/80 text-rose-300 border-rose-800/60'
                      : result.severity_tier === 'SUSPICIOUS'
                        ? 'bg-amber-950 text-amber-300 border-amber-700'
                        : 'bg-emerald-950 text-emerald-300 border-emerald-700'
                }`}>
                  {result.severity_tier || result.risk_level} SEVERITY
                </span>
                <RiskBadge level={result.risk_level} score={result.risk_score} />
              </div>
            </div>

            {/* Threat Gauge & Multi-Vector Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
              {/* Radial Threat Probability */}
              <div className="p-5 rounded-2xl glass-subcard flex items-center justify-between">
                <div>
                  <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider block">
                    Calibrated Threat Risk
                  </span>
                  <div className="text-3xl font-black font-mono text-white mt-1">
                    {result.risk_score}%
                  </div>
                  <span className={`text-[11px] font-mono font-semibold ${
                    result.risk_score >= 70 ? 'text-rose-400' : (result.risk_score >= 40 ? 'text-amber-400' : 'text-emerald-400')
                  }`}>
                    {result.risk_score >= 70 ? 'High Malicious Probability' : (result.risk_score >= 40 ? 'Suspicious Indicators Detected' : 'Verified Benign Destination')}
                  </span>
                </div>

                {/* Circular Mini Gauge */}
                <div className="relative w-20 h-20 flex items-center justify-center">
                  <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                    <path
                      className="text-slate-800"
                      strokeWidth="3.5"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                    <path
                      className={result.risk_score >= 70 ? 'text-rose-500' : (result.risk_score >= 40 ? 'text-amber-500' : 'text-emerald-500')}
                      strokeDasharray={`${result.risk_score}, 100`}
                      strokeWidth="3.5"
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="none"
                      d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                    />
                  </svg>
                  <span className="absolute text-xs font-mono font-bold text-white">
                    {result.risk_score}%
                  </span>
                </div>
              </div>

              {/* 3 Vector Sub-Scores */}
              <div className="lg:col-span-2 grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="p-4 rounded-xl glass-subcard space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>1. Lexical & Homograph</span>
                    <span className="font-bold text-slate-200">
                      {result.vector_subscores?.lexical ?? result.vector_subscores?.lexical_score ?? 0}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-violet-500 transition-all duration-500"
                      style={{ width: `${result.vector_subscores?.lexical ?? result.vector_subscores?.lexical_score ?? 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    Entropy, DGA & Char Ratio
                  </span>
                </div>

                <div className="p-4 rounded-xl glass-subcard space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>2. Network & SSL</span>
                    <span className="font-bold text-slate-200">
                      {result.vector_subscores?.network_ssl ?? result.vector_subscores?.network_ssl_score ?? 0}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-cyan-500 transition-all duration-500"
                      style={{ width: `${result.vector_subscores?.network_ssl ?? result.vector_subscores?.network_ssl_score ?? 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    WHOIS Age, DNS & Certs
                  </span>
                </div>

                <div className="p-4 rounded-xl glass-subcard space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                    <span>3. Content & DOM</span>
                    <span className="font-bold text-slate-200">
                      {result.vector_subscores?.content_behavioral ?? result.vector_subscores?.content_behavioral_score ?? 0}%
                    </span>
                  </div>
                  <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-rose-500 transition-all duration-500"
                      style={{ width: `${result.vector_subscores?.content_behavioral ?? result.vector_subscores?.content_behavioral_score ?? 0}%` }}
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono block">
                    Iframes, Form Actions & JS
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* 2. Explainable AI (SHAP-Style Feature Contribution Waterfall) */}
          {result.xai_feature_contributions && result.xai_feature_contributions.length > 0 && (
            <div className="glass-panel-pro rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h5 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-violet-400" />
                    Explainable AI (XAI) Feature Contribution Waterfall (SHAP Breakdown)
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    Additive risk weights driving the calibrated verdict from prior base probability.
                  </p>
                </div>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-violet-950 text-violet-300 border border-violet-800/40">
                  SHAP Additive Model
                </span>
              </div>

              <div className="space-y-2 pt-2">
                {result.xai_feature_contributions.map((feat, idx) => {
                  const weightVal = feat.weight_percent ?? feat.contribution ?? 0;
                  const isPositive = weightVal >= 0;
                  const absWeight = Math.min(100, Math.abs(weightVal) * 2.5); // scale for visibility
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-xl glass-subcard flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs font-mono"
                    >
                      <div className="space-y-0.5 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded uppercase border ${
                            feat.category === 'LEXICAL'
                              ? 'bg-violet-950 text-violet-300 border-violet-800/40'
                              : feat.category === 'NETWORK'
                                ? 'bg-cyan-950 text-cyan-300 border-cyan-800/40'
                                : 'bg-rose-950 text-rose-300 border-rose-800/40'
                          }`}>
                            {feat.category}
                          </span>
                          <span className="font-bold text-slate-200">{feat.feature}</span>
                        </div>
                        <p className="text-[11px] text-slate-400 font-sans">{feat.description}</p>
                      </div>

                      <div className="flex items-center gap-3 sm:w-48 justify-end flex-shrink-0">
                        {/* Horizontal delta bar */}
                        <div className="w-24 h-2 bg-slate-800 rounded-full overflow-hidden flex">
                          {isPositive ? (
                            <div
                              className="h-full bg-rose-500 rounded-full"
                              style={{ width: `${absWeight}%` }}
                            />
                          ) : (
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${absWeight}%` }}
                            />
                          )}
                        </div>
                        <span className={`text-xs font-bold w-14 text-right ${isPositive ? 'text-rose-400' : 'text-emerald-400'}`}>
                          {feat.attribution ?? (isPositive ? `+${weightVal}%` : `${weightVal}%`)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* 3. Three-Tab Forensic Deep Dive Dossier */}
          <div className="glass-panel-pro rounded-2xl p-6 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
              <h5 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Target className="w-4 h-4 text-violet-400" />
                Forensic Deep Dive Dossier
              </h5>
              <div className="flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-[10px] font-mono">
                <button
                  onClick={() => setActiveDossierTab('lexical')}
                  className={`px-3 py-1 rounded transition-all ${
                    activeDossierTab === 'lexical' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Lexical & Homographs
                </button>
                <button
                  onClick={() => setActiveDossierTab('network')}
                  className={`px-3 py-1 rounded transition-all ${
                    activeDossierTab === 'network' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Network & SSL Intel
                </button>
                <button
                  onClick={() => setActiveDossierTab('content')}
                  className={`px-3 py-1 rounded transition-all ${
                    activeDossierTab === 'content' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Content & DOM Crawler
                </button>
              </div>
            </div>

            {/* TAB 1: LEXICAL & HOMOGRAPH */}
            {activeDossierTab === 'lexical' && result.lexical_analysis && (
              <div className="space-y-4 text-xs font-mono">
                {/* Homograph banner if detected */}
                {result.lexical_analysis.homograph_detected && (
                  <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-800/60 text-rose-300 flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-rose-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <h6 className="font-bold text-xs uppercase">Homograph IDN Spoofing Attack Detected</h6>
                      <p className="text-[11px] opacity-90 mt-0.5">
                        Attacker is masquerading as <strong>{result.lexical_analysis.target_brand}</strong> using Cyrillic/Greek lookalike Unicode characters decoded from: <code className="bg-black/60 px-1 py-0.5 rounded">{result.lexical_analysis.decoded_punycode}</code>
                      </p>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Shannon Entropy:</span>
                    <span className="text-white font-semibold text-sm">
                      {result.lexical_analysis.entropy} bits
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.lexical_analysis.entropy > 4.0 ? 'High (DGA / Obfuscated)' : 'Natural Range'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">URL Length:</span>
                    <span className="text-white font-semibold text-sm">
                      {result.lexical_analysis.url_length} chars
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      Subdomains: {result.lexical_analysis.subdomain_depth}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Punycode (IDN):</span>
                    <span className={`font-semibold text-sm ${result.lexical_analysis.is_punycode ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.lexical_analysis.is_punycode ? 'xn-- Present' : 'Standard ASCII'}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5 truncate">
                      {result.lexical_analysis.decoded_punycode || 'None'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Top-Level Domain (TLD):</span>
                    <span className={`font-semibold text-sm ${result.lexical_analysis.suspicious_tld ? 'text-amber-400' : 'text-slate-200'}`}>
                      {result.tld || 'Unknown'}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.lexical_analysis.suspicious_tld ? 'Abuse-Prone Registry' : 'Standard Registry'}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: NETWORK & INFRASTRUCTURE */}
            {activeDossierTab === 'network' && result.network_intelligence && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Domain Age:</span>
                    <span className={`font-semibold text-sm ${result.network_intelligence.is_newly_registered ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.network_intelligence.domain_age_days} Days
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.network_intelligence.is_newly_registered ? '⚠️ Brand New (<30 Days)' : 'Aged / Established'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">IP & ASN:</span>
                    <span className="text-white font-semibold text-sm">
                      {result.network_intelligence.ip_address}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5 truncate">
                      {result.network_intelligence.asn_number} • {result.network_intelligence.asn_org}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">SSL Certificate:</span>
                    <span className={`font-semibold text-sm ${result.network_intelligence.ssl_free_cert ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {result.network_intelligence.ssl_issuer}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.network_intelligence.ssl_free_cert ? 'Automated Free Cert on Brand' : 'Valid Enterprise TLS'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Hosting Reputation:</span>
                    <span className={`font-semibold text-sm ${result.network_intelligence.bulletproof_hosting_suspected ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.network_intelligence.bulletproof_hosting_suspected ? 'Bulletproof Host' : 'Standard Tier-1'}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      GeoIP: {result.network_intelligence.country}
                    </span>
                  </div>
                </div>

                {/* DNS Records */}
                <div className="p-3 rounded-xl glass-subcard space-y-1">
                  <span className="text-slate-400 text-[10px] uppercase block">Resolved DNS Records:</span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500">A Record: </span>
                      {result.network_intelligence.dns_records?.a_record || (Array.isArray(result.network_intelligence.dns_records?.A) ? result.network_intelligence.dns_records.A.join(', ') : result.network_intelligence.ip_address || 'None')}
                    </div>
                    <div>
                      <span className="text-slate-500">MX Record: </span>
                      {result.network_intelligence.dns_records?.mx_found ? 'Active MX Mail Exchanger' : (Array.isArray(result.network_intelligence.dns_records?.MX) ? result.network_intelligence.dns_records.MX.join(', ') : 'No MX Records (Phishing Indicator)')}
                    </div>
                    <div>
                      <span className="text-slate-500">SPF / DMARC: </span>
                      {result.network_intelligence.dns_records?.spf_found ? 'Active SPF Policy' : 'None / Spoofable Origin'}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: CONTENT & DOM BEHAVIORAL */}
            {activeDossierTab === 'content' && result.content_behavioral_analysis && (
              <div className="space-y-4 text-xs font-mono">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Obfuscated JS:</span>
                    <span className={`font-semibold text-sm ${result.content_behavioral_analysis.obfuscated_js_detected ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.content_behavioral_analysis.obfuscated_js_detected ? 'Detected (eval/pack)' : 'Clean'}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5 truncate">
                      {result.content_behavioral_analysis.obfuscated_signatures?.join(', ') || 'No packed scripts'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Zero-Pixel Iframes:</span>
                    <span className={`font-semibold text-sm ${result.content_behavioral_analysis.hidden_iframes_count > 0 ? 'text-rose-400' : 'text-emerald-400'}`}>
                      {result.content_behavioral_analysis.hidden_iframes_count} Hidden
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.content_behavioral_analysis.hidden_iframes_count > 0 ? 'Clickjacking / Overlay' : 'No invisible frames'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Form Action POST:</span>
                    <span className={`font-semibold text-sm truncate block ${result.content_behavioral_analysis.form_action_mismatch ? 'text-rose-400' : 'text-slate-300'}`}>
                      {result.content_behavioral_analysis.form_action_target || 'No Forms'}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.content_behavioral_analysis.form_action_mismatch ? '⚠️ Cross-Origin Harvester' : 'Internal Action'}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl glass-subcard">
                    <span className="text-slate-400 text-[10px] block">Favicon / Brand Hash:</span>
                    <span className={`font-semibold text-sm ${result.content_behavioral_analysis.favicon_hash_matched ? 'text-rose-400' : 'text-slate-300'}`}>
                      {result.content_behavioral_analysis.impersonated_brand || 'None'}
                    </span>
                    <span className="text-[9px] text-slate-500 block mt-0.5">
                      {result.content_behavioral_analysis.favicon_hash_matched ? 'Brand Cloned' : 'No Brand Hash Match'}
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl glass-subcard text-[11px] text-slate-300">
                  <span className="text-slate-500 block text-[10px] uppercase mb-1">Headless DOM Inspection Trace:</span>
                  <p className="leading-relaxed font-sans">{result.content_behavioral_analysis.dom_status}</p>
                </div>
              </div>
            )}
          </div>

          {/* 4. Actionable Remediation Panel (STIX 2.1, Firewalls & Abuse Report) */}
          {result.remediation && (
            <div className="glass-panel-pro rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/60">
                <div>
                  <h5 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono flex items-center gap-2">
                    <Shield className="w-4 h-4 text-emerald-400" />
                    Actionable Threat Remediation & Defense Engineering
                  </h5>
                  <p className="text-[11px] text-slate-400 mt-0.5">
                    1-click STIX 2.1 intelligence sharing, enterprise firewall drop rules, and RFC 2142 abuse report.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={downloadStixJson}
                    className="px-3 py-1.5 rounded-lg bg-violet-950/60 hover:bg-violet-900/60 border border-violet-800/40 text-violet-200 text-xs font-mono flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5 text-violet-400" />
                    <span>Download STIX 2.1 JSON</span>
                  </button>
                </div>
              </div>

              {/* Vendor Selector & Code Container */}
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-[10px] font-mono">
                    <button
                      onClick={() => setActiveFwVendor('palo_alto')}
                      className={`px-2.5 py-1 rounded ${activeFwVendor === 'palo_alto' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                    >
                      Palo Alto
                    </button>
                    <button
                      onClick={() => setActiveFwVendor('cisco_asa')}
                      className={`px-2.5 py-1 rounded ${activeFwVendor === 'cisco_asa' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                    >
                      Cisco ASA
                    </button>
                    <button
                      onClick={() => setActiveFwVendor('iptables')}
                      className={`px-2.5 py-1 rounded ${activeFwVendor === 'iptables' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                    >
                      iptables
                    </button>
                    <button
                      onClick={() => setActiveFwVendor('fortinet')}
                      className={`px-2.5 py-1 rounded ${activeFwVendor === 'fortinet' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                    >
                      Fortinet
                    </button>
                    <button
                      onClick={() => setActiveFwVendor('snort_suricata')}
                      className={`px-2.5 py-1 rounded ${activeFwVendor === 'snort_suricata' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                    >
                      Snort/Suricata
                    </button>
                    <button
                      onClick={() => setActiveFwVendor('whois_abuse')}
                      className={`px-2.5 py-1 rounded ${activeFwVendor === 'whois_abuse' ? 'bg-amber-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                    >
                      WHOIS Abuse Email
                    </button>
                  </div>

                  <button
                    onClick={() => {
                      const textToCopy = activeFwVendor === 'whois_abuse'
                        ? result.remediation.whois_abuse_report
                        : result.remediation.firewall_rules[activeFwVendor];
                      copyToClipboard(textToCopy);
                    }}
                    className="px-2.5 py-1 rounded-lg bg-[#070A18] hover:bg-slate-800 border border-slate-700 text-slate-300 text-[10px] font-mono flex items-center gap-1.5"
                  >
                    {copiedRemediation ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5 text-slate-400" />}
                    <span>{copiedRemediation ? 'Copied Rule!' : 'Copy Rule'}</span>
                  </button>
                </div>

                <pre className="p-4 rounded-xl bg-[#04060F] border border-slate-800 text-[11px] font-mono text-emerald-400 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                  {activeFwVendor === 'whois_abuse'
                    ? result.remediation.whois_abuse_report
                    : result.remediation.firewall_rules[activeFwVendor]}
                </pre>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 5: AI Image Detection & Explainable Multi-Signal Forensics
// -------------------------------------------------------------
function ImageForensicsModule({ backendOnline, onScanComplete }) {
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeView, setActiveView] = useState('original'); // 'original' | 'gradcam' | 'fft' | 'noise'

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 25 * 1024 * 1024) {
        setError('Defensive restriction: Image exceeds maximum upload limit of 25MB.');
        return;
      }
      setImageFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
      setResult(null);
      setActiveView('original');
    }
  };

  // Synthetic 1-click test sample generator
  const loadSampleImage = (isAi = true) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 400;
      canvas.height = 400;
      const ctx = canvas.getContext('2d');

      if (isAi) {
        // Draw synthetic generative diffusion-like patterns with high-frequency grid artifacts
        const grad = ctx.createLinearGradient(0, 0, 400, 400);
        grad.addColorStop(0, '#f97316');
        grad.addColorStop(0.5, '#ec4899');
        grad.addColorStop(1, '#8b5cf6');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 400, 400);

        // Add periodic checkerboard upsampling artifacts
        ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
        for (let x = 0; x < 400; x += 10) {
          for (let y = 0; y < 400; y += 10) {
            if ((x / 10 + y / 10) % 2 === 0) {
              ctx.fillRect(x, y, 10, 10);
            }
          }
        }
      } else {
        // Natural photographic scene with natural sensor noise
        const grad = ctx.createRadialGradient(200, 200, 20, 200, 200, 250);
        grad.addColorStop(0, '#1e293b');
        grad.addColorStop(1, '#020617');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 400, 400);

        const imgData = ctx.getImageData(0, 0, 400, 400);
        const data = imgData.data;
        for (let i = 0; i < data.length; i += 4) {
          const noise = (Math.random() - 0.5) * 30;
          data[i] = Math.max(0, Math.min(255, data[i] + noise));
          data[i+1] = Math.max(0, Math.min(255, data[i+1] + noise));
          data[i+2] = Math.max(0, Math.min(255, data[i+2] + noise));
        }
        ctx.putImageData(imgData, 0, 0);
      }

      canvas.toBlob((blob) => {
        if (!blob) return;
        const filename = isAi ? 'synthetic_diffusion_sample.png' : 'authentic_dslr_capture.jpg';
        const fileObj = new File([blob], filename, { type: isAi ? 'image/png' : 'image/jpeg' });
        setImageFile(fileObj);
        setPreviewUrl(URL.createObjectURL(blob));
        setError(null);
        setResult(null);
        setActiveView('original');
      }, isAi ? 'image/png' : 'image/jpeg');
    } catch (e) {
      console.error('Sample generation error:', e);
    }
  };

  const handleAnalyze = async () => {
    if (!imageFile) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);

    const formData = new FormData();
    formData.append('file', imageFile);

    try {
      const res = await axios.post(`${API_BASE}/api/detect/image`, formData);
      setResult(res.data);
      if (res.data.gradcam_overlay_base64) {
        setActiveView('gradcam');
      }
      if (onScanComplete) {
        onScanComplete({
          id: res.data.analysis_id,
          module: 'AI Image Forensics',
          target_name: res.data.filename,
          risk_level: res.data.risk_level,
          risk_score: res.data.risk_score,
          summary: `Verdict: ${res.data.verdict} • AI: ${res.data.ai_probability}% • CNN: ${res.data.spatial_cnn_score}%`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        });
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to inspect image. Please verify that the backend server is running on port 8000.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Active view image source selector
  const getViewSource = () => {
    if (!result) return previewUrl;
    switch (activeView) {
      case 'gradcam':
        return result.gradcam_overlay_base64 || result.original_image_base64 || previewUrl;
      case 'fft':
        return result.fft_spectrum_base64 || result.original_image_base64 || previewUrl;
      case 'noise':
        return result.noise_residual_base64 || result.original_image_base64 || previewUrl;
      case 'original':
      default:
        return result.original_image_base64 || previewUrl;
    }
  };

  const getViewCaption = () => {
    switch (activeView) {
      case 'gradcam':
        return '🔥 Grad-CAM Heatmap: Thermal class activation overlay from EfficientNet-B0 conv backbone. Warm regions (red/yellow) indicate spatial pixel clusters triggering generative classification.';
      case 'fft':
        return '🌌 2D FFT Spectrum: Log-magnitude frequency spectrum (Viridis colormap). Highlights periodic grid artifacts and checkerboard energy distributions typical of GAN/Diffusion upsampling.';
      case 'noise':
        return '🔬 Noise / ELA Map: Error Level Analysis and high-pass Laplacian noise residual (Inferno colormap). Exposes local sensor noise discrepancies, compression boundaries, and synthetic smoothing non-uniformity.';
      case 'original':
      default:
        return `📷 Original Image: Raw input photograph (${result?.dimensions || 'Resolution pending'}). Evaluates anatomical geometry, natural lighting continuity, and lens characteristics.`;
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel-pro rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div>
            <h3 className="font-semibold text-white text-base">AI Image Manipulation & Explainable EXIF Forensics</h3>
            <p className="text-xs text-slate-400">
              Multi-signal explainability engine combining EfficientNet-B0 CNN (Grad-CAM), 2D Fast Fourier Transform (FFT) frequency analysis, and Error Level Analysis (ELA) sensor noise residuals.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadSampleImage(true)}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test AI Image</span>
            </button>
            <button
              onClick={() => loadSampleImage(false)}
              className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test Real Photo</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mt-6">
          <div className="glass-dropzone rounded-2xl p-6 text-center relative cursor-pointer group overflow-hidden">
            <input 
              type="file" 
              accept="image/*"
              onChange={handleImageChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="w-12 h-12 rounded-xl bg-violet-950/40 border border-violet-800/30 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <ImageIcon className="w-6 h-6 text-violet-400" />
            </div>
            <p className="text-xs font-medium text-slate-200">
              {imageFile ? imageFile.name : 'Select or drop an image (.png, .jpg, .webp)'}
            </p>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">Maximum 25MB • Raw EXIF & Pixel Extraction</p>
          </div>

          <div className="h-48 rounded-xl overflow-hidden border border-violet-950/40 bg-black/40 flex items-center justify-center p-2 relative">
            {previewUrl ? (
              <img src={previewUrl} alt="Preview" className="max-h-full object-contain rounded-lg" />
            ) : (
              <div className="text-center text-slate-500">
                <Camera className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-mono">Image preview will render here upon upload</p>
              </div>
            )}
          </div>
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
            disabled={!imageFile || analyzing}
            className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2 font-mono"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Layers className="w-4 h-4" />}
            {analyzing ? 'Executing Multi-Signal Decomposition...' : 'Run Explainable Forensics'}
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-panel-pro animate-result-enter rounded-2xl p-6 space-y-6">
          {/* Analysis Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
            <div>
              <span className="text-[11px] font-mono text-violet-400">Analysis ID: #{result.analysis_id}</span>
              <h4 className="text-base font-bold text-white mt-0.5">{result.filename}</h4>
            </div>
            <RiskBadge level={result.risk_level} score={result.risk_score} />
          </div>

          {/* Calibrated Forensic Verdict Banner */}
          <div className={`p-4 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
            result.ai_manipulation_suspected 
              ? 'bg-rose-950/40 border-rose-800/60 text-rose-300' 
              : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT'
                ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
          }`}>
            <div className="flex items-center gap-3">
              {result.ai_manipulation_suspected ? (
                <ShieldAlert className="w-7 h-7 text-rose-400 flex-shrink-0" />
              ) : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT' ? (
                <AlertCircle className="w-7 h-7 text-amber-400 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-7 h-7 text-emerald-400 flex-shrink-0" />
              )}
              <div>
                <h4 className="font-bold text-sm">
                  {result.ai_manipulation_suspected 
                    ? 'AI-Generated / Synthetic Image Detected' 
                    : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT'
                      ? 'Inconclusive / Neutral (Borderline Synthetic Indicators)'
                      : 'Authentic Real Photograph (Physical Sensor Verified)'}
                </h4>
                <p className="text-xs opacity-85 mt-0.5">
                  {result.camera_verified 
                    ? `Physical camera verified: ${result.camera_device}` 
                    : result.ai_manipulation_suspected 
                      ? 'Multi-signal consensus verified generative diffusion, upsampling grid peaks, or synthetic noise anomalies.'
                      : 'Natural photographic frequency characteristics and organic optical grain verified.'}
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0 pl-4 border-t sm:border-t-0 pt-2 sm:pt-0 border-white/10">
              <span className="text-2xl font-black font-mono">
                {result.ai_manipulation_suspected ? `${result.ai_probability}%` : `${(100 - result.ai_probability).toFixed(1)}%`}
              </span>
              <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-75 font-mono">
                {result.ai_manipulation_suspected ? 'AI Confidence' : 'Real Confidence'}
              </span>
            </div>
          </div>

          {/* AI vs Real Probability Bar */}
          <div className="p-4 rounded-xl glass-subcard space-y-2">
            <div className="flex justify-between text-xs font-mono font-medium">
              <span className="text-emerald-400">Authentic Real: {(100 - result.ai_probability).toFixed(1)}%</span>
              <span className="text-rose-400">AI-Generated: {result.ai_probability}%</span>
            </div>
            <div className="w-full h-3 bg-slate-900 rounded-full overflow-hidden flex border border-[#1E293B]">
              <div 
                className="bg-emerald-500 h-full transition-all duration-700" 
                style={{ width: `${Math.max(0, 100 - result.ai_probability)}%` }} 
              />
              <div 
                className="bg-rose-500 h-full transition-all duration-700" 
                style={{ width: `${Math.min(100, result.ai_probability)}%` }} 
              />
            </div>
          </div>

          {/* 1. Interactive 4-View Forensic Image Inspector */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h5 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider flex items-center gap-2">
                <Eye className="w-4 h-4 text-cyan-400" />
                Interactive 4-View Forensic Inspector
              </h5>

              {/* View Toggle Tabs */}
              <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#070A18] rounded-xl border border-violet-950/40">
                <button
                  onClick={() => setActiveView('original')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
                    activeView === 'original'
                      ? 'bg-violet-600 text-white shadow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5" />
                  <span>Original</span>
                </button>
                <button
                  onClick={() => setActiveView('gradcam')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
                    activeView === 'gradcam'
                      ? 'bg-rose-600 text-white shadow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-amber-300" />
                  <span>Grad-CAM</span>
                </button>
                <button
                  onClick={() => setActiveView('fft')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
                    activeView === 'fft'
                      ? 'bg-cyan-600 text-white shadow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Waves className="w-3.5 h-3.5" />
                  <span>2D FFT</span>
                </button>
                <button
                  onClick={() => setActiveView('noise')}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium flex items-center gap-1.5 transition-all ${
                    activeView === 'noise'
                      ? 'bg-indigo-600 text-white shadow'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Microscope className="w-3.5 h-3.5" />
                  <span>Noise / ELA</span>
                </button>
              </div>
            </div>

            {/* Inspector Display Canvas */}
            <div className="p-4 rounded-2xl glass-subcard space-y-3">
              <div className="h-80 sm:h-96 w-full rounded-xl overflow-hidden bg-black/60 border border-violet-900/20 flex items-center justify-center relative group">
                <img 
                  src={getViewSource()} 
                  alt={activeView} 
                  className="max-h-full max-w-full object-contain rounded-lg transition-transform duration-300 group-hover:scale-[1.02]" 
                />
                <div className="absolute top-3 right-3 px-2.5 py-1 rounded-md bg-black/70 backdrop-blur-md text-[10px] font-mono text-slate-300 border border-white/10 uppercase">
                  View: {activeView}
                </div>
              </div>

              {/* Explanatory Caption */}
              <div className="p-3 rounded-xl bg-[#0B1021] border border-violet-950/30 text-xs font-mono text-slate-300 flex items-start gap-2.5">
                <Sparkles className="w-4 h-4 text-violet-400 flex-shrink-0 mt-0.5" />
                <p className="leading-relaxed">{getViewCaption()}</p>
              </div>
            </div>
          </div>

          {/* 2. Multi-Signal Consensus Breakdown */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider flex items-center gap-2">
              <Activity className="w-4 h-4 text-violet-400" />
              Multi-Signal Forensic Consensus Breakdown
            </h5>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {/* Signal 1: Spatial Texture (CNN) */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Flame className="w-3.5 h-3.5 text-rose-400" />
                    Spatial CNN
                  </span>
                  <span className={`font-bold ${result.spatial_cnn_score >= 65 ? 'text-rose-400' : 'text-emerald-400'}`}>
                    {result.spatial_cnn_score ?? result.ai_probability}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${result.spatial_cnn_score >= 65 ? 'bg-rose-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, result.spatial_cnn_score ?? result.ai_probability)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono">EfficientNet-B0 anatomical & boundary features</p>
              </div>

              {/* Signal 2: Frequency Domain (FFT) */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Waves className="w-3.5 h-3.5 text-cyan-400" />
                    2D FFT Spectrum
                  </span>
                  <span className={`font-bold ${result.frequency_artifact_score >= 60 ? 'text-rose-400' : 'text-cyan-400'}`}>
                    {result.frequency_artifact_score ?? 50.0}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${result.frequency_artifact_score >= 60 ? 'bg-rose-500' : 'bg-cyan-500'}`}
                    style={{ width: `${Math.min(100, result.frequency_artifact_score ?? 50.0)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Periodic upsampling spikes & checkerboard peaks</p>
              </div>

              {/* Signal 3: Sensor Noise Residual */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Microscope className="w-3.5 h-3.5 text-amber-400" />
                    Noise / ELA
                  </span>
                  <span className={`font-bold ${result.noise_consistency_score >= 60 ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {result.noise_consistency_score ?? 50.0}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${result.noise_consistency_score >= 60 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${Math.min(100, result.noise_consistency_score ?? 50.0)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono">Photon Poisson noise vs synthetic smoothing</p>
              </div>

              {/* Signal 4: EXIF Provenance */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Camera className="w-3.5 h-3.5 text-violet-400" />
                    EXIF Provenance
                  </span>
                  <span className={`font-bold ${result.metadata_integrity_score >= 80 ? 'text-emerald-400' : 'text-slate-300'}`}>
                    {result.metadata_integrity_score ?? 45.0}%
                  </span>
                </div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                  <div 
                    className={`h-full ${result.metadata_integrity_score >= 80 ? 'bg-emerald-500' : 'bg-violet-500'}`}
                    style={{ width: `${Math.min(100, result.metadata_integrity_score ?? 45.0)}%` }}
                  />
                </div>
                <p className="text-[10px] text-slate-500 font-mono truncate" title={result.camera_device || 'Web / Stripped'}>
                  {result.camera_verified ? result.camera_device : 'Web / Stripped EXIF'}
                </p>
              </div>
            </div>
          </div>

          {/* 3. Dynamic Forensic Findings & Reasoning Panel */}
          <div className="space-y-3">
            <h5 className="text-xs font-bold text-slate-300 uppercase font-mono tracking-wider flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400" />
              Dynamic Forensic Findings & Diagnostic Reasoning
            </h5>
            <div className="space-y-2">
              {(result.reasons && result.reasons.length > 0) ? (
                result.reasons.map((reason, idx) => (
                  <div 
                    key={idx} 
                    className={`p-3.5 rounded-xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      reason.badge === 'warning'
                        ? 'bg-rose-950/20 border-rose-800/40 text-rose-300'
                        : reason.badge === 'pass'
                          ? 'bg-emerald-950/20 border-emerald-800/40 text-emerald-300'
                          : 'bg-cyan-950/20 border-cyan-800/40 text-cyan-300'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {reason.badge === 'warning' ? (
                        <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                      ) : reason.badge === 'pass' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                      )}
                      <div>
                        <h6 className="font-bold text-xs uppercase font-mono tracking-wider">{reason.title}</h6>
                        <p className="text-xs text-slate-300 mt-0.5">{reason.description}</p>
                      </div>
                    </div>
                    <span className="self-start sm:self-auto px-2.5 py-1 rounded-md text-[10px] font-mono font-bold bg-[#070A18] border border-white/10 text-white whitespace-nowrap">
                      {reason.metric}
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-3 rounded-xl glass-subcard text-xs text-slate-400 font-mono">
                  No forensic observations recorded for this artifact.
                </div>
              )}
            </div>
          </div>

          {/* Technical Metadata Spec Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-3 rounded-xl glass-subcard">
              <span className="text-slate-400 text-[11px] block">Format:</span>
              <span className="text-white font-semibold">{result.format}</span>
            </div>
            <div className="p-3 rounded-xl glass-subcard">
              <span className="text-slate-400 text-[11px] block">Dimensions:</span>
              <span className="text-white font-semibold">{result.dimensions}</span>
            </div>
            <div className="p-3 rounded-xl glass-subcard">
              <span className="text-slate-400 text-[11px] block">Camera Hardware:</span>
              <span className={`font-semibold ${result.camera_verified ? 'text-emerald-400' : 'text-slate-300'}`}>
                {result.camera_verified ? result.camera_device : 'Web / Stripped'}
              </span>
            </div>
            <div className="p-3 rounded-xl glass-subcard">
              <span className="text-slate-400 text-[11px] block">Optical Noise Variance:</span>
              <span className="text-violet-300 font-semibold">
                {result.metadata_found?.laplacian_variance ? `${result.metadata_found.laplacian_variance}` : 'Normal'}
              </span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 6: Deepfake Video Detection & Temporal Forensics
// -------------------------------------------------------------
function VideoForensicsModule({ backendOnline, onScanComplete }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [selectedAnomalyFrame, setSelectedAnomalyFrame] = useState(null);
  const [activeFrameIndex, setActiveFrameIndex] = useState(null);

  const videoRef = React.useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 25 * 1024 * 1024) {
        setError('Defensive restriction: Video exceeds maximum upload limit of 25MB.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
      setResult(null);
      setSelectedAnomalyFrame(null);
      setActiveFrameIndex(null);
    }
  };

  // Browser synthetic video generator for 1-click test
  const loadSampleVideo = (isDeepfake = true) => {
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 360;
      const ctx = canvas.getContext('2d');
      const stream = canvas.captureStream(25);
      const recorder = new MediaRecorder(stream, { mimeType: 'video/webm' });
      const chunks = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunks.push(e.data);
      };

      recorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'video/webm' });
        const filename = isDeepfake ? 'deepfake_face_swap_sample.webm' : 'authentic_human_recording.webm';
        const fileObj = new File([blob], filename, { type: 'video/webm' });
        setSelectedFile(fileObj);
        setPreviewUrl(URL.createObjectURL(blob));
        setError(null);
        setResult(null);
        setSelectedAnomalyFrame(null);
        setActiveFrameIndex(null);
      };

      recorder.start();
      let frameCount = 0;
      const drawInterval = setInterval(() => {
        frameCount++;
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 360, 360);

        if (isDeepfake) {
          // Synthetic jittering face ellipse with perimeter warping artifacts
          const jitter = (Math.random() - 0.5) * 12;
          ctx.beginPath();
          ctx.ellipse(180 + jitter, 180 + jitter, 80, 105, 0, 0, 2 * Math.PI);
          ctx.fillStyle = '#f59e0b';
          ctx.fill();

          // Warping border seam
          ctx.lineWidth = 4;
          ctx.strokeStyle = frameCount % 2 === 0 ? '#ef4444' : '#f97316';
          ctx.stroke();

          // Eyes without blinking (unblinking stare)
          ctx.fillStyle = '#1e293b';
          ctx.beginPath();
          ctx.arc(150 + jitter, 160, 8, 0, 2 * Math.PI);
          ctx.arc(210 + jitter, 160, 8, 0, 2 * Math.PI);
          ctx.fill();
        } else {
          // Smooth camera panning with natural blinking
          const pan = Math.sin(frameCount * 0.15) * 15;
          ctx.beginPath();
          ctx.ellipse(180 + pan, 180, 80, 105, 0, 0, 2 * Math.PI);
          ctx.fillStyle = '#fbcfe8';
          ctx.fill();

          // Natural blinking simulation
          const isBlink = frameCount >= 18 && frameCount <= 22;
          ctx.fillStyle = '#0f172a';
          if (isBlink) {
            ctx.fillRect(140 + pan, 160, 20, 2);
            ctx.fillRect(200 + pan, 160, 20, 2);
          } else {
            ctx.beginPath();
            ctx.arc(150 + pan, 160, 7, 0, 2 * Math.PI);
            ctx.arc(210 + pan, 160, 7, 0, 2 * Math.PI);
            ctx.fill();
          }
        }

        if (frameCount >= 35) {
          clearInterval(drawInterval);
          recorder.stop();
        }
      }, 40);
    } catch (e) {
      console.error('Video generation error:', e);
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    setSelectedAnomalyFrame(null);
    setActiveFrameIndex(null);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const res = await axios.post(`${API_BASE}/api/detect/video`, formData);
      setResult(res.data);
      if (res.data.anomaly_frames && res.data.anomaly_frames.length > 0) {
        setSelectedAnomalyFrame(res.data.anomaly_frames[0]);
      }
      if (onScanComplete) {
        onScanComplete({
          id: res.data.analysis_id,
          module: 'Deepfake Video Forensics',
          target_name: res.data.filename,
          risk_level: res.data.risk_level,
          risk_score: res.data.risk_score,
          summary: `Verdict: ${res.data.verdict} • AI: ${res.data.ai_percentage}% • Jitter: ${res.data.temporal_jitter_score}`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        });
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to communicate with video forensics service. Please verify that the backend server is running on port 8000.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Seeks video player to timestamp
  const handleSeekTo = (timestampSec, frameIdx = null) => {
    if (videoRef.current) {
      videoRef.current.currentTime = timestampSec;
      videoRef.current.pause();
    }
    setActiveFrameIndex(frameIdx);
  };

  return (
    <div className="space-y-6">
      <div className="glass-panel-pro rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div>
            <h3 className="font-semibold text-white text-base">Deepfake Video Detection & Biometric Temporal Forensics</h3>
            <p className="text-xs text-slate-400">
              Evaluates video streams with EfficientNet-B0 CNN, Remote Photoplethysmography (rPPG) vascular pulse extraction, Farneback optical flow motion physics, and facial boundary seam stability.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadSyntheticTestSample(true)}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test AI Video</span>
            </button>
            <button
              onClick={() => loadSyntheticTestSample(false)}
              className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test Real Video</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mt-6">
          <div className="glass-dropzone rounded-2xl p-6 text-center relative cursor-pointer group overflow-hidden">
            <input 
              type="file" 
              accept="video/mp4,video/quicktime,video/x-msvideo,video/webm"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="w-12 h-12 rounded-xl bg-violet-950/40 border border-violet-800/30 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <Video className="w-6 h-6 text-violet-400" />
            </div>
            <p className="text-xs font-medium text-slate-200">
              {selectedFile ? selectedFile.name : 'Upload video for forensic analysis (.mp4, .mov, .avi, .webm)'}
            </p>
            <p className="text-[11px] text-slate-500 mt-1 font-mono">Maximum file size: 25MB • 16–24 Timeline Keyframes</p>
          </div>

          <div className="h-56 rounded-xl overflow-hidden border border-violet-950/40 bg-black/60 flex items-center justify-center p-2 relative">
            {previewUrl ? (
              <video 
                ref={videoRef}
                src={previewUrl} 
                controls 
                className="max-h-full max-w-full object-contain rounded-lg" 
              />
            ) : (
              <div className="text-center text-slate-500">
                <Video className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-mono">Synchronized video player will render here upon upload</p>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 bg-rose-950/50 border border-rose-800/60 rounded-xl text-rose-300 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleScan}
            disabled={!selectedFile || analyzing}
            className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Video className="w-4 h-4" />}
            {analyzing ? 'Extracting rPPG Pulse & Keyframe Optical Flow...' : 'Run Deepfake Video Analysis'}
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-panel-pro animate-result-enter rounded-2xl p-6 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
            <div>
              <span className="text-[11px] font-mono text-violet-400">Analysis: #{result.analysis_id}</span>
              <h4 className="text-base font-bold text-white mt-0.5">{result.filename}</h4>
            </div>
            <RiskBadge level={result.risk_level} score={result.risk_score} />
          </div>

          {/* Verdict Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            result.verdict === 'AI_GENERATED_VIDEO' 
              ? 'bg-rose-950/40 border-rose-800/60 text-rose-300' 
              : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT'
                ? 'bg-amber-950/40 border-amber-800/60 text-amber-300'
                : 'bg-emerald-950/40 border-emerald-800/60 text-emerald-300'
          }`}>
            <div className="flex items-center gap-3">
              {result.verdict === 'AI_GENERATED_VIDEO' ? (
                <AlertTriangle className="w-6 h-6 text-rose-400 flex-shrink-0" />
              ) : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT' ? (
                <AlertCircle className="w-6 h-6 text-amber-400 flex-shrink-0" />
              ) : (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              )}
              <div>
                <h4 className="font-bold text-sm">
                  {result.verdict === 'AI_GENERATED_VIDEO' 
                    ? 'AI-Generated / Deepfake Video Detected' 
                    : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT'
                      ? 'Inconclusive / Borderline Video (Requires Manual Audit)'
                      : 'Authentic Real Video Verified (Biometric Pulse & Natural Flow)'}
                </h4>
                <p className="text-xs opacity-80 mt-0.5">
                  {result.verdict === 'AI_GENERATED_VIDEO'
                    ? 'High-confidence synthetic facial artifacts, missing biological rPPG pulse, or temporal jitter detected.'
                    : result.verdict === 'INCONCLUSIVE_REQUIRING_AUDIT'
                      ? 'Borderline frame probabilities detected. Motion continuity is consistent.'
                      : 'Video demonstrates authentic micro-vascular blood pulse, natural blinking, and physical camera photon statistics.'}
                </p>
              </div>
            </div>
            <div className="text-right flex-shrink-0 pl-4">
              <span className="text-2xl font-black font-mono">
                {result.overall_confidence}%
              </span>
              <span className="block text-[10px] uppercase tracking-wider font-semibold opacity-75 font-mono">
                Confidence
              </span>
            </div>
          </div>

          {/* AI vs Real Percentage Bar */}
          <div className="p-4 rounded-xl glass-subcard space-y-2">
            <div className="flex justify-between text-xs font-mono">
              <span className="text-emerald-400 font-semibold">Authentic Real: {result.real_percentage}%</span>
              <span className="text-rose-400 font-semibold">AI-Generated: {result.ai_percentage}%</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden flex">
              <div 
                className="bg-emerald-500 h-full transition-all duration-500" 
                style={{ width: `${Math.max(0, result.real_percentage)}%` }} 
              />
              <div 
                className="bg-rose-500 h-full transition-all duration-500" 
                style={{ width: `${Math.min(100, result.ai_percentage)}%` }} 
              />
            </div>
          </div>

          {/* Biometric & Physics Verification Panel */}
          <div>
            <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 font-mono flex items-center gap-2">
              <Heart className="w-4 h-4 text-rose-400" />
              Biometric & Physical Ground-Truth Verification
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Card 1: rPPG Heartbeat */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Heart className="w-3.5 h-3.5 text-rose-400" />
                    rPPG Heartbeat Pulse
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    (result.biometric_verification?.rppg_heartbeat?.status || result.biometric_verification?.rppg_vascular_pulse?.status) === 'PASS'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                      : (result.biometric_verification?.rppg_heartbeat?.status || result.biometric_verification?.rppg_vascular_pulse?.status) === 'WARNING'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800/40'
                        : 'bg-rose-950 text-rose-400 border border-rose-800/40'
                  }`}>
                    {result.biometric_verification?.rppg_heartbeat?.status || result.biometric_verification?.rppg_vascular_pulse?.status || (result.rppg_pulse_detected ? 'PASS' : 'FAIL')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {result.biometric_verification?.rppg_heartbeat?.explanation || result.biometric_verification?.rppg_vascular_pulse?.details || (
                    result.rppg_pulse_detected 
                      ? `Authentic sub-dermal vascular blood flow detected (Confidence: ${result.rppg_confidence}%).`
                      : 'Zero physiological micro-pulse detected. Neural vocoders & diffusion models fail to simulate vascular pulse.'
                  )}
                </p>
                <div className="text-[10px] font-mono text-slate-500 flex justify-between pt-1">
                  <span>Pulse SNR: {result.rppg_confidence}%</span>
                  <span>Blink: {result.blink_rate_cpm || 0} CPM</span>
                </div>
              </div>

              {/* Card 2: Facial Boundary Coherence */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Target className="w-3.5 h-3.5 text-violet-400" />
                    Facial Boundary Coherence
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    result.biometric_verification?.facial_boundary_coherence?.status === 'PASS'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                      : result.biometric_verification?.facial_boundary_coherence?.status === 'WARNING'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800/40'
                        : 'bg-rose-950 text-rose-400 border border-rose-800/40'
                  }`}>
                    {result.biometric_verification?.facial_boundary_coherence?.status || (result.facial_boundary_coherence > 70 ? 'PASS' : 'FAIL')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {result.biometric_verification?.facial_boundary_coherence?.explanation || result.biometric_verification?.facial_boundary_coherence?.details || (
                    result.facial_boundary_coherence > 70
                      ? 'Facial perimeter and jawline contours exhibit seamless spatial and temporal stability.'
                      : 'Facial perimeter gradient warping detected, indicating deepfake face-swap boundary stitching.'
                  )}
                </p>
                <div className="text-[10px] font-mono text-slate-500 flex justify-between pt-1">
                  <span>Boundary Score: {result.facial_boundary_coherence}%</span>
                  <span>Status: {result.facial_boundary_coherence > 70 ? 'Natural' : 'Artifacted'}</span>
                </div>
              </div>

              {/* Card 3: Temporal Motion Physics */}
              <div className="p-4 rounded-xl glass-subcard space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-300 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 text-amber-400" />
                    Temporal Motion Physics
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold ${
                    result.biometric_verification?.temporal_motion_physics?.status === 'PASS'
                      ? 'bg-emerald-950 text-emerald-400 border border-emerald-800/40'
                      : result.biometric_verification?.temporal_motion_physics?.status === 'WARNING'
                        ? 'bg-amber-950 text-amber-400 border border-amber-800/40'
                        : 'bg-rose-950 text-rose-400 border border-rose-800/40'
                  }`}>
                    {result.biometric_verification?.temporal_motion_physics?.status || (result.temporal_jitter_score < 25 ? 'PASS' : 'FAIL')}
                  </span>
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  {result.biometric_verification?.temporal_motion_physics?.explanation || result.biometric_verification?.temporal_motion_physics?.details || (
                    result.temporal_jitter_score < 25
                      ? 'Farneback optical flow velocity field confirms continuous Newtonian kinematics.'
                      : 'Frame-to-frame velocity discontinuities detected, typical of generative neural interpolation.'
                  )}
                </p>
                <div className="text-[10px] font-mono text-slate-500 flex justify-between pt-1">
                  <span>Jitter Score: {result.temporal_jitter_score}</span>
                  <span>Physics: {result.temporal_physics_score || 85}%</span>
                </div>
              </div>
            </div>
          </div>

          {/* Interactive Synchronized Video & Anomaly Timeline — redesigned */}
          {result.timeline && result.timeline.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-b from-[#0A0E1F] to-[#070A18] border border-violet-900/40 overflow-hidden">

              {/* ── Header ── */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-800/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-violet-950/80 border border-violet-700/40 flex items-center justify-center">
                    <TrendingUp className="w-3.5 h-3.5 text-violet-400" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Synchronized Anomaly Timeline & Optical Flow Jitter
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      Click any node to seek the video player to that timestamp
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-rose-500 inline-block" />
                    AI ≥50%
                  </span>
                  <span className="flex items-center gap-1.5 text-[10px] font-mono text-slate-500">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" />
                    Authentic
                  </span>
                  <span className="text-[11px] font-mono text-violet-400 font-bold bg-violet-950/50 border border-violet-800/40 px-2.5 py-1 rounded-lg">
                    {result.timeline.length} pts
                  </span>
                </div>
              </div>

              {/* ── Chart ── */}
              <div className="px-5 pt-4 pb-2">
                <div className="flex gap-2">
                  {/* Y-axis labels */}
                  <div className="flex flex-col justify-between text-[9px] font-mono text-slate-600 text-right w-6 pb-5 select-none">
                    <span>100</span>
                    <span>75</span>
                    <span>50</span>
                    <span>25</span>
                    <span>0</span>
                  </div>

                  {/* SVG canvas */}
                  <div className="flex-1 relative">
                    <svg
                      className="w-full overflow-visible"
                      style={{ height: '140px' }}
                      viewBox={`0 0 ${Math.max(400, result.timeline.length * 36)} 110`}
                      preserveAspectRatio="none"
                    >
                      <defs>
                        <linearGradient id="tlAreaGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.45" />
                          <stop offset="85%" stopColor="#f43f5e" stopOpacity="0.03" />
                        </linearGradient>
                        <linearGradient id="tlLineGrad" x1="0" y1="0" x2="1" y2="0">
                          <stop offset="0%" stopColor="#8b5cf6" />
                          <stop offset="50%" stopColor="#f43f5e" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                        <filter id="tlGlowRed" x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="2.5" result="b" />
                          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                        <filter id="tlGlowGreen" x="-50%" y="-50%" width="200%" height="200%">
                          <feGaussianBlur stdDeviation="1.8" result="b" />
                          <feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
                        </filter>
                      </defs>

                      {/* Horizontal grid lines at 0 / 25 / 50 / 75 / 100 */}
                      {[0, 25, 50, 75, 100].map(pct => {
                        const W2 = Math.max(400, result.timeline.length * 36);
                        const y = 100 - (pct / 100) * 95;
                        return (
                          <line key={pct}
                            x1="0" y1={y} x2={W2} y2={y}
                            stroke={pct === 50 ? '#7c3aed' : '#1e293b'}
                            strokeWidth={pct === 50 ? '1.5' : '0.75'}
                            strokeDasharray={pct === 50 ? '6 4' : '3 6'}
                            opacity={pct === 50 ? 0.9 : 0.45}
                          />
                        );
                      })}

                      {/* 50% label */}
                      <text x="4" y={100 - (50 / 100) * 95 - 3}
                        fontSize="7" fill="#7c3aed" fontFamily="monospace" opacity="0.85">
                        50% THRESHOLD
                      </text>

                      {/* Area + line + nodes */}
                      {(() => {
                        const W2 = Math.max(400, result.timeline.length * 36);
                        const pts = result.timeline.map((f, i) => {
                          const x = result.timeline.length === 1
                            ? W2 / 2
                            : (i / (result.timeline.length - 1)) * (W2 - 20) + 10;
                          const y = 100 - (Math.min(100, Math.max(0, f.ai_probability)) / 100) * 95;
                          return { x, y, f, i };
                        });
                        const lineD = pts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x} ${p.y}`).join(' ');
                        const areaD = `${lineD} L ${pts[pts.length - 1].x} 103 L ${pts[0].x} 103 Z`;
                        return (
                          <g>
                            <path d={areaD} fill="url(#tlAreaGrad)" />
                            <path d={lineD} fill="none" stroke="url(#tlLineGrad)"
                              strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                            {pts.map(({ x, y, f, i }) => {
                              const high = f.ai_probability >= 50;
                              const sel = activeFrameIndex === i;
                              return (
                                <g key={i} className="cursor-pointer"
                                  onClick={() => handleSeekTo(f.timestamp_sec, i)}>
                                  {high && <circle cx={x} cy={y} r="8" fill="none"
                                    stroke="#f43f5e" strokeWidth="1" opacity="0.4" />}
                                  {sel && <circle cx={x} cy={y} r="11" fill="none"
                                    stroke="#fff" strokeWidth="1.5" opacity="0.55" />}
                                  <circle cx={x} cy={y}
                                    r={sel ? 5.5 : 4}
                                    fill={high ? '#f43f5e' : '#10b981'}
                                    stroke={sel ? '#fff' : (high ? '#fda4af' : '#6ee7b7')}
                                    strokeWidth={sel ? '2' : '1.5'}
                                    filter={high ? 'url(#tlGlowRed)' : 'url(#tlGlowGreen)'}
                                  />
                                  <title>{`t=${f.timestamp_sec}s  |  AI: ${f.ai_probability}%  |  ${f.verdict}`}</title>
                                </g>
                              );
                            })}
                          </g>
                        );
                      })()}
                    </svg>

                    {/* X-axis ticks */}
                    <div className="flex justify-between text-[9px] font-mono text-slate-500 mt-1.5 px-1 select-none">
                      <span>0.00s</span>
                      {result.timeline.length > 2 && (
                        <span>{(result.duration_seconds / 2).toFixed(1)}s</span>
                      )}
                      <span>{result.duration_seconds}s</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* ── Frame pill strip ── */}
              <div className="px-5 pb-4">
                <div className="flex gap-1.5 flex-wrap">
                  {result.timeline.map((frame, idx) => {
                    const high = frame.ai_probability >= 50;
                    const mid  = frame.ai_probability >= 30 && frame.ai_probability < 50;
                    const sel  = activeFrameIndex === idx;
                    return (
                      <button key={idx}
                        onClick={() => handleSeekTo(frame.timestamp_sec, idx)}
                        title={`${frame.timestamp_sec}s — ${frame.ai_probability}% AI`}
                        className={`flex items-center gap-1 px-2 py-1 rounded-lg border font-mono text-[9px] font-semibold transition-all hover:scale-105 ${
                          sel ? 'ring-2 ring-white/60 scale-110 z-10' : ''
                        } ${
                          high ? 'bg-rose-950/50 border-rose-700/50 text-rose-300 hover:bg-rose-900/60'
                            : mid ? 'bg-amber-950/50 border-amber-700/50 text-amber-300 hover:bg-amber-900/60'
                            : 'bg-emerald-950/40 border-emerald-800/40 text-emerald-400 hover:bg-emerald-900/50'
                        }`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${high ? 'bg-rose-400' : mid ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                        {frame.timestamp_sec}s
                        <span className="opacity-70">· {frame.ai_probability}%</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Top Anomaly Frames Gallery with Grad-CAM Heatmaps */}
          {result.anomaly_frames && result.anomaly_frames.length > 0 && (
            <div className="rounded-2xl bg-gradient-to-b from-[#0A0E1F] to-[#070A18] border border-violet-900/40 overflow-hidden">

              {/* Header */}
              <div className="flex items-center justify-between px-5 pt-4 pb-3 border-b border-slate-800/50">
                <div className="flex items-center gap-2.5">
                  <div className="w-7 h-7 rounded-lg bg-rose-950/70 border border-rose-700/40 flex items-center justify-center">
                    <Target className="w-3.5 h-3.5 text-rose-400" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-white uppercase tracking-wider font-mono">
                      Top High-Anomaly Keyframes
                    </h5>
                    <p className="text-[10px] text-slate-500 mt-0.5 font-mono">
                      Grad-CAM thermal heatmaps · Optical flow warping overlays
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono text-rose-400 bg-rose-950/50 border border-rose-800/40 px-2.5 py-1 rounded-lg font-bold">
                  {result.anomaly_frames.length} frames
                </span>
              </div>

              {/* Cards grid */}
              <div className="p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
                {result.anomaly_frames.map((frame, i) => {
                  const aiPct = frame.ai_probability ?? 0;
                  const jitter = frame.optical_flow_jitter ?? 0;
                  const imgSrc = frame.heatmap_base64
                    ? (frame.heatmap_base64.startsWith('data:') ? frame.heatmap_base64 : `data:image/png;base64,${frame.heatmap_base64}`)
                    : null;

                  const rankColors = [
                    'from-rose-900/60 to-rose-950/80 border-rose-700/50',
                    'from-amber-900/50 to-amber-950/70 border-amber-700/40',
                    'from-violet-900/50 to-violet-950/70 border-violet-700/40'
                  ];
                  const rankBadgeColors = ['bg-rose-500', 'bg-amber-500', 'bg-violet-500'];
                  const rankLabels = ['#1 Highest', '#2 Second', '#3 Third'];

                  return (
                    <div key={i} className="rounded-xl overflow-hidden border border-slate-800/60 bg-[#070A18] flex flex-col group hover:border-violet-700/50 transition-colors">

                      {/* Image panel */}
                      <div className="relative h-48 bg-black flex items-center justify-center overflow-hidden">
                        {imgSrc ? (
                          <img
                            src={imgSrc}
                            alt={`Anomaly heatmap frame ${frame.frame_index}`}
                            className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-slate-600">
                            <Flame className="w-8 h-8 opacity-30" />
                            <span className="text-[10px] font-mono">Heatmap rendering...</span>
                          </div>
                        )}

                        {/* Rank badge */}
                        <div className={`absolute top-2.5 left-2.5 flex items-center gap-1.5 px-2 py-1 rounded-lg bg-black/75 backdrop-blur-sm border border-white/10`}>
                          <span className={`w-2 h-2 rounded-full ${rankBadgeColors[i] || 'bg-slate-500'}`} />
                          <span className="text-[10px] font-mono text-white font-bold">{rankLabels[i] || `#${i+1}`}</span>
                          <span className="text-[9px] font-mono text-slate-400">· t={frame.timestamp_sec}s · fr#{frame.frame_index}</span>
                        </div>

                        {/* AI % badge — fixed: use ai_probability not anomaly_score */}
                        <div className={`absolute top-2.5 right-2.5 px-2.5 py-1 rounded-lg font-mono font-bold text-[11px] border backdrop-blur-sm ${
                          aiPct >= 70
                            ? 'bg-rose-950/90 text-rose-300 border-rose-700/60'
                            : aiPct >= 50
                              ? 'bg-amber-950/90 text-amber-300 border-amber-700/60'
                              : 'bg-emerald-950/90 text-emerald-300 border-emerald-700/60'
                        }`}>
                          {aiPct}% AI
                        </div>

                        {/* Jitter bar at bottom of image */}
                        {jitter > 0 && (
                          <div className="absolute bottom-0 left-0 right-0 px-3 py-1.5 bg-gradient-to-t from-black/90 to-transparent flex items-center gap-2">
                            <span className="text-[9px] font-mono text-slate-400">Flow Jitter</span>
                            <div className="flex-1 h-1 bg-slate-800 rounded-full overflow-hidden">
                              <div
                                className="h-full rounded-full bg-gradient-to-r from-cyan-500 to-violet-500"
                                style={{ width: `${Math.min(100, jitter * 2)}%` }}
                              />
                            </div>
                            <span className="text-[9px] font-mono text-cyan-400 font-bold">{jitter}</span>
                          </div>
                        )}
                      </div>

                      {/* Info panel */}
                      <div className="p-3.5 flex flex-col gap-3 flex-1">
                        {/* Anomaly type + description */}
                        <div>
                          <div className="flex items-center gap-1.5 mb-1">
                            <Zap className="w-3 h-3 text-rose-400 flex-shrink-0" />
                            <span className="text-[11px] font-mono font-bold text-rose-300 leading-tight">
                              {frame.anomaly_type || 'Generative Artifact Detected'}
                            </span>
                          </div>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            {frame.description || 'Spatial convolutional activation peak — EfficientNet-B0 detected synthetic boundary artifacts in this frame region.'}
                          </p>
                        </div>

                        {/* Stats row */}
                        <div className="grid grid-cols-2 gap-2">
                          <div className="bg-[#0A0E1F] rounded-lg px-2.5 py-1.5 border border-slate-800/60 text-center">
                            <div className="text-[9px] font-mono text-slate-500 uppercase">AI Prob.</div>
                            <div className={`text-sm font-bold font-mono ${aiPct >= 70 ? 'text-rose-400' : aiPct >= 50 ? 'text-amber-400' : 'text-emerald-400'}`}>
                              {aiPct}%
                            </div>
                          </div>
                          <div className="bg-[#0A0E1F] rounded-lg px-2.5 py-1.5 border border-slate-800/60 text-center">
                            <div className="text-[9px] font-mono text-slate-500 uppercase">Rank</div>
                            <div className="text-sm font-bold font-mono text-violet-400">
                              #{frame.rank ?? i + 1}
                            </div>
                          </div>
                        </div>

                        {/* Seek button */}
                        <button
                          onClick={() => handleSeekTo(frame.timestamp_sec)}
                          className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-violet-700/40 to-violet-900/40 hover:from-violet-600/60 hover:to-violet-800/60 border border-violet-700/50 text-white text-xs font-mono font-semibold flex items-center justify-center gap-2 transition-all"
                        >
                          <Play className="w-3 h-3 text-violet-300" />
                          Seek to {frame.timestamp_sec}s
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Structured Forensic Verdict & Reasoning Cards */}
          <div>
            <h5 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3 font-mono">
              Structured Forensic Findings & Scientific Proof
            </h5>

            {result.forensic_summary ? (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* 1. Spatial Artifacts */}
                <div className="p-4 rounded-xl glass-subcard space-y-3">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60">
                    <span className="text-xs font-bold text-violet-300">Spatial & Generative Textures</span>
                    {typeof result.forensic_summary.spatial_artifacts === 'object' && result.forensic_summary.spatial_artifacts?.status && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                        result.forensic_summary.spatial_artifacts.status === 'FAIL'
                          ? 'bg-rose-950 text-rose-400 border-rose-800/40'
                          : result.forensic_summary.spatial_artifacts.status === 'WARNING'
                            ? 'bg-amber-950 text-amber-400 border-amber-800/40'
                            : 'bg-emerald-950 text-emerald-400 border-emerald-800/40'
                      }`}>
                        {String(result.forensic_summary.spatial_artifacts.status)} {result.forensic_summary.spatial_artifacts.score !== undefined ? `(${result.forensic_summary.spatial_artifacts.score}%)` : ''}
                      </span>
                    )}
                  </div>
                  {typeof result.forensic_summary.spatial_artifacts === 'string' ? (
                    <p className="text-xs text-slate-300 leading-relaxed">{result.forensic_summary.spatial_artifacts}</p>
                  ) : Array.isArray(result.forensic_summary.spatial_artifacts?.findings) ? (
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {result.forensic_summary.spatial_artifacts.findings.map((finding, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-violet-400 font-bold mt-0.5">•</span>
                          <span>{typeof finding === 'string' ? finding : JSON.stringify(finding)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {typeof result.forensic_summary.spatial_artifacts?.title === 'string'
                        ? result.forensic_summary.spatial_artifacts.title
                        : 'Convolutional activation patterns evaluated.'}
                    </p>
                  )}
                </div>

                {/* 2. Temporal Physics */}
                <div className="p-4 rounded-xl glass-subcard space-y-3">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60">
                    <span className="text-xs font-bold text-rose-300">Temporal Physics & Biometrics</span>
                    {typeof result.forensic_summary.temporal_physics === 'object' && result.forensic_summary.temporal_physics?.status && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                        result.forensic_summary.temporal_physics.status === 'FAIL'
                          ? 'bg-rose-950 text-rose-400 border-rose-800/40'
                          : result.forensic_summary.temporal_physics.status === 'WARNING'
                            ? 'bg-amber-950 text-amber-400 border-amber-800/40'
                            : 'bg-emerald-950 text-emerald-400 border-emerald-800/40'
                      }`}>
                        {String(result.forensic_summary.temporal_physics.status)} {result.forensic_summary.temporal_physics.score !== undefined ? `(${result.forensic_summary.temporal_physics.score}%)` : ''}
                      </span>
                    )}
                  </div>
                  {typeof result.forensic_summary.temporal_physics === 'string' ? (
                    <p className="text-xs text-slate-300 leading-relaxed">{result.forensic_summary.temporal_physics}</p>
                  ) : Array.isArray(result.forensic_summary.temporal_physics?.findings) ? (
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {result.forensic_summary.temporal_physics.findings.map((finding, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-rose-400 font-bold mt-0.5">•</span>
                          <span>{typeof finding === 'string' ? finding : JSON.stringify(finding)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {typeof result.forensic_summary.temporal_physics?.title === 'string'
                        ? result.forensic_summary.temporal_physics.title
                        : 'Farneback optical flow physics evaluated.'}
                    </p>
                  )}
                </div>

                {/* 3. Metadata Contradictions */}
                <div className="p-4 rounded-xl glass-subcard space-y-3">
                  <div className="flex items-center justify-between pb-1.5 border-b border-slate-800/60">
                    <span className="text-xs font-bold text-amber-300">Metadata & Codec Provenance</span>
                    {typeof result.forensic_summary.metadata_contradictions === 'object' && result.forensic_summary.metadata_contradictions?.status && (
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                        result.forensic_summary.metadata_contradictions.status === 'FAIL'
                          ? 'bg-rose-950 text-rose-400 border-rose-800/40'
                          : result.forensic_summary.metadata_contradictions.status === 'WARNING'
                            ? 'bg-amber-950 text-amber-400 border-amber-800/40'
                            : 'bg-emerald-950 text-emerald-400 border-emerald-800/40'
                      }`}>
                        {String(result.forensic_summary.metadata_contradictions.status)} {result.forensic_summary.metadata_contradictions.score !== undefined ? `(${result.forensic_summary.metadata_contradictions.score}%)` : ''}
                      </span>
                    )}
                  </div>
                  {typeof result.forensic_summary.metadata_contradictions === 'string' ? (
                    <p className="text-xs text-slate-300 leading-relaxed">{result.forensic_summary.metadata_contradictions}</p>
                  ) : Array.isArray(result.forensic_summary.metadata_contradictions?.findings) ? (
                    <ul className="space-y-1.5 text-xs text-slate-300">
                      {result.forensic_summary.metadata_contradictions.findings.map((finding, idx) => (
                        <li key={idx} className="flex items-start gap-1.5 leading-snug">
                          <span className="text-amber-400 font-bold mt-0.5">•</span>
                          <span>{typeof finding === 'string' ? finding : JSON.stringify(finding)}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-300 leading-relaxed">
                      {typeof result.forensic_summary.metadata_contradictions?.title === 'string'
                        ? result.forensic_summary.metadata_contradictions.title
                        : 'MP4 atom structure checked.'}
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <ul className="space-y-1.5 text-xs text-slate-300">
                {result.threat_indicators?.map((t, i) => (
                  <li key={i} className="p-2.5 rounded-lg glass-subcard flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-violet-400 flex-shrink-0" />
                    <span>{typeof t === 'string' ? t : (typeof t === 'object' ? (t.title || t.description || JSON.stringify(t)) : String(t))}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 7: Deepfake Audio & Voice Clone Detection (Command Center)
// -------------------------------------------------------------
function AudioForensicsModule({ backendOnline, onScanComplete }) {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('spectrogram'); // 'spectrogram' | 'timeline'
  const [selectedTimestamp, setSelectedTimestamp] = useState(null);
  const audioRef = React.useRef(null);

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 25 * 1024 * 1024) {
        setError('Defensive restriction: Audio file exceeds maximum upload limit of 25MB.');
        return;
      }
      setSelectedFile(file);
      setPreviewUrl(URL.createObjectURL(file));
      setError(null);
      setResult(null);
      setSelectedTimestamp(null);
    }
  };

  // Browser synthesized audio samples for instant 1-click test
  const loadSyntheticTestSample = (isSynthetic = true) => {
    try {
      const sampleRate = 16000;
      const duration = 2.0;
      const numSamples = sampleRate * duration;
      const buffer = new ArrayBuffer(44 + numSamples * 2);
      const view = new DataView(buffer);

      // WAV Header
      const writeString = (offset, str) => {
        for (let i = 0; i < str.length; i++) {
          view.setUint8(offset + i, str.charCodeAt(i));
        }
      };
      writeString(0, 'RIFF');
      view.setUint32(4, 36 + numSamples * 2, true);
      writeString(8, 'WAVE');
      writeString(12, 'fmt ');
      view.setUint32(16, 16, true);
      view.setUint16(20, 1, true); // PCM
      view.setUint16(22, 1, true); // Mono
      view.setUint32(24, sampleRate, true);
      view.setUint32(28, sampleRate * 2, true);
      view.setUint16(32, 2, true);
      view.setUint16(34, 16, true); // 16-bit
      writeString(36, 'data');
      view.setUint32(40, numSamples * 2, true);

      for (let i = 0; i < numSamples; i++) {
        const t = i / sampleRate;
        let sample = 0;
        if (isSynthetic) {
          // Synthetic cutoff sine + vocoder harmonic signature
          sample = Math.sin(2 * Math.PI * 260 * t) * 0.6 + Math.sin(2 * Math.PI * 520 * t) * 0.2;
        } else {
          // Natural vocal formants + genuine micro-tremor pitch variability
          const f0 = 140 + 7 * Math.sin(2 * Math.PI * 4.8 * t) + (Math.random() - 0.5) * 5;
          sample = 0.45 * Math.sin(2 * Math.PI * f0 * t) 
                 + 0.28 * Math.sin(2 * Math.PI * f0 * 2 * t) 
                 + 0.16 * Math.sin(2 * Math.PI * f0 * 3 * t)
                 + 0.08 * Math.sin(2 * Math.PI * f0 * 5 * t)
                 + (Math.random() - 0.5) * 0.04;
        }
        const val = Math.max(-1, Math.min(1, sample)) * 0x7FFF;
        view.setInt16(44 + i * 2, val, true);
      }

      const blob = new Blob([buffer], { type: 'audio/wav' });
      const filename = isSynthetic ? 'synthetic_voice_sample.wav' : 'authentic_human_speech.wav';
      const fileObj = new File([blob], filename, { type: 'audio/wav' });

      setSelectedFile(fileObj);
      setPreviewUrl(URL.createObjectURL(blob));
      setError(null);
      setResult(null);
      setSelectedTimestamp(null);
    } catch (e) {
      console.error('Audio sample generation error:', e);
    }
  };

  const handleScan = async () => {
    if (!selectedFile) return;
    setAnalyzing(true);
    setError(null);
    setResult(null);
    setSelectedTimestamp(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const res = await axios.post(`${API_BASE}/api/detect/audio`, formData);
      setResult(res.data);
      if (onScanComplete) {
        onScanComplete({
          id: res.data.analysis_id,
          module: 'Deepfake Audio Forensics',
          target_name: selectedFile.name,
          risk_level: res.data.risk_level,
          risk_score: res.data.risk_score,
          summary: `Verdict: ${res.data.verdict} • AI: ${res.data.spoof_percentage}% • Real: ${res.data.bonafide_percentage}%`,
          timestamp: new Date().toISOString().replace('T', ' ').slice(0, 19) + ' UTC'
        });
      }
    } catch (err) {
      const detail = err.response?.data?.detail;
      const errorMsg = typeof detail === 'string' 
        ? detail 
        : (detail ? JSON.stringify(detail) : (err.message || 'Failed to communicate with audio forensics backend. Ensure the server is online.'));
      setError(errorMsg);
    } finally {
      setAnalyzing(false);
    }
  };

  const handleSeekTime = (timeSec) => {
    if (audioRef.current) {
      audioRef.current.currentTime = timeSec;
      audioRef.current.play().catch(() => {});
    }
    setSelectedTimestamp(timeSec);
  };

  const downloadCertificate = () => {
    if (!result?.forensic_certificate) return;
    const blob = new Blob([JSON.stringify(result.forensic_certificate, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `CyberSleuth_${result.forensic_certificate.certificate_id || 'Acoustic_Certificate'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const spoofPct = result ? (result.spoof_percentage ?? result.spoof_probability ?? 0) : 0;
  const bonafidePct = result ? (result.bonafide_percentage ?? result.bonafide_probability ?? 0) : 0;
  const isReal = result && (result.verdict === 'BONAFIDE_AUTHENTIC' || bonafidePct >= 50.0);
  const pillars = result?.biometric_pillars;
  const cards = result?.forensic_contradiction_cards || [];
  const riskCurve = result?.risk_curve;

  return (
    <div className="space-y-6">
      {/* Upload & Control Header */}
      <div className="glass-panel-pro rounded-2xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-2">
          <div>
            <h3 className="font-semibold text-white text-base flex items-center gap-2">
              <Mic className="w-5 h-5 text-violet-400" />
              Acoustic & Speech Forensics Command Center
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">
              Evaluates speech signals with Wav2Vec2 neural embeddings, 3.0 kHz Mel-Spectrogram cutoff detection, Wiener entropy, and Speech-to-Speech (S2S) contradiction resolution.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => loadSyntheticTestSample(true)}
              className="px-3 py-1.5 rounded-lg bg-rose-950/60 border border-rose-800/40 text-rose-300 hover:bg-rose-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test AI Voice</span>
            </button>
            <button
              onClick={() => loadSyntheticTestSample(false)}
              className="px-3 py-1.5 rounded-lg bg-emerald-950/60 border border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/60 text-xs font-mono font-medium flex items-center gap-1.5"
            >
              <span>Test Real Voice</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center mt-6">
          <div className="glass-dropzone rounded-2xl p-6 text-center relative cursor-pointer group overflow-hidden">
            <input 
              type="file" 
              accept="audio/wav,audio/x-wav,audio/mp3,audio/mpeg,audio/flac,audio/x-flac,audio/m4a,audio/x-m4a,audio/*"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <div className="w-12 h-12 rounded-xl bg-violet-950/40 border border-violet-800/30 flex items-center justify-center mx-auto mb-2 group-hover:scale-110 transition-transform">
              <Mic className="w-6 h-6 text-violet-400" />
            </div>
            <p className="text-xs font-medium text-slate-200">
              {selectedFile ? selectedFile.name : 'Upload Audio (.wav, .flac, .mp3, .m4a)'}
            </p>
            <p className="text-[10px] text-slate-500 mt-1 font-mono">Maximum 25MB • Universal FFmpeg Decoder Enabled</p>
          </div>

          <div className="glass-subcard rounded-2xl p-4 flex flex-col items-center justify-center min-h-[160px]">
            {previewUrl ? (
              <div className="w-full space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono truncate max-w-[200px] text-slate-200">{selectedFile?.name}</span>
                  <span className="text-[10px] bg-slate-800 text-violet-300 px-2 py-0.5 rounded font-mono">
                    {((selectedFile?.size || 0) / 1024 / 1024).toFixed(2)} MB
                  </span>
                </div>
                <audio ref={audioRef} controls src={previewUrl} className="w-full rounded-lg" />
              </div>
            ) : (
              <div className="text-center text-slate-500">
                <Activity className="w-8 h-8 text-slate-600 mx-auto mb-2 opacity-50" />
                <p className="text-xs font-mono">Interactive audio player will initialize here upon upload</p>
              </div>
            )}
          </div>
        </div>

        {error && (
          <div className="mt-4 p-3 rounded-xl bg-rose-950/40 border border-rose-800/50 flex items-center gap-2 text-rose-300 text-xs">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div className="mt-6 flex justify-end">
          <button
            onClick={handleScan}
            disabled={!selectedFile || analyzing}
            className="btn-cyber-primary px-6 py-2.5 rounded-xl disabled:opacity-50 text-white font-semibold text-xs flex items-center gap-2"
          >
            {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Waves className="w-4 h-4" />}
            {analyzing ? 'Deconstructing Mel-Spectrogram & Prosody...' : 'Run Acoustic Forensics Analysis'}
          </button>
        </div>
      </div>

      {result && (
        <div className="glass-panel-pro animate-result-enter rounded-2xl p-6 space-y-6">
          {/* Header Verdict & Certificate Button */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800/60">
            <div>
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-wider">
                Acoustic Analysis ID: #{result.analysis_id}
              </span>
              <h4 className="text-lg font-bold text-white mt-0.5">{result.filename}</h4>
            </div>
            <div className="flex items-center gap-2">
              {result.forensic_certificate && (
                <button
                  onClick={downloadCertificate}
                  className="px-3 py-1.5 rounded-lg bg-violet-950/60 hover:bg-violet-900/60 border border-violet-800/40 text-violet-200 text-xs font-mono font-medium flex items-center gap-1.5 transition-colors"
                  title="Download Cryptographic Forensic Certificate"
                >
                  <Download className="w-3.5 h-3.5 text-violet-400" />
                  <span>Acoustic Certificate</span>
                </button>
              )}
              <RiskBadge level={result.risk_level} score={result.risk_score} />
            </div>
          </div>

          {/* Verdict Banner */}
          <div className={`p-4 rounded-xl border flex items-center justify-between ${
            isReal
              ? 'bg-emerald-950/30 border-emerald-800/40 text-emerald-300'
              : 'bg-rose-950/30 border-rose-800/40 text-rose-300'
          }`}>
            <div className="flex items-center gap-3">
              {isReal ? (
                <CheckCircle2 className="w-6 h-6 text-emerald-400 flex-shrink-0" />
              ) : (
                <ShieldAlert className="w-6 h-6 text-rose-400 flex-shrink-0" />
              )}
              <div>
                <h5 className="font-bold text-sm">
                  {isReal
                    ? 'Authentic Human Voice Verified (Natural Glottal Physics & Resonance)'
                    : 'AI Voice Clone / Synthetic Speech Detected'}
                </h5>
                <p className="text-xs opacity-90 mt-0.5">
                  {isReal
                    ? 'Full-bandwidth acoustic resonance above 3.0 kHz and organic cycle-to-cycle vocal fold pitch jitter confirmed.'
                    : 'High-frequency vocoder collapse, phase smearing, or artificial silence floor identified.'}
                </p>
              </div>
            </div>
            <div className="text-right pl-4 flex-shrink-0">
              <span className="text-2xl font-black font-mono tracking-tight">{result.overall_confidence}%</span>
              <span className="block text-[10px] uppercase font-mono tracking-wider opacity-75">Confidence</span>
            </div>
          </div>

          {/* Dual Bar (Authentic Real vs AI-Generated) */}
          <div className="space-y-1.5 p-4 rounded-xl glass-subcard">
            <div className="flex justify-between text-xs font-mono font-medium">
              <span className="text-emerald-400">Authentic Real: {bonafidePct}%</span>
              <span className="text-rose-400">AI-Generated: {spoofPct}%</span>
            </div>
            <div className="w-full h-3 bg-[#090E1A] rounded-full overflow-hidden flex border border-[#1E293B]">
              <div 
                className="h-full bg-emerald-500 transition-all duration-700" 
                style={{ width: `${bonafidePct}%` }}
              />
              <div 
                className="h-full bg-rose-500 transition-all duration-700" 
                style={{ width: `${spoofPct}%` }}
              />
            </div>
          </div>

          {/* Interactive Waveform & Mel-Spectrogram Inspector */}
          <div className="p-5 rounded-xl glass-subcard space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-800/60">
              <div className="flex items-center gap-2">
                <Microscope className="w-4 h-4 text-violet-400" />
                <h5 className="text-xs font-semibold text-slate-200 uppercase tracking-wider font-mono">
                  Spectral & Timeline Inspector (3.0 kHz Neural Vocoder Cutoff)
                </h5>
              </div>
              <div className="flex rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-[10px] font-mono">
                <button
                  onClick={() => setActiveTab('spectrogram')}
                  className={`px-3 py-1 rounded ${activeTab === 'spectrogram' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                >
                  Mel-Spectrogram (3 kHz Cutoff)
                </button>
                <button
                  onClick={() => setActiveTab('timeline')}
                  className={`px-3 py-1 rounded ${activeTab === 'timeline' ? 'bg-violet-600 text-white font-bold' : 'text-slate-400 hover:text-white'}`}
                >
                  Continuous AI Risk Curve
                </button>
              </div>
            </div>

            {/* Tab 1: Mel-Spectrogram Base64 */}
            {activeTab === 'spectrogram' && (
              <div className="space-y-2">
                <div className="rounded-xl overflow-hidden border border-slate-800/80 bg-black/60 flex items-center justify-center min-h-[220px]">
                  {result.mel_spectrogram_base64 ? (
                    <img
                      src={`data:image/png;base64,${result.mel_spectrogram_base64}`}
                      alt="Acoustic Mel-Spectrogram with 3 kHz Cutoff"
                      className="w-full h-auto object-contain"
                    />
                  ) : (
                    <div className="text-slate-500 text-xs font-mono py-8">Mel-Spectrogram generation unavailable.</div>
                  )}
                </div>
                <div className="p-3 rounded-lg bg-[#04060F] border border-slate-800/60 text-[11px] text-slate-300 leading-relaxed font-mono">
                  <span className="text-rose-400 font-bold">Forensic Indicator: </span>
                  The red dashed line at <strong className="text-rose-300">3.0 kHz</strong> highlights the vocoder brick-wall energy drop. Notice how synthetic generative speech (ElevenLabs, Bark, RVC) experiences rapid harmonic attenuation above 3.0–3.5 kHz to conceal phase reconstruction smearing, whereas genuine physical voice radiates harmonics beyond 7 kHz.
                </div>
              </div>
            )}

            {/* Tab 2: Continuous Interactive Risk Curve */}
            {activeTab === 'timeline' && riskCurve && (
              <div className="space-y-3">
                <div className="h-32 w-full bg-[#04060F] rounded-lg border border-slate-800/80 p-3 relative flex flex-col justify-end">
                  <svg className="w-full h-24 overflow-visible" viewBox={`0 0 ${riskCurve.timestamps.length * 40} 90`}>
                    <defs>
                      <linearGradient id="audioRiskGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#f43f5e" stopOpacity="0.4" />
                        <stop offset="100%" stopColor="#f43f5e" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* 50% Threshold line */}
                    <line
                      x1="0"
                      y1="45"
                      x2={riskCurve.timestamps.length * 40}
                      y2="45"
                      stroke="#475569"
                      strokeDasharray="4,4"
                      strokeWidth="1"
                    />

                    {/* Polygon Fill */}
                    <polygon
                      points={`0,90 ${riskCurve.timestamps.map((t, i) => `${i * 40 + 20},${90 - (riskCurve.ai_scores[i] / 100) * 80}`).join(' ')} ${riskCurve.timestamps.length * 40},90`}
                      fill="url(#audioRiskGrad)"
                    />

                    {/* Polyline Path */}
                    <polyline
                      fill="none"
                      stroke="#a855f7"
                      strokeWidth="2.5"
                      points={riskCurve.timestamps.map((t, i) => `${i * 40 + 20},${90 - (riskCurve.ai_scores[i] / 100) * 80}`).join(' ')}
                    />

                    {/* Clickable Interactive Nodes */}
                    {riskCurve.timestamps.map((t, i) => {
                      const cx = i * 40 + 20;
                      const cy = 90 - (riskCurve.ai_scores[i] / 100) * 80;
                      const isHigh = riskCurve.ai_scores[i] >= 50;
                      const isSelected = selectedTimestamp === t;

                      return (
                        <g
                          key={i}
                          className="cursor-pointer group"
                          onClick={() => handleSeekTime(t)}
                        >
                          <circle
                            cx={cx}
                            cy={cy}
                            r={isSelected ? 6 : 4}
                            className={`transition-all duration-200 ${
                              isHigh ? 'fill-rose-500' : 'fill-emerald-400'
                            } ${isSelected ? 'stroke-white stroke-2' : 'stroke-transparent'}`}
                          />
                          <title>{`Timestamp: ${t}s | AI Likelihood: ${riskCurve.ai_scores[i]}% | Noise Floor: ${riskCurve.noise_floor_db[i]} dB (Click to Play)`}</title>
                        </g>
                      );
                    })}
                  </svg>

                  <div className="flex justify-between text-[10px] font-mono text-slate-500 pt-1 border-t border-slate-800/40">
                    <span>0.00s</span>
                    <span className="text-violet-400 font-bold">--- 50% AI Anomaly Threshold (Click Points to Jump Audio) ---</span>
                    <span>{result.duration_seconds}s</span>
                  </div>
                </div>

                {/* Clickable Quick Jump Pills */}
                <div className="flex flex-wrap gap-2 pt-1">
                  {riskCurve.timestamps.slice(0, 12).map((t, i) => (
                    <button
                      key={i}
                      onClick={() => handleSeekTime(t)}
                      className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono transition-all flex items-center gap-1 ${
                        selectedTimestamp === t
                          ? 'bg-violet-600 text-white border-violet-400'
                          : riskCurve.ai_scores[i] >= 50
                            ? 'bg-rose-950/40 border-rose-800/40 text-rose-300 hover:bg-rose-900/60'
                            : 'bg-emerald-950/40 border-emerald-800/40 text-emerald-300 hover:bg-emerald-900/60'
                      }`}
                    >
                      <Play className="w-2.5 h-2.5" />
                      <span>{t}s: {riskCurve.ai_scores[i]}%</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Vocal Physics & Acoustic Benchmark Cards (4 Pillars) */}
          {pillars && (
            <div>
              <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3 font-mono flex items-center gap-2">
                <Target className="w-4 h-4 text-cyan-400" />
                Vocal Physics & Biometric Acoustic Benchmarks
              </h5>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {Object.entries(pillars).map(([key, pillar]) => (
                  <div key={key} className="p-4 rounded-xl glass-subcard space-y-2 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between pb-1">
                        <span className="text-[10px] font-mono text-slate-400 font-bold uppercase truncate max-w-[140px]" title={pillar.label}>
                          {pillar.label}
                        </span>
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                          pillar.status === 'FAIL'
                            ? 'bg-rose-950 text-rose-300 border-rose-800/40'
                            : pillar.status === 'WARNING'
                              ? 'bg-amber-950 text-amber-300 border-amber-800/40'
                              : 'bg-emerald-950 text-emerald-300 border-emerald-800/40'
                        }`}>
                          {pillar.status}
                        </span>
                      </div>
                      <div className="text-base font-bold font-mono text-white mt-1">
                        {pillar.value}
                      </div>

                      {/* Visual Range Bar */}
                      <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden mt-2">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${
                            pillar.status === 'FAIL' ? 'bg-rose-500' : (pillar.status === 'WARNING' ? 'bg-amber-500' : 'bg-emerald-500')
                          }`}
                          style={{ width: `${pillar.score_bar_pct}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/60 text-[10px] font-mono space-y-1 text-slate-400">
                      <div><span className="text-slate-500">Human Baseline: </span>{pillar.normal_human_baseline}</div>
                      <div><span className="text-slate-500">Vocoder Anomaly: </span>{pillar.vocoder_threshold}</div>
                      <p className="text-[10px] text-slate-400 font-sans leading-tight mt-1 pt-1 opacity-80">
                        {pillar.explanation}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 3-Card Synthesized Forensic Verdict & Contradiction Resolver */}
          <div>
            <h5 className="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3 font-mono flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              Synthesized Forensic Findings & Speech-to-Speech (S2S) Contradiction Resolution
            </h5>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {cards.map((card, i) => (
                <div key={i} className="p-4 rounded-xl glass-subcard space-y-2 flex flex-col justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between pb-1 border-b border-slate-800/60">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded font-bold border ${
                        card.severity === 'CRITICAL'
                          ? 'bg-rose-950 text-rose-300 border-rose-800/40'
                          : card.severity === 'HIGH'
                            ? 'bg-amber-950 text-amber-300 border-amber-800/40'
                            : card.severity === 'INSIGHT'
                              ? 'bg-fuchsia-950 text-fuchsia-300 border-fuchsia-800/50'
                              : 'bg-emerald-950 text-emerald-300 border-emerald-800/40'
                      }`}>
                        {card.badge}
                      </span>
                    </div>
                    <h6 className="font-bold text-xs text-slate-100">{card.title}</h6>
                    <p className="text-[11px] text-slate-300 leading-relaxed">{card.description}</p>
                  </div>
                  <div className="pt-2 border-t border-slate-800/60 text-[10px] font-mono text-violet-300">
                    <span className="text-slate-500">Metric Proof: </span>{card.evidence}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// -------------------------------------------------------------
// MODULE 8: Analysis History & Report Generation
// -------------------------------------------------------------
function HistoryModule({ history, onViewReport, onClear }) {
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('ALL');

  const filteredHistory = history.filter(item => {
    const matchesSearch = item.target_name.toLowerCase().includes(search.toLowerCase()) ||
                          item.module.toLowerCase().includes(search.toLowerCase());
    const matchesFilter = filter === 'ALL' || item.risk_level === filter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="glass-panel-pro animate-result-enter rounded-2xl p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="font-semibold text-white text-base">Forensic Analysis History & Audit Trail</h3>
          <p className="text-xs text-slate-400">
            Immutable audit trail of forensic scans, risk classifications, and evidentiary reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          {/* Filter Pills */}
          {['ALL', 'HIGH', 'MEDIUM', 'LOW'].map(lvl => (
            <button
              key={lvl}
              onClick={() => setFilter(lvl)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-medium transition-all ${
                filter === lvl
                  ? 'bg-violet-600 text-white'
                  : 'bg-[#070A18] text-slate-400 hover:text-white border border-violet-950/40'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>
      </div>

      {/* Search Input */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filter logs by artifact name, hash, or module..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl glass-input text-xs font-mono"
        />
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-xl border border-violet-950/40">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#070A18] text-slate-400 font-mono text-[11px] border-b border-violet-950/40">
            <tr>
              <th className="py-3 px-4">ID</th>
              <th className="py-3 px-4">Module</th>
              <th className="py-3 px-4">Artifact / Target</th>
              <th className="py-3 px-4">Risk Level</th>
              <th className="py-3 px-4">Score</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/40 bg-[#0B1021]/60">
            {filteredHistory.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-8 text-center text-slate-400 font-mono">
                  No forensic records found matching filter.
                </td>
              </tr>
            ) : (
              filteredHistory.map((item, idx) => (
                <tr key={idx} className="hover:bg-[#121B34] transition-colors">
                  <td className="py-3.5 px-4 font-mono text-violet-400">#{item.id}</td>
                  <td className="py-3.5 px-4 font-medium text-slate-300">{item.module}</td>
                  <td className="py-3.5 px-4 text-slate-200 max-w-xs truncate">{item.target_name}</td>
                  <td className="py-3.5 px-4">
                    <RiskBadge level={item.risk_level} />
                  </td>
                  <td className="py-3.5 px-4 font-mono font-semibold text-slate-300">{item.risk_score}/100</td>
                  <td className="py-3.5 px-4 font-mono text-slate-400 text-[11px]">{item.timestamp}</td>
                  <td className="py-3.5 px-4 text-right">
                    <button
                      onClick={() => onViewReport(item)}
                      className="px-2.5 py-1 rounded-lg bg-violet-950/60 hover:bg-violet-900/70 text-violet-300 border border-violet-800/40 text-[11px] font-medium font-mono"
                    >
                      Report
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// -------------------------------------------------------------
// Shared: Risk Badge & Report Modal
// -------------------------------------------------------------
function RiskBadge({ level, score }) {
  const styles = {
    HIGH: 'bg-rose-950/80 text-rose-300 border-rose-800/60',
    MEDIUM: 'bg-amber-950/80 text-amber-300 border-amber-800/60',
    LOW: 'bg-emerald-950/80 text-emerald-300 border-emerald-800/60'
  };

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-mono font-semibold border ${styles[level] || styles.LOW}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${level === 'HIGH' ? 'bg-rose-400' : level === 'MEDIUM' ? 'bg-amber-400' : 'bg-emerald-400'}`} />
      {level} RISK {score !== undefined && `(${score})`}
    </span>
  );
}

function ReportModal({ report, onClose }) {
  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-lg flex items-center justify-center p-4">
      <div className="glass-panel-pro animate-modal-in border-white/15 rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl">
        <div className="flex items-center justify-between pb-4 border-b border-slate-800/60">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-2xl bg-violet-950 text-violet-400 border border-violet-800/40">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Forensic Investigation Report</h3>
              <p className="text-[11px] font-mono text-violet-400">Record ID: #{report.id}</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4 text-xs font-mono">
          <div className="p-4 rounded-xl glass-subcard space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-400">Target Artifact:</span>
              <span className="text-white font-semibold truncate max-w-xs">{report.target_name}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Module Evaluator:</span>
              <span className="text-violet-300">{report.module}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Risk Assessment:</span>
              <RiskBadge level={report.risk_level} score={report.risk_score} />
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Timestamp:</span>
              <span className="text-slate-300">{report.timestamp}</span>
            </div>
          </div>

          <div className="p-4 rounded-xl glass-subcard">
            <span className="text-slate-400 block mb-1">Executive Summary:</span>
            <p className="text-slate-200 leading-relaxed font-sans">{report.summary}</p>
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            onClick={() => window.print()}
            className="px-4 py-2 rounded-xl bg-[#131B32] hover:bg-[#1A2646] border border-violet-900/40 text-slate-200 text-xs font-medium flex items-center gap-2 font-mono"
          >
            <Download className="w-4 h-4" />
            Print / Export PDF
          </button>
          <button
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-violet-600 hover:bg-violet-500 text-white text-xs font-medium font-mono"
          >
            Close Report
          </button>
        </div>
      </div>
    </div>
  );
}
