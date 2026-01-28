import { NextResponse } from "next/server";
import { userStore } from "../../../lib/userStore";
import { cookies } from "next/headers";

export async function POST() {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("gateway_token")?.value;

    if (token) {
      const session = userStore.getSessionByToken(token);
      if (session) {
        userStore.deleteSession(session.sessionId);
        console.log(`👋 User logged out: ${session.userId}`);
      }
    }

    const response = NextResponse.json({
      success: true,
      message: "Logged out successfully",
    });

    // Clear cookie
    response.cookies.delete("gateway_token");

    return response;
  } catch (error) {
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 },
    );
  }
}
