export interface GiftStore {
  id: string
  name: string
  description: string
  color: string
  icon: string
}

export const giftStores: GiftStore[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    description: 'Nossa lista de presentes',
    color: '#F3E3AD',
    icon: '📦',
  },
  {
    id: 'camicado',
    name: 'Camicado',
    description: 'Lista para o nosso lar',
    color: '#B9CED8',
    icon: '🍽️',
  },
]
