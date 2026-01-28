import { NextResponse } from "next/server";
import { userStore } from "../../../lib/userStore";

export async function POST(request) {
  try {
    const { email, password } = await request.json();

    console.log(`🔐 Login attempt for: ${email}`);

    // Validate input
    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "Email and password are required" },
        { status: 400 },
      );
    }

    // Verify credentials
    const user = userStore.verifyCredentials(email, password);

    if (!user) {
      console.log(`❌ Login failed for: ${email} - Invalid credentials`);
      return NextResponse.json(
        { success: false, error: "Invalid email or password" },
        { status: 401 },
      );
    }

    // Create session
    const session = userStore.createSession(user.id);

    console.log(`✅ Login successful for: ${email} (${user.name})`);

    // Create response
    const response = NextResponse.json({
      success: true,
      message: "Login successful",
      data: {
        user,
        session: {
          sessionId: session.sessionId,
          expiresAt: session.expiresAt,
        },
      },
    });

    // Set HttpOnly cookie with session token
    response.cookies.set({
      name: "token",
      value: session.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 30,
      path: "/",
    });

    return response;
  } catch (error) {
    console.error("Login error:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
