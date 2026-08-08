import { type ReactNode, useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ErrorBoundary } from '@/components/error-boundary';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import NotFound from '@/pages/not-found';
import {
  Activity,
  ArrowDownRight,
  ArrowUpRight,
  Bell,
  Camera,
  Check,
  ChevronDown,
  ChevronRight,
  CircleAlert,
  CircleCheck,
  Clock3,
  Crosshair,
  Eye,
  Gauge,
  LayoutDashboard,
  LocateFixed,
  MapPin,
  Menu,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Search,
  Settings2,
  Signal,
  SlidersHorizontal,
  Sparkles,
  TrafficCone,
  TrendingDown,
  TrendingUp,
  Video,
  Wifi,
  X,
  Zap,
} from 'lucide-react';
import { Link, Route, Switch, Router as WouterRouter, useLocation } from 'wouter';

type CameraFeed = {
  id: string;
  name: string;
  location: string;
  status: 'live' | 'demo' | 'offline';
  vehiclesPerMinute: number;
  avgSpeed: number;
  congestion: number;
  lastUpdated: string;
};
type Intersection = {
  id: string;
  name: string;
  status: 'stable' | 'watch' | 'critical';
  congestion: number;
  predictedCongestion: number;
  signalCycle: string;
  recommendedAction: string;
};
type Alert = {
  id: string;
  severity: 'critical' | 'watch' | 'advisory';
  title: string;
  location: string;
  detail: string;
  timestamp: string;
  acknowledged: boolean;
};
type SystemMetric = { label: string; value: string; change: string; status: 'good' | 'watch' | 'critical' };

const queryClient = new QueryClient();

const cameras: CameraFeed[] = [
  { id: 'cam-101', name: 'Market & 5th', location: 'Downtown / District 01', status: 'demo', vehiclesPerMinute: 42, avgSpeed: 18, congestion: 64, lastUpdated: '12 sec ago' },
  { id: 'cam-203', name: 'Oak & Van Ness', location: 'Western Addition / District 04', status: 'demo', vehiclesPerMinute: 31, avgSpeed: 24, congestion: 39, lastUpdated: '18 sec ago' },
  { id: 'cam-310', name: 'Mission & 16th', location: 'Mission / District 09', status: 'demo', vehiclesPerMinute: 56, avgSpeed: 11, congestion: 82, lastUpdated: '8 sec ago' },
  { id: 'cam-408', name: 'Lombard & Divisadero', location: 'North Beach / District 02', status: 'offline', vehiclesPerMinute: 0, avgSpeed: 0, congestion: 0, lastUpdated: '4 min ago' },
];

const intersections: Intersection[] = [
  { id: 'int-01', name: 'Market & 5th', status: 'watch', congestion: 64, predictedCongestion: 78, signalCycle: '90s → 110s', recommendedAction: 'Extend eastbound green by 20s' },
  { id: 'int-02', name: 'Mission & 16th', status: 'critical', congestion: 82, predictedCongestion: 88, signalCycle: '75s → 95s', recommendedAction: 'Prioritize northbound through-phase' },
  { id: 'int-03', name: 'Geary & Fillmore', status: 'stable', congestion: 33, predictedCongestion: 29, signalCycle: '105s → 105s', recommendedAction: 'Hold current timing plan' },
  { id: 'int-04', name: 'Oak & Van Ness', status: 'watch', congestion: 39, predictedCongestion: 48, signalCycle: '80s → 90s', recommendedAction: 'Add 10s to westbound green' },
];

const initialAlerts: Alert[] = [
  { id: 'alert-01', severity: 'critical', title: 'Congestion building on Mission', location: 'Mission & 16th', detail: 'Queue length has grown 31% in the last 6 minutes. Spillback risk is high.', timestamp: '2 min ago', acknowledged: false },
  { id: 'alert-02', severity: 'watch', title: 'Speed variance detected', location: 'Market & 5th', detail: 'Eastbound average speed fell below the 20 mph threshold.', timestamp: '7 min ago', acknowledged: false },
  { id: 'alert-03', severity: 'advisory', title: 'Signal pattern opportunity', location: 'Oak & Van Ness', detail: 'A coordinated offset could recover approximately 42 vehicle-hours.', timestamp: '14 min ago', acknowledged: false },
];

const metrics: SystemMetric[] = [
  { label: 'Network speed', value: '21.4 mph', change: '+2.8%', status: 'good' },
  { label: 'Active intersections', value: '128', change: '4 watch', status: 'watch' },
  { label: 'Vehicles / minute', value: '4,862', change: '+6.1%', status: 'good' },
  { label: 'Open incidents', value: '03', change: '1 critical', status: 'critical' },
];

function statusLabel(status: Intersection['status']) {
  return status === 'critical' ? 'Critical' : status === 'watch' ? 'Watch' : 'Stable';
}

function statusClass(status: Intersection['status']) {
  return status === 'critical' ? 'status-dot-critical' : status === 'watch' ? 'status-dot-warn' : 'status-dot-live';
}

