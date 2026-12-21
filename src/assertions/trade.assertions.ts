import assert from 'node:assert/strict';

import type { Trade, TradeStatus } from '../models/trade.js';

export function assertTradeStatus(
  trade: Trade,
  expectedStatus: TradeStatus
): void {
  assert.equal(
    trade.status,
    expectedStatus,
    `Expected trade ${trade.id} to have status ${expectedStatus}, but received ${trade.status}`
  );
}

export function assertTradeIdentity(
  trade: Trade,
  expectedId: string
): void {
  assert.equal(
    trade.id,
    expectedId,
    `Expected trade ID ${expectedId}, but received ${trade.id}`
  );
}
