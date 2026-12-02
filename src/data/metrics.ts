// EXPORTS: IMetric, MOCK_METRICS
export interface IMetric {
  id: string
  label: string
  value: number
  unit: string
  description: string
}

export const MOCK_METRICS: IMetric[] = [
  {
    id: '1',
    label: '互动率',
    value: 120,
    unit: '%',
    description: '品牌内容互动率显著提升，用户参与度翻倍',
  },
  {
    id: '2',
    label: '粉丝增长',
    value: 80,
    unit: '%',
    description: '账号粉丝规模快速扩张，品牌影响力持续扩大',
  },
  {
    id: '3',
    label: '触达提升',
    value: 60,
    unit: '%',
    description: '内容曝光范围大幅拓展，品牌声量有效增强',
  },
]