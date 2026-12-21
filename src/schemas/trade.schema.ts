import { z } from 'zod';

export const tradeSchema = z.object({
    id: z.string(),
    symbol: z.string(),
    quantity: z.number().int().positive(),
    price: z.number().positive(),
    status: z.enum(['PENDING', 'EXECUTED', 'REJECTED']),
});

export type ValidatedTrade = z.infer<typeof tradeSchema>;