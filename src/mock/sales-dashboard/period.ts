import type { DashboardPeriodOption } from '@/types/sales-dashboard'

export function fetchDashboardPeriodOptionsMock(): DashboardPeriodOption[] {
  return [
    { id: 't1', name: '新购特训营·8月期' },
    { id: 't2', name: '理念提升班·7月期' },
    { id: 't3', name: '售卖冲刺班·8月期' }
  ]
}
