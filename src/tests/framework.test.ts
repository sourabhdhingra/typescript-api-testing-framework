import test from "node:test";
import assert from "node:assert/strict";
import type { Trade } from "../models/trade.js";
import { tradeSchema, type ValidatedTrade } from "../schemas/trade.schema.js";
import { createTrade } from "../factories/trade.factory.js";
import { after, afterEach, before } from "node:test";
import { server } from "../mocks/server.js";
import { TradeApiClient } from "../api/trade-api-client.js";
import { validateResponse } from "../validators/response.validator.js";
import {
  assertTradeIdentity,
  assertTradeStatus,
} from "../assertions/trade.assertions.js";
import { InMemoryTradeRepository } from "../repositories/trade.repository.js";
import { testConfig } from "../config/test-config.js";

test("should execute a basic test", () => {
  const expectedStatus = "EXECUTED";
  const actualStatus = "EXECUTED";

  assert.equal(actualStatus, expectedStatus);
});

test("should create a valid trade object", () => {
  const trade: Trade = {
    id: "TRD-1001",
    symbol: "EURUSD",
    quantity: 1000,
    price: 1.085,
    status: "EXECUTED",
  };

  assert.equal(trade.id, "TRD-1001");
  assert.equal(trade.status, "EXECUTED");
});

test("should validate a valid trade", () => {
  const apiResponse: unknown = {
    id: "TRD-1001",
    symbol: "EURUSD",
    quantity: 1000,
    price: 1.085,
    status: "EXECUTED",
  };

  const result = tradeSchema.safeParse(apiResponse);

  assert.equal(result.success, true);

  if (!result.success) {
    assert.fail("Expected trade validation to succeed");
  }

  const trade: ValidatedTrade = result.data;

  assert.equal(trade.id, "TRD-1001");
  assert.equal(trade.quantity, 1000);
});

test("should reject an invalid trade", () => {
  const apiResponse: unknown = {
    id: "TRD-1002",
    symbol: "EURUSD",
    quantity: "one thousand",
    price: 1.085,
    status: "COMPLETED",
  };

  const result = tradeSchema.safeParse(apiResponse);

  assert.equal(result.success, false);

  if (!result.success) {
    assert.ok(result.error.issues.length > 0);
  }
});

test("should create a trade using default values", () => {
  const trade = createTrade();

  assert.equal(trade.id, "TRD-1001");
  assert.equal(trade.symbol, "EURUSD");
  assert.equal(trade.quantity, 1000);
  assert.equal(trade.status, "EXECUTED");
});

test("should override selected trade properties", () => {
  const trade = createTrade({
    id: "TRD-1002",
    status: "EXECUTED",
  });

  assert.equal(trade.id, "TRD-1002");
  assert.equal(trade.status, "EXECUTED");

  // Unspecified properties retain their defaults.
  assert.equal(trade.symbol, "EURUSD");
  assert.equal(trade.quantity, 1000);
});

test("should create fresh trades with unique references", () => {
  const trade1 = createTrade();
  const trade2 = createTrade();

  assert.notEqual(trade1, trade2);
});

test("should create a trade with valid overrides", () => {
  const trade = createTrade({
    id: "TRD-1003",
    symbol: "GBPUSD",
    quantity: 500,
    price: 1.25,
    status: "PENDING",
  });

  assert.equal(trade.id, "TRD-1003");
  assert.equal(trade.symbol, "GBPUSD");
  assert.equal(trade.quantity, 500);
  assert.equal(trade.price, 1.25);
  assert.equal(trade.status, "PENDING");
});

test("should validate a trade with status override EXECUTED", () => {
  const trade = createTrade({ status: "EXECUTED" });

  const result = tradeSchema.safeParse(trade);

  assert.equal(result.success, true);

  if (!result.success) {
    assert.fail("Expected trade validation to succeed");
  }

  const validatedTrade: ValidatedTrade = result.data;

  assert.equal(validatedTrade.status, "EXECUTED");
});

// testing mocked api

// register the lifecycle hooks for the mock server
before(() => {
  server.listen({
    onUnhandledFrame: "error",
  });
});

afterEach(() => {
  server.resetHandlers();
});

after(() => {
  server.close();
});

test("should retrieve a trade through the API client", async () => {
  const client = new TradeApiClient(testConfig.baseUrl);

  const response = await client.getTrade("TRD-1001");

  assert.equal(response.status, 200);

  //   const responseData: unknown = await response.json();

  //   const result = tradeSchema.safeParse(responseData);

  const trade = await validateResponse(response, tradeSchema);

  assertTradeIdentity(trade, "TRD-1001");
  assertTradeStatus(trade, "EXECUTED");
});

