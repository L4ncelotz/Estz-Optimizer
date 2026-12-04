import { invoke } from '@tauri-apps/api/core';

// === Types ===
export interface SystemOverview {
  os_name: string;
  os_version: string;
  hostname: string;
  cpu_name: string;
  cpu_cores_physical: number;
  cpu_cores_logical: number;
  ram_total_gb: number;
  ram_used_gb: number;
  ram_usage_percent: number;
  gpu_name: string;
  disk_total_gb: number;
  disk_free_gb: number;
  disk_usage_percent: number;
}

export interface LiveMetrics {
  cpu_usage: number;
  ram_usage: number;
  ram_used_gb: number;
  ram_total_gb: number;
}

export interface HardwareInfo {
  is_hybrid_cpu: boolean;
  cpu_name: string;
  p_cores: number;
  e_cores: number;
  total_cores: number;
  total_threads: number;
  is_ssd: boolean;
  has_gpu: boolean;
  gpu_name: string;
}

export interface ValidationResult {
  allowed: boolean;
  warnings: string[];
  blockers: string[];
}

export interface OptimizationItem {
  id: string;
  name: string;
  name_th: string;
  description: string;
  description_th: string;
  category: string;
  risk_level: string;
  is_enabled: boolean;
  requires_reboot: boolean;
  pros: string[];
  cons: string[];
}

export interface OptimizationResult {
  id: string;
  success: boolean;
  message: string;
}

export interface RestorePointResult {
  success: boolean;
  message: string;
}

export interface ActionRecord {
  id: string;
  timestamp: string;
  action_id: string;
  action_name: string;
  category: string;
  previous_value: string | null;
  new_value: string | null;
  registry_path: string | null;
  status: 'Applied' | 'Failed' | 'Reverted';
  reverted: boolean;
}

export interface ProcessInfo {
  pid: number;
  name: string;
  cpu_percent: number;
  memory_mb: number;
  affinity_mask: number;
}

export interface CpuTopology {
  total_cores: number;
  total_threads: number;
  is_hybrid: boolean;
  p_core_mask: number;
  e_core_mask: number;
  cores: CoreInfo[];
}

export interface CoreInfo {
  index: number;
  core_type: string;
  logical_processors: number[];
}

export interface BloatwareApp {
  package_name: string;
  display_name: string;
  publisher: string;
  category: string;
  installed: boolean;
}

const isTauriRuntime = () =>
  typeof window !== 'undefined' && '__TAURI_INTERNALS__' in window;

async function safeInvoke<T>(cmd: string, fallback: () => T, args?: Record<string, unknown>): Promise<T> {
  if (!isTauriRuntime()) {
    return fallback();
  }
  return invoke<T>(cmd, args);
}

const MOCK_OVERVIEW: SystemOverview = {
  os_name: 'Windows 11 Pro',
  os_version: '24H2 (Build 26100)',
  hostname: 'ESTZ-WORKSTATION',
  cpu_name: 'Intel Core i7-14700K',
  cpu_cores_physical: 20,
  cpu_cores_logical: 28,
  ram_total_gb: 32,
  ram_used_gb: 13.8,
  ram_usage_percent: 43,
  gpu_name: 'NVIDIA GeForce RTX 4070 SUPER',
  disk_total_gb: 1000,
  disk_free_gb: 412,
  disk_usage_percent: 59,
};

const MOCK_CATALOG: OptimizationItem[] = [
  {
    id: 'power_ultimate',
    name: 'Ultimate Performance Power Plan',
    name_th: 'เปิดโหมดพลังงาน Ultimate Performance',
    description: 'Eliminates micro-latencies in CPU frequency scaling.',
    description_th: 'ลดความหน่วงการปรับความถี่ CPU สำหรับงานหนักและเกม',
    category: 'power',
    risk_level: 'none',
    is_enabled: true,
    requires_reboot: false,
    pros: ['Lower frame-time variance', 'Instant wake response'],
    cons: ['Slightly higher idle wattage'],
  },
  {
    id: 'disable_telemetry',
    name: 'Disable Windows Telemetry Services',
    name_th: 'ปิดบริการส่งข้อมูล Telemetry เบื้องหลัง',
    description: 'Stops DiagTrack and diagnostic data collection loops.',
    description_th: 'หยุดการทำงาน DiagTrack เพื่อลดการใช้งาน CPU และ Disk เบื้องหลัง',
    category: 'privacy',
    risk_level: 'low',
    is_enabled: true,
    requires_reboot: false,
    pros: ['Lower background disk I/O', 'Better privacy'],
    cons: ['Feedback Hub diagnostics disabled'],
  },
  {
    id: 'game_mode_dvr',
    name: 'Disable Background Xbox Game DVR',
    name_th: 'ปิดการอัดหน้าจอ Xbox Game DVR อัตโนมัติ',
    description: 'Prevents constant GPU encoder overhead during fullscreen apps.',
    description_th: 'ลดภาระ GPU Encoder ที่ทำงานเบื้องหลังตลอดเวลา',
    category: 'gaming',
    risk_level: 'none',
    is_enabled: false,
    requires_reboot: false,
    pros: ['Frees GPU overhead', 'Stable 1% low FPS'],
    cons: ['Win+G background clip recording disabled'],
  },
  {
    id: 'tcp_nagle',
    name: 'Network TCP NoDelay & Throttling Index',
    name_th: 'ปรับแต่งการส่งแพ็กเก็ตเครือข่าย TCP NoDelay',
    description: 'Reduces packet batching latency for real-time workloads.',
    description_th: 'ลดความหน่วงของการส่งแพ็กเก็ตเครือข่ายแบบเรียลไทม์',
    category: 'network',
    risk_level: 'medium',
    is_enabled: false,
    requires_reboot: true,
    pros: ['Lower network jitter'],
    cons: ['Requires system restart'],
  },
];