function AppShell({ children }: { children: ReactNode }) {
  const [location] = useLocation();
  const active = location === '/' ? 'overview' : location.replace('/', '');
  const nav = [
    { href: '/', label: 'Overview', icon: LayoutDashboard, key: 'overview' },
    { href: '/cameras', label: 'Camera feed', icon: Camera, key: 'cameras' },
    { href: '/predictions', label: 'Predictions', icon: Activity, key: 'predictions' },
    { href: '/signals', label: 'Smart signals', icon: Signal, key: 'signals' },
  ];
  return (
    <div className="dashboard-shell flex">
      <aside className="sidebar-shell hidden w-[248px] shrink-0 flex-col px-4 py-5 md:flex">
        <Link href="/" className="mb-10 flex items-center gap-3 px-3" data-testid="link-brand">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#d1eb56] text-[#1c2944]"><Crosshair size={20} strokeWidth={2.5} /></span>
          <span className="font-display text-[17px] font-semibold tracking-tight">signal<span className="text-[#d1eb56]">/</span>room</span>
        </Link>
        <div className="px-3 pb-3 font-mono-custom text-[9px] uppercase tracking-[.18em] text-[#7f8ca2]">Operations desk</div>
        <nav className="space-y-1" aria-label="Primary navigation">
          {nav.map(({ href, label, icon: Icon, key }) => (
            <Link key={href} href={href} className={`nav-item flex items-center gap-3 rounded-r-lg px-3 py-3 text-[13px] ${active === key ? 'nav-item-active' : ''}`} data-testid={`link-nav-${key}`}>
              <Icon size={17} strokeWidth={1.8} /><span>{label}</span>
              {key === 'signals' && <span className="ml-auto rounded-full bg-[#d1eb56] px-1.5 py-0.5 font-mono-custom text-[9px] font-medium text-[#1c2944]">3</span>}
            </Link>
          ))}
        </nav>
        <div className="mt-auto">
          <div className="mb-4 rounded-xl border border-[#34445f] bg-[#23334e] p-3.5">
            <div className="mb-3 flex items-center justify-between">
              <span className="font-mono-custom text-[9px] uppercase tracking-[.13em] text-[#8e9bb0]">System health</span>
              <span className="status-dot status-dot-live" />
            </div>
            <div className="font-display text-2xl tracking-tight text-[#f4efdf]">98.7%</div>
            <div className="mt-1 text-[11px] text-[#94a1b3]">All sensor clusters reporting</div>
          </div>
          <button className="nav-item flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left text-[13px]" data-testid="button-settings"><Settings2 size={17} strokeWidth={1.8} /><span>Desk settings</span></button>
          <div className="mt-5 flex items-center gap-3 border-t border-[#34445f] px-3 pt-5">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-[#6c7a91] font-display text-xs font-semibold text-[#f6f0e4]">AR</div>
            <div><div className="text-[12px] font-medium text-[#f4efdf]">Alex Rivera</div><div className="text-[10px] text-[#8693a7]">Traffic operations</div></div>
          </div>
        </div>
      </aside>
      <div className="dashboard-main min-h-[100dvh] flex-1">
        <div className="mobile-topbar hidden items-center justify-between bg-[#1c2944] px-4 py-4">
          <Link href="/" className="flex items-center gap-2.5" data-testid="link-mobile-brand">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#d1eb56] text-[#1c2944]"><Crosshair size={17} /></span>
            <span className="font-display text-[16px] font-semibold text-[#f4efdf]">signal<span className="text-[#d1eb56]">/</span>room</span>
          </Link>
          <button className="text-[#dbe1d5]" data-testid="button-mobile-menu"><Menu size={22} /></button>
        </div>
        <div className="mobile-nav">
          {nav.map(({ href, label, icon: Icon, key }) => <Link key={href} href={href} className={`${active === key ? 'nav-item-active' : ''}`} data-testid={`link-mobile-nav-${key}`}><Icon size={15} />{label}</Link>)}
        </div>
        {children}
      </div>
    </div>
  );
}

function TopHeader({ onRefresh, refreshing, live, setLive, search, setSearch }: { onRefresh: () => void; refreshing: boolean; live: boolean; setLive: (value: boolean) => void; search: string; setSearch: (value: string) => void }) {
  return (
    <header className="flex items-center justify-between gap-4 border-b border-[#e6dfd1] px-4 py-4 md:px-10 md:py-5">
      <div className="flex items-center gap-3">
        <div className={`status-dot ${live ? 'status-dot-live' : 'status-dot-muted'}`} />
        <div><div className="font-mono-custom text-[10px] uppercase tracking-[.14em] text-[#657084]">{live ? 'Live network view' : 'Live view paused'}</div><div className="mt-0.5 text-[11px] text-[#9a9a96]">Updated just now</div></div>
      </div>
      <div className="flex items-center gap-2.5">
        <label className="relative hidden sm:block">
          <Search className="absolute left-3 top-2.5 text-[#89909b]" size={15} />
          <input className="search-input h-9 w-[190px] pl-9 pr-3 text-xs" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Filter locations" aria-label="Filter locations" data-testid="input-location-filter" />
        </label>
        <button className={`button-quiet flex h-9 items-center gap-2 px-3 text-xs ${live ? 'border-[#9fb83d] text-[#54661c]' : ''}`} onClick={() => setLive(!live)} data-testid="button-toggle-live">
          {live ? <Pause size={13} /> : <Play size={13} />}{live ? 'Live' : 'Resume'}
        </button>
        <button className="button-quiet flex h-9 items-center gap-2 px-3 text-xs" onClick={onRefresh} data-testid="button-refresh"><RefreshCw size={14} className={refreshing ? 'animate-spin' : ''} /> <span className="hidden sm:inline">Refresh</span></button>
        <button className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[#ded7ca] text-[#657084] transition hover:bg-[#f1ecdf]" data-testid="button-notifications"><Bell size={16} /><span className="absolute right-1 top-1 h-1.5 w-1.5 rounded-full bg-[#df5b4d]" /></button>
      </div>
    </header>
  );
}

function MetricStrip({ metricData }: { metricData: SystemMetric[] }) {
  return (
    <div className="grid grid-cols-2 border-b border-[#e6dfd1] lg:grid-cols-4">
      {metricData.map((metric, index) => (
        <div className={`border-b border-[#e6dfd1] px-1 py-5 sm:px-4 lg:border-b-0 ${index !== metricData.length - 1 ? 'lg:border-r' : ''}`} key={metric.label} data-testid={`metric-${metric.label.toLowerCase().replaceAll(' ', '-')}`}>
          <div className="flex items-center justify-between gap-2"><span className="eyebrow">{metric.label}</span><span className={`status-dot ${metric.status === 'good' ? 'status-dot-live' : metric.status === 'watch' ? 'status-dot-warn' : 'status-dot-critical'}`} /></div>
          <div className="mt-2 flex items-end justify-between gap-3"><span className="metric-number">{metric.value}</span><span className={`mb-0.5 flex items-center gap-0.5 font-mono-custom text-[10px] ${metric.status === 'critical' ? 'metric-change-up' : 'metric-change-down'}`}>{metric.status === 'critical' ? <ArrowUpRight size={12} /> : <TrendingUp size={12} />}{metric.change}</span></div>
        </div>
      ))}
    </div>
  );
}

function MiniTrafficMap({ filteredIntersections }: { filteredIntersections: Intersection[] }) {
  const points = [{ x: 23, y: 36 }, { x: 44, y: 27 }, { x: 69, y: 47 }, { x: 35, y: 72 }, { x: 79, y: 76 }];
  return (
    <div className="card-surface relative min-h-[335px] overflow-hidden p-5 sm:min-h-[376px]">
      <div className="relative z-10 flex items-start justify-between"><div><div className="eyebrow">Network pulse</div><h2 className="mt-2 font-display text-[22px] font-semibold tracking-tight text-[#1c2944]">Intersection activity</h2></div><button className="button-quiet flex items-center gap-1.5 px-2.5 py-1.5 text-[11px]" data-testid="button-map-locate"><LocateFixed size={13} /> Focus area</button></div>
      <div className="absolute inset-x-5 bottom-5 top-[88px] overflow-hidden rounded-xl bg-[#e4e1d4]">
        <div className="absolute left-[10%] top-[-25%] h-[160%] w-10 rotate-[27deg] bg-[#f7f3e8] shadow-[0_0_0_1px_rgba(150,151,140,.16)]" />
        <div className="absolute left-[51%] top-[-20%] h-[160%] w-16 rotate-[-23deg] bg-[#f7f3e8] shadow-[0_0_0_1px_rgba(150,151,140,.16)]" />
        <div className="absolute left-[-10%] top-[51%] h-12 w-[125%] rotate-[-8deg] bg-[#f7f3e8] shadow-[0_0_0_1px_rgba(150,151,140,.16)]" />
        <div className="absolute left-[-10%] top-[25%] h-8 w-[125%] rotate-[7deg] bg-[#f7f3e8] shadow-[0_0_0_1px_rgba(150,151,140,.16)]" />
        {points.map((point, index) => {
          const intersection = filteredIntersections[index % Math.max(filteredIntersections.length, 1)] ?? intersections[index];
          return <div key={`${intersection.id}-${index}`} className="absolute z-10" style={{ left: `${point.x}%`, top: `${point.y}%` }}><div className={`relative flex h-8 w-8 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border-[3px] border-[#f7f3e8] shadow-md ${intersection.status === 'critical' ? 'bg-[#d85a4d]' : intersection.status === 'watch' ? 'bg-[#e3a248]' : 'bg-[#83ad77]'}`}><span className="h-1.5 w-1.5 rounded-full bg-[#fffdf8]" /><span className="absolute -bottom-5 whitespace-nowrap rounded bg-[#1c2944] px-1.5 py-1 font-mono-custom text-[8px] text-[#f8f4e9]">{intersection.congestion}%</span></div></div>;
        })}
        <div className="absolute bottom-3 left-3 rounded-md bg-[#fffdf8]/90 px-2 py-1.5 font-mono-custom text-[9px] text-[#657084] shadow-sm backdrop-blur"><span className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-[#d1eb56]" />128 reporting intersections</div>
      </div>
    </div>
  );
}

function TrendPanel({ timeframe, setTimeframe }: { timeframe: string; setTimeframe: (value: string) => void }) {
  return (
    <div className="card-surface p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3"><div><div className="eyebrow">Near-term forecast</div><h2 className="mt-2 font-display text-[22px] font-semibold tracking-tight text-[#1c2944]">Next 60 minutes</h2></div><div className="flex rounded-lg border border-[#e2dacb] p-0.5">{['30m', '60m', '90m'].map((option) => <button key={option} onClick={() => setTimeframe(option)} className={`rounded-md px-2 py-1.5 font-mono-custom text-[9px] ${timeframe === option ? 'bg-[#1c2944] text-[#f8f4e9]' : 'text-[#89909b]'}`} data-testid={`button-timeframe-${option}`}>{option}</button>)}</div></div>
      <div className="mt-7 flex items-center gap-5"><div className="relative flex h-[112px] w-[112px] shrink-0 items-center justify-center rounded-full" style={{ background: 'conic-gradient(#d85a4d 0 68%, #ece6d9 68% 100%)' }}><div className="flex h-[90px] w-[90px] flex-col items-center justify-center rounded-full bg-[#fffdf8]"><span className="font-display text-2xl font-semibold text-[#1c2944]">68%</span><span className="font-mono-custom text-[8px] uppercase tracking-widest text-[#89909b]">network load</span></div></div><div><div className="flex items-center gap-1.5 text-sm font-semibold text-[#1c2944]"><TrendingUp size={15} className="text-[#d85a4d]" /> Rising pressure</div><p className="mt-1.5 max-w-[245px] text-xs leading-relaxed text-[#657084]">Mission corridor is likely to reach <strong className="font-semibold text-[#1c2944]">88% load</strong> without signal intervention.</p><div className="mt-3 flex items-center gap-1.5 font-mono-custom text-[9px] uppercase tracking-widest text-[#89909b]"><Clock3 size={12} /> Confidence 91%</div></div></div>
      <div className="mt-7 border-t border-[#eee8dc] pt-4"><div className="mb-2 flex justify-between text-[10px] text-[#89909b]"><span>Now</span><span>+30 min</span><span>+60 min</span></div><div className="relative h-12"><svg viewBox="0 0 300 50" preserveAspectRatio="none" className="h-full w-full"><path d="M0 38 C38 37 48 25 78 29 S120 19 146 23 S184 17 213 21 S244 9 300 5" fill="none" stroke="#d85a4d" strokeWidth="2.2" className="signal-line" /><path d="M0 42 C54 41 85 38 118 37 S176 37 210 34 S262 32 300 31" fill="none" stroke="#7eaa8b" strokeWidth="1.7" /></svg></div><div className="mt-1 flex items-center gap-4 text-[10px] text-[#89909b]"><span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#d85a4d]" />Predicted</span><span><i className="mr-1 inline-block h-1.5 w-1.5 rounded-full bg-[#7eaa8b]" />With recommendations</span></div></div>
    </div>
  );
}

function CameraCard({ camera, onSelect }: { camera: CameraFeed; onSelect: (camera: CameraFeed) => void }) {
  return (
    <button onClick={() => onSelect(camera)} className="card-surface data-row block w-full overflow-hidden text-left" data-testid={`card-camera-${camera.id}`}>
      <div className="camera-stage">
        <div className="camera-road" />
        {camera.status !== 'offline' && <><span className="camera-vehicle left-[47%] top-[28%]" /><span className="camera-vehicle left-[54%] top-[58%]" /><span className="camera-vehicle left-[45%] top-[76%]" /></>}
        <div className="camera-noise" />
        <div className="absolute left-3 top-3 z-10 flex items-center gap-1.5 rounded-md bg-[#1c2944]/80 px-2 py-1 font-mono-custom text-[9px] uppercase tracking-wider text-[#e9ecd9]"><span className={`status-dot ${camera.status === 'offline' ? 'status-dot-muted' : 'status-dot-live'}`} />{camera.status === 'offline' ? 'Offline' : 'Demo feed'}</div>
        <div className="absolute bottom-3 left-3 right-3 z-10 flex items-end justify-between text-[#f8f4e9]"><div><div className="font-mono-custom text-[9px] uppercase tracking-wider text-[#b5bfbd]">CAM {camera.id.replace('cam-', '')}</div><div className="mt-1 font-display text-lg font-semibold">{camera.name}</div></div><Video size={17} className="mb-1 text-[#d1eb56]" /></div>
      </div>
      <div className="p-4"><div className="flex items-center justify-between gap-2 text-xs text-[#657084]"><span className="flex items-center gap-1.5"><MapPin size={12} />{camera.location.split(' / ')[0]}</span><ChevronRight size={15} /></div><div className="mt-4 grid grid-cols-3 gap-2 border-t border-[#eee8dc] pt-3"><div><div className="eyebrow">Flow</div><div className="mt-1 font-mono-custom text-xs text-[#1c2944]">{camera.vehiclesPerMinute}<span className="text-[9px] text-[#89909b]"> /min</span></div></div><div><div className="eyebrow">Speed</div><div className="mt-1 font-mono-custom text-xs text-[#1c2944]">{camera.avgSpeed}<span className="text-[9px] text-[#89909b]"> mph</span></div></div><div><div className="eyebrow">Load</div><div className={`mt-1 font-mono-custom text-xs ${camera.congestion > 70 ? 'text-[#d85a4d]' : camera.congestion > 50 ? 'text-[#c18432]' : 'text-[#56846f]'}`}>{camera.congestion}%</div></div></div></div>
    </button>
  );
}

function AlertPanel({ alerts, acknowledge }: { alerts: Alert[]; acknowledge: (id: string) => void }) {
  const openAlerts = alerts.filter((alert) => !alert.acknowledged);
  return (
    <div className="card-surface p-5 sm:p-6">
      <div className="flex items-center justify-between"><div><div className="eyebrow">Attention queue</div><h2 className="mt-2 font-display text-[22px] font-semibold tracking-tight text-[#1c2944]">Congestion alerts</h2></div><span className="rounded-full bg-[#f7e3d8] px-2.5 py-1 font-mono-custom text-[10px] text-[#a45048]">{openAlerts.length} open</span></div>
      <div className="mt-5 space-y-2.5">
        {openAlerts.length === 0 && <div className="empty-panel flex flex-col items-center justify-center px-5 py-10 text-center"><CircleCheck size={25} className="mb-3 text-[#73a27f]" /><div className="font-display text-lg font-semibold text-[#1c2944]">Queue is clear</div><p className="mt-1 text-xs text-[#657084]">Acknowledged alerts will stay in your activity log.</p></div>}
        {openAlerts.map((alert) => <div key={alert.id} className={`alert-rail ${alert.severity === 'critical' ? 'alert-rail-critical' : alert.severity === 'advisory' ? 'alert-rail-advisory' : ''} rounded-r-lg bg-[#faf6ec] p-3.5`} data-testid={`alert-${alert.id}`}><div className="flex items-start justify-between gap-3"><div><div className="flex items-center gap-2"><span className={`font-mono-custom text-[9px] uppercase tracking-widest ${alert.severity === 'critical' ? 'text-[#bd554c]' : alert.severity === 'watch' ? 'text-[#b27b30]' : 'text-[#598b78]'}`}>{alert.severity}</span><span className="text-[10px] text-[#9a9a96]">{alert.timestamp}</span></div><div className="mt-1.5 text-[13px] font-semibold text-[#1c2944]">{alert.title}</div><div className="mt-1 flex items-center gap-1 text-[10px] text-[#657084]"><MapPin size={11} />{alert.location}</div><p className="mt-2 text-[11px] leading-relaxed text-[#657084]">{alert.detail}</p></div><button onClick={() => acknowledge(alert.id)} className="shrink-0 rounded-md p-1.5 text-[#89909b] transition hover:bg-[#e9e2d5] hover:text-[#1c2944]" aria-label={`Acknowledge ${alert.title}`} data-testid={`button-acknowledge-${alert.id}`}><Check size={15} /></button></div></div>)}
      </div>
      {alerts.some((alert) => alert.acknowledged) && <div className="mt-4 flex items-center gap-1.5 font-mono-custom text-[9px] uppercase tracking-widest text-[#7ba184]"><CircleCheck size={12} />{alerts.filter((alert) => alert.acknowledged).length} acknowledged this session</div>}
    </div>
  );
}

function SignalRecommendations({ intersectionsData, apply, dismiss }: { intersectionsData: Intersection[]; apply: (id: string) => void; dismiss: (id: string) => void }) {
  const candidates = intersectionsData.filter((item) => item.status !== 'stable');
  return (
    <div className="card-surface overflow-hidden">
      <div className="flex items-start justify-between gap-3 border-b border-[#eee8dc] p-5 sm:p-6"><div><div className="eyebrow">Decision support</div><h2 className="mt-2 font-display text-[22px] font-semibold tracking-tight text-[#1c2944]">Smart signal recommendations</h2><p className="mt-1.5 text-xs text-[#657084]">Reviewed against current flow, queue length, and transit priority.</p></div><Sparkles size={21} className="text-[#a0b93c]" /></div>
      <div className="divide-y divide-[#eee8dc]">
        {candidates.length === 0 && <div className="empty-panel m-5 flex items-center gap-3 p-4 text-xs"><CircleCheck size={18} className="text-[#73a27f]" />No open signal recommendations.</div>}
        {candidates.map((item) => <div key={item.id} className="data-row grid gap-3 p-5 lg:grid-cols-[1.2fr_1.5fr_1.1fr_auto] lg:items-center" data-testid={`recommendation-${item.id}`}><div><div className="flex items-center gap-2"><span className={`status-dot ${statusClass(item.status)}`} /><span className="text-[13px] font-semibold text-[#1c2944]">{item.name}</span></div><div className="mt-1 pl-4 text-[10px] text-[#89909b]">{statusLabel(item.status)} · current load {item.congestion}%</div></div><div className="flex items-center gap-3 text-xs text-[#657084]"><Zap size={15} className="shrink-0 text-[#d29c3b]" /><span>{item.recommendedAction}</span></div><div><div className="mb-1 flex justify-between text-[9px] uppercase tracking-wider text-[#89909b]"><span>Predicted</span><span className="text-[#bd554c]">{item.predictedCongestion}%</span></div><div className="bar-track"><div className={`bar-fill ${item.predictedCongestion > 80 ? 'bar-fill-critical' : 'bar-fill-warn'}`} style={{ width: `${item.predictedCongestion}%` }} /></div></div><div className="flex items-center gap-2 lg:justify-end"><button className="button-lime px-3 py-2 text-[11px] font-semibold" onClick={() => apply(item.id)} data-testid={`button-apply-${item.id}`}>Apply</button><button className="button-quiet p-2" onClick={() => dismiss(item.id)} aria-label={`Dismiss ${item.name}`} data-testid={`button-dismiss-${item.id}`}><X size={14} /></button></div></div>)}
      </div>
    </div>
  );
}

function CameraView({ selectedCamera, setSelectedCamera, cameraPermission, requestPermission, demoMode, setDemoMode }: { selectedCamera: CameraFeed | null; setSelectedCamera: (camera: CameraFeed | null) => void; cameraPermission: 'idle' | 'granted' | 'denied'; requestPermission: () => void; demoMode: boolean; setDemoMode: (value: boolean) => void }) {
  return (
    <div className="page-wrap">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="eyebrow">Visual monitoring / 04 sources</div><h1 className="display-title mt-3 text-4xl font-semibold md:text-5xl">Camera feed</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-[#657084]">A clear view into the street. Start with demo streams or connect a browser camera for local testing.</p></div><div className="flex items-center gap-2"><button className={`button-quiet flex items-center gap-2 px-3 py-2 text-xs ${demoMode ? 'border-[#a9bf46] bg-[#eef5ce] text-[#516316]' : ''}`} onClick={() => setDemoMode(!demoMode)} data-testid="button-toggle-demo"><Radio size={14} />{demoMode ? 'Demo mode on' : 'Demo mode off'}</button><button className="button-primary flex items-center gap-2 px-3 py-2 text-xs" onClick={requestPermission} data-testid="button-request-camera"><Camera size={14} />Browser camera</button></div></div>
      {cameraPermission !== 'granted' && <div className={`mb-6 flex flex-col gap-3 rounded-xl border p-4 sm:flex-row sm:items-center sm:justify-between ${cameraPermission === 'denied' ? 'border-[#edc9c3] bg-[#fff3ef]' : 'border-[#d8e2aa] bg-[#f3f7df]'}`}><div className="flex items-start gap-3"><div className="mt-0.5 rounded-lg bg-[#dce9a7] p-2 text-[#5b711d]"><Eye size={16} /></div><div><div className="text-sm font-semibold text-[#1c2944]">{cameraPermission === 'denied' ? 'Camera access is off' : 'Browser camera is ready to connect'}</div><p className="mt-1 text-xs text-[#657084]">{cameraPermission === 'denied' ? 'Allow camera access in your browser settings, then try again.' : 'This demo uses simulated traffic until you grant access.'}</p></div></div><button onClick={requestPermission} className="button-primary whitespace-nowrap px-3 py-2 text-xs" data-testid="button-camera-permission">{cameraPermission === 'denied' ? 'Try again' : 'Allow camera access'}</button></div>}
      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{cameras.map((camera) => <CameraCard key={camera.id} camera={{ ...camera, status: demoMode && camera.status !== 'offline' ? 'demo' : camera.status }} onSelect={setSelectedCamera} />)}</div>
      {selectedCamera && <div className="fixed inset-0 z-40 flex items-center justify-center bg-[#18243b]/60 p-4 backdrop-blur-sm" role="dialog" aria-modal="true"><div className="card-surface w-full max-w-2xl overflow-hidden"><div className="flex items-center justify-between border-b border-[#eee8dc] p-4"><div><div className="eyebrow">Camera detail</div><div className="mt-1 font-display text-xl font-semibold text-[#1c2944]">{selectedCamera.name}</div></div><button onClick={() => setSelectedCamera(null)} className="button-quiet p-2" aria-label="Close camera detail" data-testid="button-close-camera"><X size={16} /></button></div><div className="p-4"><div className="camera-stage min-h-[280px]"><div className="camera-road" /><span className="camera-vehicle left-[46%] top-[25%]" /><span className="camera-vehicle left-[53%] top-[51%]" /><span className="camera-vehicle left-[45%] top-[76%]" /><div className="camera-noise" /><div className="absolute bottom-4 left-4 flex items-center gap-2 font-mono-custom text-[10px] uppercase tracking-widest text-[#d1eb56]"><span className="status-dot status-dot-live" />{selectedCamera.status === 'offline' ? 'Feed unavailable' : 'Simulated stream'} · {selectedCamera.lastUpdated}</div></div><div className="mt-4 grid grid-cols-3 gap-3">{[['Vehicles / min', selectedCamera.vehiclesPerMinute], ['Average speed', `${selectedCamera.avgSpeed} mph`], ['Congestion', `${selectedCamera.congestion}%`]].map(([label, value]) => <div className="rounded-lg bg-[#f5f1e8] p-3" key={label}><div className="eyebrow">{label}</div><div className="mt-2 font-display text-xl font-semibold text-[#1c2944]">{value}</div></div>)}</div></div></div></div>}
    </div>
  );
}

function PredictionsView({ intersectionsData }: { intersectionsData: Intersection[] }) {
  return (
    <div className="page-wrap">
      <div className="mb-8"><div className="eyebrow">Decision horizon / 15–90 minutes</div><h1 className="display-title mt-3 text-4xl font-semibold md:text-5xl">Predictions</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-[#657084]">See where today’s pressure is headed before it arrives at the next intersection.</p></div>
      <div className="grid gap-5 lg:grid-cols-[1.4fr_.8fr]"><TrendPanel timeframe="60m" setTimeframe={() => undefined} /><div className="card-surface p-5 sm:p-6"><div className="eyebrow">Confidence notes</div><h2 className="mt-2 font-display text-[22px] font-semibold text-[#1c2944]">What the model sees</h2><div className="mt-5 space-y-4">{[['Flow acceleration', 'Mission corridor is absorbing 11% more traffic than baseline.', TrendingUp, '#bd554c'], ['Signal opportunity', 'Coordinated timing can prevent the next queue cascade.', Sparkles, '#9ab63a'], ['Data quality', '128 intersections and 04 cameras reporting cleanly.', Wifi, '#5c927c']].map(([title, detail, Icon, color]) => <div className="flex gap-3" key={title as string}><div className="mt-0.5" style={{ color: color as string }}><Icon size={16} /></div><div><div className="text-sm font-semibold text-[#1c2944]">{title as string}</div><p className="mt-1 text-xs leading-relaxed text-[#657084]">{detail as string}</p></div></div>)}</div></div></div>
      <div className="card-surface mt-5 overflow-hidden"><div className="border-b border-[#eee8dc] p-5 sm:p-6"><div className="eyebrow">Corridor outlook</div><h2 className="mt-2 font-display text-[22px] font-semibold text-[#1c2944]">Load by intersection</h2></div><div className="divide-y divide-[#eee8dc]">{intersectionsData.map((item) => <div className="data-row grid gap-4 p-5 md:grid-cols-[1.3fr_.8fr_1fr]" key={item.id}><div><div className="flex items-center gap-2 text-sm font-semibold text-[#1c2944]"><span className={`status-dot ${statusClass(item.status)}`} />{item.name}</div><div className="mt-1 pl-4 text-[11px] text-[#89909b]">{statusLabel(item.status)} now</div></div><div><div className="mb-1 flex justify-between text-[10px] text-[#89909b]"><span>Current</span><span>{item.congestion}%</span></div><div className="bar-track"><div className="bar-fill" style={{ width: `${item.congestion}%` }} /></div></div><div><div className="mb-1 flex justify-between text-[10px] text-[#89909b]"><span>In 60 minutes</span><span className={item.predictedCongestion > item.congestion ? 'text-[#bd554c]' : 'text-[#56846f]'}>{item.predictedCongestion}% {item.predictedCongestion > item.congestion ? '↑' : '↓'}</span></div><div className="bar-track"><div className={`bar-fill ${item.predictedCongestion > 80 ? 'bar-fill-critical' : item.predictedCongestion > 50 ? 'bar-fill-warn' : ''}`} style={{ width: `${item.predictedCongestion}%` }} /></div></div></div>)}</div></div>
    </div>
  );
}

function SignalsView({ intersectionsData, apply, dismiss }: { intersectionsData: Intersection[]; apply: (id: string) => void; dismiss: (id: string) => void }) {
  return (
    <div className="page-wrap">
      <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"><div><div className="eyebrow">Control layer / assisted action</div><h1 className="display-title mt-3 text-4xl font-semibold md:text-5xl">Smart signals</h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-[#657084]">Recommendations stay reversible and visible. Apply only when the street picture supports it.</p></div><div className="flex items-center gap-2 rounded-lg border border-[#d8e2aa] bg-[#f3f7df] px-3 py-2 text-[11px] text-[#5c701d]"><ShieldIcon /><span>Human review required</span></div></div>
      <SignalRecommendations intersectionsData={intersectionsData} apply={apply} dismiss={dismiss} />
      <div className="mt-5 grid gap-5 lg:grid-cols-2"><div className="card-surface p-5 sm:p-6"><div className="eyebrow">Applied this session</div><div className="mt-3 flex items-end gap-3"><span className="metric-number">02</span><span className="mb-1 text-xs text-[#56846f]">timing plans active</span></div><div className="mt-5 flex items-center gap-2 text-xs text-[#657084]"><CircleCheck size={14} className="text-[#73a27f]" />No conflicting overrides detected</div></div><div className="card-surface p-5 sm:p-6"><div className="eyebrow">Control guardrails</div><div className="mt-4 space-y-3">{['Transit priority stays protected', 'Changes expire after 30 minutes', 'Emergency preemption is untouched'].map((text) => <div className="flex items-center gap-2.5 text-xs text-[#657084]" key={text}><Check size={14} className="text-[#73a27f]" />{text}</div>)}</div></div></div>
    </div>
  );
}

function ShieldIcon() {
  return <span className="flex h-4 w-4 items-center justify-center rounded-full border border-[#89a137] text-[9px]">✓</span>;
}

function Overview({ alerts, acknowledge, intersectionsData, apply, dismiss, timeframe, setTimeframe, search, camerasData }: { alerts: Alert[]; acknowledge: (id: string) => void; intersectionsData: Intersection[]; apply: (id: string) => void; dismiss: (id: string) => void; timeframe: string; setTimeframe: (value: string) => void; search: string; camerasData: CameraFeed[] }) {
  const filtered = intersectionsData.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()));
  const filteredCameras = camerasData.filter((item) => item.name.toLowerCase().includes(search.toLowerCase()) || item.location.toLowerCase().includes(search.toLowerCase()));
  return (
    <div className="page-wrap">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end stagger-1"><div><div className="eyebrow">Tuesday, October 15 · 08:42 local</div><h1 className="display-title mt-3 text-4xl font-semibold md:text-[52px]">Good morning, Alex<span className="text-[#9ab63a]">.</span></h1><p className="mt-3 max-w-xl text-sm leading-relaxed text-[#657084]">The network is moving steadily. Three intersections need a decision before the next peak window.</p></div><div className="hidden items-center gap-2 text-right sm:flex"><div><div className="font-mono-custom text-[10px] uppercase tracking-widest text-[#89909b]">Current window</div><div className="mt-1 font-display text-xl font-semibold text-[#1c2944]">Morning peak</div></div><div className="ml-2 rounded-xl bg-[#d1eb56] p-3 text-[#1c2944]"><Gauge size={19} /></div></div></div>
      <div className="stagger-2"><MetricStrip metricData={metrics} /></div>
      <div className="mt-6 grid gap-5 lg:grid-cols-[1.1fr_.9fr]"><div className="stagger-3"><MiniTrafficMap filteredIntersections={filtered.length ? filtered : intersectionsData} /></div><div className="stagger-4"><TrendPanel timeframe={timeframe} setTimeframe={setTimeframe} /></div></div>
      <div className="mt-5 grid gap-5 xl:grid-cols-[1.35fr_.9fr]"><div className="stagger-4"><SignalRecommendations intersectionsData={filtered.length ? filtered : intersectionsData} apply={apply} dismiss={dismiss} /></div><div className="stagger-5"><AlertPanel alerts={alerts} acknowledge={acknowledge} /></div></div>
      <div className="mt-5 stagger-5"><div className="mb-4 flex items-end justify-between"><div><div className="eyebrow">Selected street view</div><h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#1c2944]">Camera monitoring</h2></div><Link href="/cameras" className="flex items-center gap-1 text-xs font-semibold text-[#667d22] transition hover:gap-2" data-testid="link-view-all-cameras">View all cameras <ChevronRight size={14} /></Link></div><div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">{filteredCameras.slice(0, 3).map((camera) => <CameraCard key={camera.id} camera={camera} onSelect={() => undefined} />)}</div></div>
    </div>
  );
}

function TrafficCommandCenter() {
  const [location] = useLocation();
  const [refreshing, setRefreshing] = useState(false);
  const [live, setLive] = useState(true);
  const [search, setSearch] = useState('');
  const [timeframe, setTimeframe] = useState('60m');
  const [alerts, setAlerts] = useState(initialAlerts);
  const [intersectionsData, setIntersectionsData] = useState(intersections);
  const [selectedCamera, setSelectedCamera] = useState<CameraFeed | null>(null);
  const [cameraPermission, setCameraPermission] = useState<'idle' | 'granted' | 'denied'>('idle');
  const [demoMode, setDemoMode] = useState(true);
  useEffect(() => { if (!live) return; const timer = window.setInterval(() => undefined, 10000); return () => window.clearInterval(timer); }, [live]);
  const camerasData = useMemo(() => cameras.map((camera) => ({ ...camera, congestion: live && camera.status !== 'offline' ? Math.min(98, camera.congestion + (camera.id === 'cam-310' ? 1 : 0)) : camera.congestion })), [live]);
  const refresh = () => { setRefreshing(true); window.setTimeout(() => setRefreshing(false), 650); };
  const acknowledge = (id: string) => setAlerts((current) => current.map((alert) => alert.id === id ? { ...alert, acknowledged: true } : alert));
  const applyRecommendation = (id: string) => setIntersectionsData((current) => current.map((item) => item.id === id ? { ...item, status: 'stable', congestion: Math.max(18, item.congestion - 12), predictedCongestion: Math.max(22, item.predictedCongestion - 20), recommendedAction: 'Timing plan active · review in 30m' } : item));
  const dismissRecommendation = (id: string) => setIntersectionsData((current) => current.map((item) => item.id === id ? { ...item, status: 'stable', recommendedAction: 'Recommendation dismissed' } : item));
  const requestPermission = async () => {
    if (!navigator.mediaDevices?.getUserMedia) { setCameraPermission('denied'); return; }
    try { await navigator.mediaDevices.getUserMedia({ video: true }); setCameraPermission('granted'); } catch { setCameraPermission('denied'); }
  };
  const page = location === '/cameras' ? <CameraView selectedCamera={selectedCamera} setSelectedCamera={setSelectedCamera} cameraPermission={cameraPermission} requestPermission={requestPermission} demoMode={demoMode} setDemoMode={setDemoMode} /> : location === '/predictions' ? <PredictionsView intersectionsData={intersectionsData} /> : location === '/signals' ? <SignalsView intersectionsData={intersectionsData} apply={applyRecommendation} dismiss={dismissRecommendation} /> : <Overview alerts={alerts} acknowledge={acknowledge} intersectionsData={intersectionsData} apply={applyRecommendation} dismiss={dismissRecommendation} timeframe={timeframe} setTimeframe={setTimeframe} search={search} camerasData={camerasData} />;
  return <AppShell><TopHeader onRefresh={refresh} refreshing={refreshing} live={live} setLive={setLive} search={search} setSearch={setSearch} />{page}</AppShell>;
}

function Router() {
  return <ErrorBoundary><Switch><Route path="/" component={TrafficCommandCenter} /><Route path="/cameras" component={TrafficCommandCenter} /><Route path="/predictions" component={TrafficCommandCenter} /><Route path="/signals" component={TrafficCommandCenter} /><Route component={NotFound} /></Switch></ErrorBoundary>;
}

function App() {
  return <QueryClientProvider client={queryClient}><TooltipProvider><WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}><Router /></WouterRouter><Toaster /></TooltipProvider></QueryClientProvider>;
}

export default App;