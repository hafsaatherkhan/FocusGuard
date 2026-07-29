// Mock Email Service
exports.sendVerificationEmail = async (email, token) => {
  console.log(`[EMAIL MOCK] Verification email sent to ${email}. Token: ${token}`);
};

exports.sendPasswordResetEmail = async (email, token) => {
  console.log(`[EMAIL MOCK] Password reset email sent to ${email}. Token: ${token}`);
};
