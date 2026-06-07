export interface OrderModel {
  orderId: string;
  toyName: string;
  quantity: number;
  price: number;
  status: 'na' | 'paid' | 'canceled' | 'liked' | 'disliked';
}
