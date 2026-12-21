// Mock API server
import { http, HttpResponse, type JsonBodyType } from 'msw';
import { setupServer } from 'msw/node';

import { createTrade } from '../factories/trade.factory.js';

const handlers = [
    http.get('http://localhost:3000/trades/TRD-404',
        () => {
            return HttpResponse.json(
                {
                    message: 'Trade not found'
                },
                { status: 404 }
            );
        }
    ),
    http.get('http://localhost:3000/trades/TRD-INVALID', () => {
        return HttpResponse.json({
            id: 'TRD-INVALID',
            symbol: 'EURUSD',
            quantity: 'one thousand',
            price: 1.085,
            status: 'COMPLETED'
        });
    }
    ),
    http.get('http://localhost:3000/trades/TRD-NETWORK', () => {
        return HttpResponse.error();
    }
    ),
    http.get(
        'http://localhost:3000/trades/:id',
        ({ params }) => {
            const trade = createTrade({
                id: String(params.id),
                status: 'EXECUTED'
            });

            return HttpResponse.json(trade);
        }
    ),
    http.post(
        'http://localhost:3000/trades',
        async ({ request }) => {
            const requestBody: unknown = await request.json();

            return HttpResponse.json(requestBody as JsonBodyType, {
                status: 201
            });
        }
    )
];

export const server = setupServer(...handlers);
