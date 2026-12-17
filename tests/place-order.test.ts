import { describe, expect, test } from "bun:test";
import { placeOrderContent } from "../src/mcp/place-order";
import {
  isPaymentUnconfirmed,
  PAYMENT_UNCONFIRMED_WARNING,
} from "../src/services/order";

interface Case {
  name: string;
  result: unknown;
  warns: boolean;
}

const cases: Case[] = [
  { name: "flag strict true", result: { order_id: "A1", split_payment_gate: true }, warns: true },
  { name: "flag false", result: { order_id: "A1", split_payment_gate: false }, warns: false },
  { name: "flag missing", result: { order_id: "A1" }, warns: false },
  { name: "flag null", result: { order_id: "A1", split_payment_gate: null }, warns: false },
  { name: "flag as the string true", result: { order_id: "A1", split_payment_gate: "true" }, warns: false },
  { name: "flag as 1", result: { order_id: "A1", split_payment_gate: 1 }, warns: false },
  { name: "response null", result: null, warns: false },
  { name: "response undefined", result: undefined, warns: false },
  { name: "response true", result: true, warns: false },
  { name: "response empty array", result: [], warns: false },
  {
    name: "array whose second order is unconfirmed",
    result: [{ order_id: "A1", split_payment_gate: false }, { order_id: "A2", split_payment_gate: true }],
    warns: true,
  },
  {
    name: "array of non-objects",
    result: [null, "A1", 2],
    warns: false,
  },
];

describe("place_order MCP content", () => {
  for (const c of cases) {
    test(c.name, () => {
      const { content } = placeOrderContent(c.result);
      // the response is always the first block, as JSON, on both outcomes
      expect(content[0]?.type).toBe("text");
      expect(JSON.parse(content[0]!.text)).toEqual(c.result ?? null);
      expect(content[0]!.text.startsWith(PAYMENT_UNCONFIRMED_WARNING)).toBe(false);
      if (c.warns) {
        expect(content).toHaveLength(2);
        expect(content[1]).toEqual({ type: "text", text: PAYMENT_UNCONFIRMED_WARNING });
      } else {
        expect(content).toHaveLength(1);
      }
    });
  }

  test("the warning says to check the existing order instead of retrying", () => {
    expect(PAYMENT_UNCONFIRMED_WARNING).toContain("existing order");
    expect(PAYMENT_UNCONFIRMED_WARNING).toContain("Do not retry checkout");
  });
});

describe("isPaymentUnconfirmed", () => {
  for (const c of cases) {
    test(c.name, () => {
      expect(isPaymentUnconfirmed(c.result)).toBe(c.warns);
    });
  }
});
