import { billingOrigin } from "./src/lib/billing-sandbox";
import type { NextConfig } from "next";
const config: NextConfig = {
  output: "export",
  env: {
    NEXT_PUBLIC_BILLING_ORIGIN: billingOrigin(
      process.env.NEXT_PUBLIC_BILLING_ORIGIN ?? process.env.NEXT_PUBLIC_BILLING_SANDBOX
    ),
  },
  trailingSlash: true,
  images: { unoptimized: true },
  devIndicators: false,
};
export default config;
