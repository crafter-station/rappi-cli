import { isPaymentUnconfirmed, PAYMENT_UNCONFIRMED_WARNING } from "../services/order";

export interface TextContent {
  type: "text";
  text: string;
}

/**
 * place_order's MCP content. The response itself is always the first block, as
 * JSON, so a client can parse it on both a confirmed and an unconfirmed
 * payment. The warning, when there is one, is a second block and never a prefix
 * of the JSON.
 */
export function placeOrderContent(result: unknown): { content: TextContent[] } {
  const json = JSON.stringify(result, null, 2) ?? "null";
  const warning = isPaymentUnconfirmed(result);
  return {
    content: warning
      ? [{ type: "text", text: json }, { type: "text", text: PAYMENT_UNCONFIRMED_WARNING }]
      : [{ type: "text", text: json }],
  };
}
