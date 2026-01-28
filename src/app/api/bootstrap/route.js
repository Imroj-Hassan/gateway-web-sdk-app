import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { userStore } from "../../lib/userStore";

// Bootstrap endpoint - validates existing session or requires login
export async function GET() {
  try {
    const timestamp = new Date().toLocaleTimeString();
    const cookieStore = await cookies();
    const token = cookieStore.get("gateway_token")?.value;

    console.log(`🔄 [${timestamp}] Bootstrap API called`);
    console.log(`🔍 [${timestamp}] Looking for token in cookies...`);
    console.log(
      `🍪 [${timestamp}] Token found:`,
      token ? `${token.substring(0, 20)}...` : "NO TOKEN",
    );
    // Check if token exists
    if (!token) {
      console.log(`❌ [${timestamp}] No token found - User must login`);
      return NextResponse.json(
        {
          success: false,
          error: "UNAUTHENTICATED",
          message: "No session found. Please login.",
        },
        { status: 401 },
      );
    }

    // Validate and refresh session
    console.log(`🔍 [${timestamp}] Validating session with token...`);
    const session = userStore.refreshSession(token);

    if (!session) {
      console.log(
        `❌ [${timestamp}] Invalid or expired session - token not found in database`,
      );
      return NextResponse.json(
        {
          success: false,
          error: "INVALID_SESSION",
          message: "Session expired. Please login again.",
        },
        { status: 401 },
      );
    }

    // Get user info from database
    const user = userStore.getUserById(session.userId);

    if (!user) {
      console.log(`❌ [${timestamp}] User not found in database`);
      return NextResponse.json(
        {
          success: false,
          error: "USER_NOT_FOUND",
          message: "User not found.",
        },
        { status: 404 },
      );
    }

    console.log(
      `✅ [${timestamp}] Session refreshed for user: ${user.email} (${user.name})`,
    );

    // Prepare response data
    const sessionData = {
      session_id: session.sessionId,
      user_id: user.id,
      expires_at: session.expiresAt,
      token: session.token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
      },
    };

    const response = NextResponse.json({
      success: true,
      message: "Session refreshed",
      data: sessionData,
    });

    // Set new token as HttpOnly cookie
    response.cookies.set({
      name: "gateway_token",
      value: session.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30, // 30 seconds
      path: "/",
    });

    console.log(`New token set in HttpOnly cookie, expires in 30 seconds`);

    return response;
  } catch (error) {
    console.error("Bootstrap error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
