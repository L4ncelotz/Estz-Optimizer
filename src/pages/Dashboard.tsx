import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useQuery } from '@tanstack/react-query';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { api } from '../lib/tauri';
import { Cpu, MemoryStick, Monitor, Zap, Shield } from 'lucide-react';
import { GaugeCard } from '../components/GaugeCard';
import { StatCard } from '../components/StatCard';

interface TelemetryPoint {
  time: string;
  cpu: number;
  ram: number;
}

const INITIAL_TELEMETRY: TelemetryPoint[] = [
  { time: '00:00', cpu: 18, ram: 42 },
  { time: '00:03', cpu: 24, ram: 43 },
  { time: '00:06', cpu: 21, ram: 43 },
  { time: '00:09', cpu: 29, ram: 44 },
  { time: '00:12', cpu: 22, ram: 44 },
  { time: '00:15', cpu: 19, ram: 43 },
  { time: '00:18', cpu: 26, ram: 45 },
  { time: '00:21', cpu: 23, ram: 44 },
];

export default function Dashboard() {
  const { t } = useTranslation();
  const [history, setHistory] = useState<TelemetryPoint[]>(INITIAL_TELEMETRY);

  const { data: overview, isLoading: loadingOverview } = useQuery({
    queryKey: ['systemOverview'],
    queryFn: api.getSystemOverview,
    staleTime: Infinity,
  });

  const { data: powerPlan, isLoading: loadingPowerPlan } = useQuery({
    queryKey: ['powerPlan'],
    queryFn: api.getPowerPlan,
    staleTime: Infinity,
  });

  const { data: metrics } = useQuery({
    queryKey: ['liveMetrics'],
    queryFn: api.getLiveMetrics,
    refetchInterval: 3000,
  });

  useEffect(() => {
    if (!metrics) return;
    const now = new Date();
    const label = `${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;
    setHistory((prev) => [
      ...prev.slice(-11),
      { time: label, cpu: Math.round(metrics.cpu_usage), ram: Math.round(metrics.ram_usage) },
    ]);
  }, [metrics]);

  const loading = loadingOverview || loadingPowerPlan;

  if (loading) {
    return (
      <div className="main-content flex items-center justify-center" style={{ justifyContent: 'center' }}>
        <div className="spinner" style={{ width: 32, height: 32 }}></div>
      </div>
    );
  }

  const cpuUsage = Math.round(metrics?.cpu_usage ?? 0);
  const ramUsage = Math.round(metrics?.ram_usage ?? 0);

  const cpuColor = cpuUsage > 80 ? 'var(--danger)' : cpuUsage > 55 ? 'var(--warning)' : 'var(--accent)';
  const ramColor = ramUsage > 85 ? 'var(--danger)' : ramUsage > 65 ? 'var(--warning)' : '#94a3b8';

  return (
    <div className="animate-fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
      <div className="page-header" style={{ marginBottom: 4 }}>
        <h2>{t('dashboard.title')}</h2>
        <p>{t('dashboard.subtitle')}</p>
      </div>

      {/* Live Gauges */}
      <div className="card-grid-3">
        <GaugeCard
          title={t('dashboard.cpu_usage')}
          valuePercent={cpuUsage}
          color={cpuColor}
          centerText={`${cpuUsage}%`}
          subText={`${overview?.cpu_cores_physical ?? 0}C / ${overview?.cpu_cores_logical ?? 0}T`}
        />
        <GaugeCard
          title={t('dashboard.ram_usage')}
          valuePercent={ramUsage}
          color={ramColor}
          centerText={`${ramUsage}%`}
          subText={`${metrics?.ram_used_gb ?? 0} / ${metrics?.ram_total_gb ?? 0} GB`}
        />
        <GaugeCard
          title={t('dashboard.disk')}
          valuePercent={overview?.disk_usage_percent ?? 0}
          color="#64748b"
          centerText={`${overview?.disk_usage_percent ?? 0}%`}
          subText={`${t('dashboard.free')}: ${overview?.disk_free_gb ?? 0} GB`}
        />
      </div>

      {/* Live Telemetry Timeline */}
      <div className="card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)' }}>
              Real-time Telemetry
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>
              CPU &amp; Memory utilization sampled every 3s
            </div>
          </div>
          <div style={{ display: 'flex', gap: 16, fontSize: 12, color: 'var(--text-secondary)' }}>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent)' }} />
              CPU {cpuUsage}%
            </span>
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
              <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#94a3b8' }} />
              RAM {ramUsage}%
            </span>
          </div>
        </div>

        <div style={{ width: '100%', height: 180 }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={history} margin={{ top: 6, right: 8, left: -24, bottom: 0 }}>
              <defs>
                <linearGradient id="cpuFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10b981" stopOpacity={0.24} />
                  <stop offset="95%" stopColor="#10b981" stopOpacity={0.01} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: '#78808f', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 100]}
                tick={{ fill: '#78808f', fontSize: 11, fontFamily: 'var(--font-mono)' }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  background: '#14171d',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: 8,
                  fontSize: 12,
                  fontFamily: 'var(--font-mono)',
                }}
              />
              <Area
                type="monotone"
                dataKey="cpu"
                name="CPU %"
                stroke="#10b981"
                strokeWidth={2}
                fill="url(#cpuFill)"
                isAnimationActive={false}
              />
              <Area
                type="monotone"
                dataKey="ram"
                name="RAM %"
                stroke="#94a3b8"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fill="none"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Info Cards */}
      <div className="card-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
        <StatCard
          colorTheme="blue" icon={<Cpu size={18} />} title="Processor"
          value={overview?.cpu_name}
          subText={`${overview?.cpu_cores_physical} ${t('dashboard.cores')} / ${overview?.cpu_cores_logical} ${t('dashboard.threads')}`}
        />
        <StatCard
          colorTheme="green" icon={<MemoryStick size={18} />} title="Memory"
          value={`${overview?.ram_total_gb} GB`}
          subText={`${t('dashboard.used')}: ${overview?.ram_used_gb} GB`}
        />
        <StatCard
          colorTheme="purple" icon={<Monitor size={18} />} title={t('dashboard.gpu')}
          value={overview?.gpu_name}
        />
        <StatCard
          colorTheme="amber" icon={<Zap size={18} />} title={t('dashboard.power_plan')}
          value={powerPlan}
        />
      </div>

      {/* OS Info */}
      <div className="card" style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
        <div className="stat-icon"><Shield size={18} /></div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-tertiary)', fontWeight: 500 }}>{t('dashboard.os')}</div>
          <div style={{ fontSize: 15, fontWeight: 600 }}>{overview?.os_name} {overview?.os_version}</div>
          <div style={{ fontSize: 13, fontFamily: 'var(--font-mono)', color: 'var(--text-secondary)' }}>{overview?.hostname}</div>
        </div>
      </div>
    </div>
  );
}