// === API Functions ===

export const api = {
  // System
  getSystemOverview: () => safeInvoke<SystemOverview>('get_system_overview', () => MOCK_OVERVIEW),
  getLiveMetrics: () =>
    safeInvoke<LiveMetrics>('get_live_metrics', () => ({
      cpu_usage: 18 + Math.round(Math.random() * 11),
      ram_usage: 43,
      ram_used_gb: 13.8,
      ram_total_gb: 32,
    })),
  getHardwareInfo: () =>
    safeInvoke<HardwareInfo>('get_hardware_info', () => ({
      is_hybrid_cpu: true,
      cpu_name: 'Intel Core i7-14700K',
      p_cores: 8,
      e_cores: 12,
      total_cores: 20,
      total_threads: 28,
      is_ssd: true,
      has_gpu: true,
      gpu_name: 'NVIDIA GeForce RTX 4070 SUPER',
    })),
  validateTweak: (tweakId: string) =>
    safeInvoke<ValidationResult>('validate_tweak', () => ({ allowed: true, warnings: [], blockers: [] }), { tweakId }),
  getPowerPlan: () => safeInvoke<string>('get_power_plan', () => 'Ultimate Performance'),

  // Optimization
  getOptimizationCatalog: () => safeInvoke<OptimizationItem[]>('get_optimization_catalog', () => MOCK_CATALOG),
  getSafeOptimizations: () =>
    safeInvoke<string[]>('get_safe_optimizations', () => ['power_ultimate', 'disable_telemetry', 'game_mode_dvr']),
  applyOptimization: (id: string) =>
    safeInvoke<OptimizationResult>('apply_optimization', () => ({ id, success: true, message: 'Applied (preview)' }), { id }),
  revertOptimization: (id: string) =>
    safeInvoke<OptimizationResult>('revert_optimization', () => ({ id, success: true, message: 'Reverted (preview)' }), { id }),
  detectOptimizationState: (id: string) => safeInvoke<boolean>('detect_optimization_state', () => true, { id }),

  // Restore Point
  createRestorePoint: (description: string) =>
    safeInvoke<RestorePointResult>(
      'create_restore_point',
      () => ({ success: true, message: 'Restore point created (preview)' }),
      { description }
    ),
  getLatestRestorePoint: () => safeInvoke<string | null>('get_latest_restore_point', () => '2026-12-04 10:30 — Estz Safe Point'),

  // History
  getActionHistory: () =>
    safeInvoke<ActionRecord[]>('get_action_history', () => [
      {
        id: 'act-1',
        timestamp: '2026-12-04 10:32',
        action_id: 'power_ultimate',
        action_name: 'Ultimate Performance Power Plan',
        category: 'power',
        previous_value: 'Balanced',
        new_value: 'Ultimate Performance',
        registry_path: null,
        status: 'Applied',
        reverted: false,
      },
    ]),
  clearActionHistory: () => safeInvoke<void>('clear_action_history', () => undefined),

  // Process Manager
  listProcesses: () =>
    safeInvoke<ProcessInfo[]>('list_processes', () => [
      { pid: 4812, name: 'Code.exe', cpu_percent: 6.4, memory_mb: 1120, affinity_mask: 65535 },
      { pid: 9024, name: 'chrome.exe', cpu_percent: 4.8, memory_mb: 1640, affinity_mask: 65535 },
      { pid: 3110, name: 'rust-analyzer.exe', cpu_percent: 3.1, memory_mb: 890, affinity_mask: 255 },
      { pid: 7240, name: 'Discord.exe', cpu_percent: 1.2, memory_mb: 420, affinity_mask: 65280 },
    ]),
  getCpuTopology: () =>
    safeInvoke<CpuTopology>('get_cpu_topology', () => ({
      total_cores: 20,
      total_threads: 28,
      is_hybrid: true,
      p_core_mask: 65535,
      e_core_mask: 268369920,
      cores: [],
    })),
  setProcessAffinity: (pid: number, mask: number) =>
    safeInvoke<string>('set_process_affinity', () => 'Affinity updated', { pid, mask }),
  pinToPCores: (pid: number) => safeInvoke<string>('pin_to_p_cores', () => 'Pinned to P-Cores', { pid }),
  pinToECores: (pid: number) => safeInvoke<string>('pin_to_e_cores', () => 'Pinned to E-Cores', { pid }),
  resetAffinity: (pid: number) => safeInvoke<string>('reset_affinity', () => 'Affinity reset', { pid }),

  // Bloatware
  scanBloatware: () =>
    safeInvoke<BloatwareApp[]>('scan_bloatware', () => [
      { package_name: 'Microsoft.BingNews', display_name: 'Microsoft News', publisher: 'Microsoft', category: 'News', installed: true },
      { package_name: 'Microsoft.GamingApp', display_name: 'Xbox App', publisher: 'Microsoft', category: 'Gaming', installed: true },
      { package_name: 'Clipchamp.Clipchamp', display_name: 'Clipchamp Video Editor', publisher: 'Microsoft', category: 'Media', installed: true },
    ]),
  removeBloatware: (packages: string[]) =>
    safeInvoke<[string, boolean][]>('remove_bloatware', () => packages.map((p) => [p, true]), { packages }),
};
