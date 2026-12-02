// EXPORTS: IContact, MOCK_CONTACT
export interface IContact {
  id: string
  title: string
  subtitle: string
  phone: string
  email: string
  wechat: string
}

export const MOCK_CONTACT: IContact = {
  id: '1',
  title: 'Work with Me',
  subtitle: '从策略到落地的全链路视觉支持',
  phone: '132-6823-5660',
  email: '2248333879@qq.com',
  wechat: 'Willing Wong',
}