/** 领导数据看板 V2.0 查询 */
export interface LeaderBoardV2Query {
  /** 统计周周一，YYYY-MM-DD */
  week: string
  /** 部门；空字符串表示管辖范围全部 */
  deptId: string
}

export interface LeaderBoardV2Dept {
  id: string
  name: string
}

export interface LeaderBoardV2Options {
  hasScope: boolean
  scopeNames: string[]
  depts: LeaderBoardV2Dept[]
  defaultWeek: string
}

export interface TargetCard {
  key: string
  title: string
  issued: boolean
  monthTarget: string
  shouldDone: string
  actual: string
  gap: string
  rate: string
  behind: boolean
}

export interface DevRateRow {
  name: string
  rate: string
  completion: string
  delta: string
  behind: boolean
}

export interface TeamMetric {
  name: string
  primary: string
  secondary: string
}

export interface ChannelRow {
  id: string
  name: string
  day6: string
  target: string
  hasTarget: boolean
  deleteRate: string
  behind: boolean
  teams: TeamMetric[]
}

export interface ClassRow {
  id: string
  name: string
  attend: string
  installRate: string
  homework: string
  teams: TeamMetric[]
}

export interface PersonRow {
  name: string
  devRate: string
  noOrder: boolean
}

export interface OrgGroup {
  id: string
  name: string
  rate: string
  behind: boolean
  people: PersonRow[]
}

export interface OrgDept {
  id: string
  name: string
  rate: string
  behind: boolean
  groups: OrgGroup[]
}

export interface TierRow {
  band: string
  count: number
  ratio: string
}

export interface UpgradeRow {
  name: string
  amount: string
  orders: number
  rate: string
  behind: boolean
}

export interface PriceRow {
  id: string
  name: string
  rate: string
  teams: TeamMetric[]
}

export interface AccountRow {
  name: string
  upgradeRate: string
  burstRate: string
}

export interface RiskRow {
  star: string
  resource: number
  totalRate: string
  day5: string
  day10: string
  day30: string
  over: boolean
}

export interface ComplaintRow {
  star: string
  count: number
  channel: string
}

export interface RefundBlock {
  configured: boolean
  amount: string
  target: string
  over: boolean
  structure: string
}

export interface ActionItem {
  id: string
  type: string
  reason: string
  targetName: string
}

export interface LeaderBoardV2Data {
  hasScope: boolean
  updateTime: string
  scopeText: string
  confirmed: boolean
  confirmedAt: string
  targets: TargetCard[] | null
  devRates: DevRateRow[] | null
  channels: ChannelRow[] | null
  classes: ClassRow[] | null
  orgs: OrgDept[] | null
  tiers: TierRow[] | null
  noOrderCount: number | null
  noOrderResource: number | null
  upgrades: UpgradeRow[] | null
  prices: PriceRow[] | null
  accounts: AccountRow[] | null
  risks: RiskRow[] | null
  complaints: ComplaintRow[] | null
  refund: RefundBlock | null
  actions: ActionItem[]
}

export interface LeaderBoardV2ConfirmResult {
  confirmed: boolean
  confirmedAt: string
}
