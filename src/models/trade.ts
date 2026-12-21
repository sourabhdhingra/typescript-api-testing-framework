export type TradeStatus =
  | 'PENDING'
  | 'EXECUTED'
  | 'REJECTED';

export interface Trade {
  id: string;
  symbol: string;
  quantity: number;
  price: number;
  status: TradeStatus;
}
