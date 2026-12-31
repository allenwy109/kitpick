export const sandboxApi = "https://billing-sandbox.aiotfy.com";

export function billingOrigin(value: string | undefined) {
  return value === sandboxApi || value === "https://billing.aiotfy.com" ? value : "";
}

export function checkMode(value: { sandbox?: unknown }, sandbox: boolean) {
  if (value.sandbox !== sandbox) throw Error("Invalid billing response.");
}

// Keep the buyer's email out of storage while isolating live checkout retries.
export async function buyerKey(base: string, email: string) {
  const bytes = new TextEncoder().encode(email.trim().toLowerCase());
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return base + ":" + Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
}

function orderAction(status: string) {
  switch (status) {
    case "missing":
    case "created":
    case "open":
    case "pending":
      return { retry: true, clear: false, notice: "Your payment is processing. Check your purchases again shortly." };
    case "expired":
    case "failed":
    case "refunded":
      return { retry: false, clear: true, notice: `Checkout ${status}. Start a new checkout to try again.` };
    case "paid":
      return { retry: false, clear: true, notice: "Payment received. Verify your email to see purchases." };
    case "suspended":
      return { retry: false, clear: false, notice: "Payment is under review. Please wait before retrying." };
    default:
      return { retry: false, clear: false, notice: "Check your purchase status before retrying." };
  }
}

export function applyOrderStatus(status: string, storage: Pick<Storage, "removeItem">, key: string) {
  const action = orderAction(status);
  if (action.clear) storage.removeItem(key);
  return action;
}

// A live return can precede the webhook. Keep polling only in memory.
export function applyLiveReturn(status: string, key: string, cached: string, current: string) {
  const action = orderAction(status);
  if ((action.clear || status === "pending" || status === "suspended") &&
      sessionStorage.getItem(key) === cached) {
    sessionStorage.removeItem(key);
    if (sessionStorage.getItem(current) === key) sessionStorage.removeItem(current);
  }
  return action;
}

export async function activateProject(
  readProject: () => string | null,
  sku: string,
  activate: (workspace: string) => Promise<{ sku: string; workspace: string }>,
) {
  const workspace = readProject();
  if (!workspace) return false;
  const grant = await activate(workspace);
  return grant.sku === sku && grant.workspace === workspace && readProject() === workspace;
}

export async function activationPayload(
  token: string, id: string, sku: string, workspace: string,
) {
  const v = "kitpick:v1";
  const input = JSON.stringify([v, "commitment", "unmetered:" + sku]);
  const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(input));
  const c = Array.from(new Uint8Array(digest), b => b.toString(16).padStart(2, "0")).join("");
  return { token, id, sku, workspace, commitment: { v, c } };
}