test("should create a trade through the API client", async () => {
  const client = new TradeApiClient(testConfig.baseUrl);

  const trade = createTrade({
    id: "TRD-1002",
    status: "PENDING",
  });

  const response = await client.createTrade(trade);

  assert.equal(response.status, 201);

  const validatedTrade = await validateResponse(response, tradeSchema);

  assertTradeIdentity(validatedTrade, "TRD-1002");
  assertTradeStatus(validatedTrade, "PENDING");
});

// Add repository tests
test("should retrieve a trade from the repository", async () => {
  const initialTrade = createTrade({
    id: "TRD-3001",
    status: "EXECUTED",
  });

  const repository = new InMemoryTradeRepository([initialTrade]);

  const trade = await repository.findById("TRD-3001");

  assert.ok(trade);
  assert.equal(trade.id, "TRD-3001");
  assert.equal(trade.status, "EXECUTED");
});

test("should create a trade in the repository", async () => {
  const repository = new InMemoryTradeRepository();

  const trade = createTrade({
    id: "TRD-3002",
    status: "PENDING",
  });

  const createdTrade = await repository.create(trade);

  assert.equal(createdTrade.id, "TRD-3002");

  const storedTrade = await repository.findById("TRD-3002");

  assert.ok(storedTrade);
  assert.equal(storedTrade.status, "PENDING");
});

test("should update an existing trade", async () => {
  const initialTrade = createTrade({
    id: "TRD-3003",
    status: "PENDING",
  });

  const repository = new InMemoryTradeRepository([initialTrade]);

  const updatedTrade = await repository.update("TRD-3003", {
    status: "EXECUTED",
  });

  assert.ok(updatedTrade);
  assert.equal(updatedTrade.status, "EXECUTED");

  const storedTrade = await repository.findById("TRD-3003");

  assert.ok(storedTrade);
  assert.equal(storedTrade.status, "EXECUTED");
});

test("should return undefined when a trade does not exist", async () => {
  const repository = new InMemoryTradeRepository();

  const trade = await repository.findById("TRD-9999");

  assert.equal(trade, undefined);
});

test("should not allow duplicate trade IDs", async () => {
  const initialTrade = createTrade({
    id: "TRD-3004",
  });

  const repository = new InMemoryTradeRepository([initialTrade]);

  const duplicateTrade = createTrade({
    id: "TRD-3004",
  });

  await assert.rejects(() => repository.create(duplicateTrade), {
    message: "Trade TRD-3004 already exists",
  });
});

test("should not mutate stored data when a retrieved trade is modified", async () => {
  const initialTrade = createTrade({
    id: "TRD-3005",
    status: "PENDING",
  });

  const repository = new InMemoryTradeRepository([initialTrade]);

  const retrievedTrade = await repository.findById("TRD-3005");

  assert.ok(retrievedTrade);

  retrievedTrade.status = "REJECTED";

  const storedTrade = await repository.findById("TRD-3005");

  assert.ok(storedTrade);
  assert.equal(storedTrade.status, "PENDING");
});

test("should handle a trade not found response", async () => {
  const client = new TradeApiClient("http://localhost:3000/");

  const response = await client.getTrade("TRD-404");

  assert.equal(response.status, 404);

  const responseBody: unknown = await response.json();

  assert.deepEqual(responseBody, {
    message: "Trade not found",
  });
});

test("should reject an invalid trade response", async () => {
  const client = new TradeApiClient("http://localhost:3000/");

  const response = await client.getTrade("TRD-INVALID");

  assert.equal(response.status, 200);

  await assert.rejects(
    () => validateResponse(response, tradeSchema),
    /Response validation failed/,
  );
});

test("should reject when a network error occurs", async () => {
  const client = new TradeApiClient("http://localhost:3000/");

  await assert.rejects(() => client.getTrade("TRD-NETWORK"), TypeError);
});

test("should reject duplicate trade creation", async () => {
  const trade = createTrade({
    id: "TRD-4001",
  });

  const repository = new InMemoryTradeRepository([trade]);

  const duplicateTrade = createTrade({
    id: "TRD-4001",
  });

  await assert.rejects(() => repository.create(duplicateTrade), {
    message: "Trade TRD-4001 already exists",
  });
});
