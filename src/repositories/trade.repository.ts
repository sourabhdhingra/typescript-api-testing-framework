import type { Trade } from '../models/trade.js';

export class InMemoryTradeRepository {
  private trades: Trade[] = [];

  constructor(initialTrades: Trade[] = []) {
    this.trades = initialTrades.map(trade => ({ ...trade }));
  }

  async findById(id: string): Promise<Trade | undefined> {
    const trade = this.trades.find(trade => trade.id === id);

    return trade ? { ...trade } : undefined;
  }

  async findAll(): Promise<Trade[]> {
    return this.trades.map(trade => ({ ...trade }));
  }

  async create(trade: Trade): Promise<Trade> {
    const existingTrade = this.trades.some(
      existing => existing.id === trade.id
    );

    if (existingTrade) {
      throw new Error(`Trade ${trade.id} already exists`);
    }

    const storedTrade = { ...trade };

    this.trades.push(storedTrade);

    return { ...storedTrade };
  }

  async update(
    id: string,
    updates: Partial<Trade>
  ): Promise<Trade | undefined> {
    const index = this.trades.findIndex(trade => trade.id === id);

    if (index === -1) {
      return undefined;
    }

    const existingTrade = this.trades[index];

    if (!existingTrade) {
        return undefined;
    }

    const updatedTrade = {
      ...existingTrade,
      ...updates,
      id
    };

    this.trades[index] = updatedTrade;

    return { ...updatedTrade };
  }
}
