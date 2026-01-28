"use client";

import { useState, useEffect } from "react";
import { useSession } from "@mapnests/gateway-web-sdk";
import sessionManager from "./lib/session";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Home() {
  const router = useRouter();
  const [checkingSession, setCheckingSession] = useState(true);
  const [currentUser, setCurrentUser] = useState<any>(null);

  // Using the SDK hook
  const { isLoading } = useSession({ autoInitialize: false });

  // Check if user is already logged in on mount
  useEffect(() => {
    const checkLoginStatus = async () => {
      try {
        const response = await fetch("/api/bootstrap");
        if (response.ok) {
          const data = await response.json();
          if (data.success && data.data) {
            await sessionManager.initialize();
            setCurrentUser(data.data.user);
          } else {
            router.push("/login");
          }
        } else {
          router.push("/login");
        }
      } catch (err) {
        console.log("No existing session");
        router.push("/login");
      } finally {
        setCheckingSession(false);
      }
    };

    checkLoginStatus();
  }, []);

  // Logout handler
  const handleLogout = async () => {
    try {
      await fetch("/api/auth/logout", { method: "POST" });
      setCurrentUser(null);
      sessionManager.destroy();
      console.log("Logged out");
      router.push("/login");
    } catch (err) {
      console.error("Logout error:", err);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-semibold mb-8 text-gray-900">
          Gateway SDK Demo
        </h1>

        {checkingSession || isLoading ? (
          <div className="max-w-md mx-auto mt-20 text-center">
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-32 mx-auto"></div>
            </div>
          </div>
        ) : (
          <>
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 mb-8">
              <div className="flex justify-between items-center">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">
                    {currentUser?.name}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {currentUser?.email} • {currentUser?.role}
                  </p>
                </div>
                <div className="flex space-x-3">
                  <Link
                    href="/products"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition"
                  >
                    Products
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-2.5 rounded-lg font-medium transition"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>

            {/* Timing Info Banner */}
            <div className="bg-blue-50 border-2 border-blue-300 rounded-lg p-4 mb-6">
              <h3 className="font-semibold text-blue-900 mb-2">
                ⏱️ Testing Configuration
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                <div className="bg-white p-3 rounded border border-blue-200">
                  <div className="font-semibold text-blue-800">
                    Token Expiry:
                  </div>
                  <div className="text-2xl font-bold text-blue-600">
                    30 seconds
                  </div>
                  <div className="text-xs text-gray-600">
                    Normally 30 minutes
                  </div>
                </div>
                <div className="bg-white p-3 rounded border border-blue-200">
                  <div className="font-semibold text-green-800">
                    SDK Refreshes at:
                  </div>
                  <div className="text-2xl font-bold text-green-600">
                    25 seconds
                  </div>
                  <div className="text-xs text-gray-600">
                    Before expiry (normally 25 min)
                  </div>
                </div>
                <div className="bg-white p-3 rounded border border-blue-200">
                  <div className="font-semibold text-orange-800">
                    Buffer Time:
                  </div>
                  <div className="text-2xl font-bold text-orange-600">
                    5 seconds
                  </div>
                  <div className="text-xs text-gray-600">
                    Prevents token expiry
                  </div>
                </div>
              </div>
              <div className="mt-3 text-sm text-blue-800 bg-blue-100 p-2 rounded">
                💡 <strong>Why this matters:</strong> SDK refreshes BEFORE token
                expires, so users never hit the expiry limit!
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
