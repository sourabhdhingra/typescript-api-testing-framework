import type { Trade } from "../models/trade.js";

// Trade Model is simple enough that shallow merging is enough for creating a new trade object. 
// In more complex scenarios, you might want to use a library like lodash.merge 
// or implement a custom deep merge function.
export function createTrade(overrides: Partial<Trade> = {}): Trade {
    const defaultTrade: Trade = {
        id: 'TRD-1001',
        symbol: 'EURUSD',
        quantity: 1000,
        price: 1.085,
        status: 'EXECUTED'
    };

    return { ...defaultTrade, ...overrides };
}