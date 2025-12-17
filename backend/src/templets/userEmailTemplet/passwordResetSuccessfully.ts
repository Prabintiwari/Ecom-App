const passwordResetSuccessEmail = (name: string) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { 
          font-family: Arial, sans-serif; 
          line-height: 1.6; 
          color: #333; 
          margin: 0;
          padding: 0;
        }
        .container { 
          max-width: 600px; 
          margin: 0 auto; 
          padding: 20px; 
        }
        .header { 
          background: linear-gradient(135deg, #2ecc71 0%, #27ae60 100%); 
          color: white; 
          padding: 40px; 
          text-align: center; 
          border-radius: 10px 10px 0 0; 
        }
        .success-icon { 
          font-size: 60px; 
          margin-bottom: 10px; 
        }
        .content { 
          background: #ffffff; 
          padding: 30px; 
          border: 1px solid #e0e0e0; 
          border-top: none; 
          border-radius: 0 0 10px 10px; 
        }
        .info-box { 
          background: #e8f5e9; 
          border-left: 4px solid #2ecc71; 
          padding: 15px; 
          margin: 20px 0; 
          border-radius: 4px;
        }
        .security-tips {
          background: #f8f9fa;
          padding: 20px;
          border-radius: 8px;
          margin: 20px 0;
        }
        .tip-item {
          padding: 8px 0;
          display: flex;
          align-items: start;
        }
        .tip-icon {
          margin-right: 10px;
          font-size: 18px;
        }
        .button { 
          display: inline-block; 
          background: #2ecc71; 
          color: white; 
          padding: 12px 30px; 
          text-decoration: none; 
          border-radius: 5px; 
          margin: 20px 0;
          font-weight: bold;
        }
        .warning-box {
          background: #fff3cd;
          border-left: 4px solid #ffc107;
          padding: 15px;
          margin: 20px 0;
          border-radius: 4px;
        }
        .footer { 
          text-align: center; 
          margin-top: 20px; 
          color: #666; 
          font-size: 12px; 
        }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">✅</div>
          <h1>Password Changed Successfully!</h1>
        </div>
        <div class="content">
          <h2>Hi ${name}! 👋</h2>
          
          <div class="info-box">
            <strong>✓ Your password has been reset successfully!</strong>
            <p style="margin: 10px 0 0 0;">You can now log in to your account using your new password.</p>
          </div>

          <p>This email confirms that your password was changed on <strong>${new Date().toLocaleString(
            "en-US",
            {
              dateStyle: "full",
              timeStyle: "short",
            }
          )}</strong>.</p>

          <div class="security-tips">
            <h3 style="margin-top: 0;">🔐 Security Tips</h3>
            <div class="tip-item">
              <span class="tip-icon">•</span>
              <span>Use a strong, unique password for your account</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">•</span>
              <span>Never share your password with anyone</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">•</span>
              <span>Enable two-factor authentication if available</span>
            </div>
            <div class="tip-item">
              <span class="tip-icon">•</span>
              <span>Change your password regularly</span>
            </div>
          </div>

          <center>
            <a href="${
              process.env.FRONTEND_URL || "http://localhost:3000"
            }/login" class="button">Login to Your Account</a>
          </center>

          <div class="warning-box">
            <strong>⚠️ Didn't change your password?</strong>
            <p style="margin: 10px 0 0 0;">If you didn't make this change, please contact our support team immediately and secure your account.</p>
          </div>

          <p>If you have any questions or concerns, feel free to reach out to our support team.</p>
          
          <p>Best regards,<br>The Ecom-App Team</p>
        </div>
        <div class="footer">
          <p>This is an automated security notification.</p>
          <p>&copy; ${new Date().getFullYear()} Ecom-App. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export default passwordResetSuccessEmail;
