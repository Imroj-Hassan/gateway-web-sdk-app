'use client';

import { useEffect } from 'react';
import { Geist, Geist_Mono } from "next/font/google";
import { SessionManager } from '@mapnests/gateway-web-sdk';
import { API_BASE_URL, BOOTSTRAP_PATH, TOKEN_COOKIE_NAME, REFRESH_INTERVAL, TOKEN_EXPIRY, CREDENTIALS } from '../config';
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  useEffect(() => {
    const sessionManager = SessionManager.getInstance();
    try {
      sessionManager.configure({
        bootstrapUrl: `${API_BASE_URL}${BOOTSTRAP_PATH}`,
        tokenCookieName: TOKEN_COOKIE_NAME,
        refreshInterval: REFRESH_INTERVAL * 60 * 1000,
        tokenExpiry: TOKEN_EXPIRY * 60 * 1000,
        credentials: CREDENTIALS,
      });
    } catch (error) {
      console.error('Failed to configure session manager:', error);
    }
    
    sessionManager.initialize().catch(err => console.error('Failed to initialize session:', err));
  }, []);

  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}
