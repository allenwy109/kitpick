"use client";
import { lazy, Suspense } from "react";
export {useAccess} from "./billingAccess";

// next.config inlines an empty string for unset or invalid sandbox origins.
const Sandbox = process.env.NEXT_PUBLIC_BILLING_SANDBOX
  ? lazy(() => import("./SandboxAccount"))
  : null;

export default function BillingAccount(props: { product: string; origin: string }) {
  return Sandbox && <Suspense fallback={null}><Sandbox {...props} /></Suspense>;
}
