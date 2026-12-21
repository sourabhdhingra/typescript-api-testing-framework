import type { Trade } from '../models/trade.js';

export class TradeApiClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl.endsWith('/')
      ? baseUrl
      : `${baseUrl}/`;
  }

  async getTrade(id: string): Promise<Response> {
    const url = new URL(
      `trades/${encodeURIComponent(id)}`,
      this.baseUrl
    );

    return fetch(url);
  }

  async createTrade(trade: Trade): Promise<Response> {
    const url = new URL('trades', this.baseUrl);

    return fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(trade)
    });
  }
}
