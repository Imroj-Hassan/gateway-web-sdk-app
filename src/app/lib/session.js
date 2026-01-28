"use client";

import { SessionManager } from "@mapnests/gateway-web-sdk";

const sessionManageer = SessionManager.getInstance();

sessionManageer.configure({
  bootstrapUrl: "/api/bootstrap",
  tokenCookieName: "gateway_token",
  refreshInterval: 25 * 1000, // 25 seconds
  tokenExpiry: 30 * 1000, // 30 seconds
  maxRetries: 2,
  retryDelay: 500,
});

export default sessionManageer;
