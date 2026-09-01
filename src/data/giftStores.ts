export interface GiftStore {
  id: string
  name: string
  description: string
  url: string       // TODO: Replace with actual list URL
  color: string
  icon: string
}

export const giftStores: GiftStore[] = [
  {
    id: 'amazon',
    name: 'Amazon',
    description: 'Nossa lista de presentes',
    url: 'https://www.amazon.com.br/hz/wishlist/ls/1L9BE9BGNEHM5?ref_=wl_share',
    color: '#F3E3AD',
    icon: '📦',
  },
  {
    id: 'camicado',
    name: 'Camicado',
    description: 'Lista para o nosso lar',
    url: 'https://www.camicado.com.br/lista/convidado/deborahejoao',
    color: '#B9CED8',
    icon: '🍽️',
  },
]
