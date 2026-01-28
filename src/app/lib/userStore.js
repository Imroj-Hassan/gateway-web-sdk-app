// Simple in-memory user database (in production, this would be MongoDB, PostgreSQL, etc.)
const users = [
  {
    id: "user_001",
    email: "admin@test.com",
    password: "admin123", // In production: bcrypt.hash('admin123')
    name: "Admin User",
    role: "admin",
  },
  {
    id: "user_002",
    email: "user@test.com",
    password: "user123", // In production: bcrypt.hash('user123')
    name: "Regular User",
    role: "user",
  },
];

// In-memory session storage (in production: Redis, database, etc.)
const sessions = new Map();

export const userStore = {
  // Find user by email
  findByEmail(email) {
    return users.find((u) => u.email === email);
  },

  // Verify user credentials
  verifyCredentials(email, password) {
    const user = this.findByEmail(email);
    if (!user) {
      return null;
    }

    // In production: bcrypt.compare(password, user.password)
    if (user.password === password) {
      // Return user without password
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }

    return null;
  },

  // Create session
  createSession(userId) {
    const sessionId = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const token = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const session = {
      sessionId,
      token,
      userId,
      createdAt: Date.now(),
      expiresAt: Date.now() + 30 * 1000, // 30 seconds
      lastRefreshed: Date.now(),
    };

    sessions.set(sessionId, session);
    sessions.set(token, session); // Also store by token for quick lookup

    console.log(`✅ Session created for user ${userId}: ${sessionId}`);
    return session;
  },

  // Get session by token
  getSessionByToken(token) {
    return sessions.get(token);
  },

  // Validate and refresh session
  refreshSession(token) {
    const session = sessions.get(token);
    if (!session) {
      console.log(
        "❌ Session not found for token:",
        token ? `${token.substring(0, 20)}...` : "NO TOKEN",
      );
      console.log("📊 Active sessions:", this.getAllSessions().length);
      return null;
    }

    console.log(
      "✅ Session found:",
      session.sessionId,
      "for user:",
      session.userId,
    );

    // Check if expired
    if (Date.now() > session.expiresAt) {
      console.log("❌ Session expired:", session.sessionId);
      this.deleteSession(session.sessionId);
      return null;
    }

    // Refresh the session
    const newToken = `token_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const refreshedSession = {
      ...session,
      token: newToken,
      lastRefreshed: Date.now(),
      expiresAt: Date.now() + 30 * 1000,
    };

    // Keep old token valid for a grace period (5 seconds) to handle race conditions
    setTimeout(() => {
      sessions.delete(token);
      console.log(`Old token cleaned up: ${token.substring(0, 20)}...`);
    }, 5000);

    // Add new token reference
    sessions.set(session.sessionId, refreshedSession);
    sessions.set(newToken, refreshedSession);

    console.log(`Session refreshed: ${session.sessionId} - New token issued`);
    return refreshedSession;
  },

  // Delete session
  deleteSession(sessionId) {
    const session = sessions.get(sessionId);
    if (session) {
      sessions.delete(sessionId);
      sessions.delete(session.token);
      console.log(`🗑️ Session deleted: ${sessionId}`);
    }
  },

  // Get user by ID
  getUserById(userId) {
    const user = users.find((u) => u.id === userId);
    if (user) {
      const { password: _, ...userWithoutPassword } = user;
      return userWithoutPassword;
    }
    return null;
  },

  // Get all sessions (for debugging)
  getAllSessions() {
    return Array.from(sessions.entries())
      .filter(([key]) => key.startsWith("session_"))
      .map(([_, session]) => session);
  },
};
