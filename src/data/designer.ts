// EXPORTS: IDesigner, MOCK_DESIGNER

export interface IDesigner {
  id: string
  name: string
  englishName: string
  position: string
  experience: string
  slogan: string
  bio: string
  avatarUrl: string
  coreAbilities: string[]
  expertise: {
    directions: string[]
    tools: string[]
    proficient: string[]
  }
  services: string[]
  coreCompetencies: string[]
}

export const MOCK_DESIGNER: IDesigner = {
  id: '1',
  name: '黄韵麟',
  englishName: 'Willing Wong',
  position: 'AIGC设计师 · 视觉设计师',
  experience: '3年+',
  slogan: '通过策略与内容搭建品牌',
  bio: '专注品牌视觉与新媒体设计，擅长从策略层面构建品牌视觉体系，为客户提供从调研到落地的全链路设计解决方案。',
  avatarUrl: '/portfolio/avatar-hd.jpg', // 用户真实证件照（高清版，人物裁切放大）
  coreAbilities: ['内容策略', '内容创作', '数据复盘'],
  expertise: {
    directions: ['品牌视觉', '文创IP设计', '新媒体视觉', 'AI创意视觉', '审美风格体系搭建'],
    tools: ['PS', 'AI', 'C4D'],
    proficient: ['版式色彩', '摄影把控', '视觉物料创作'],
  },
  services: [
    '品牌视觉体系搭建',
    '文创IP设计',
    '新媒体视觉内容',
    'AI创意视觉落地',
    '视觉物料策划与产出',
  ],
  coreCompetencies: ['品牌视觉/文创IP', '新媒体/AI创意', '审美体系搭建'],
}
