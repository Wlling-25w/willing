// EXPORTS: IWorkProcess, MOCK_WORK_PROCESS
export interface IWorkProcess {
  id: string
  step: number
  title: string
  subtitle: string
  description: string
}

export const MOCK_WORK_PROCESS: IWorkProcess[] = [
  {
    id: '1',
    step: 1,
    title: 'Research',
    subtitle: '调研',
    description: '深入理解品牌背景、目标受众与市场定位',
  },
  {
    id: '2',
    step: 2,
    title: 'Planning',
    subtitle: '策划',
    description: '制定视觉策略与设计方向，明确产出路径',
  },
  {
    id: '3',
    step: 3,
    title: 'Execution',
    subtitle: '执行',
    description: '高质量落地视觉设计，确保细节与品质',
  },
  {
    id: '4',
    step: 4,
    title: 'Optimization',
    subtitle: '优化复盘',
    description: '数据驱动迭代，持续优化视觉效果与转化',
  },
]