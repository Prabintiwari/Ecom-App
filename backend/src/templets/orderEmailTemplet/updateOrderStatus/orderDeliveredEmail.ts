const orderDeliveredEmail = (name: string, orderNumber: string, total: number) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #27ae60 0%, #229954 100%); color: white; padding: 40px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }
        .success-icon { font-size: 60px; margin-bottom: 10px; }
        .info-box { background: #d4edda; border-left: 4px solid #28a745; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .feedback-section { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; text-align: center; }
        .star-rating { font-size: 30px; margin: 10px 0; }
        .button { display: inline-block; background: #27ae60; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 10px 5px; }
        .button-secondary { background: #667eea; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="success-icon">🎉✅</div>
          <h1>Order Delivered!</h1>
        </div>
        <div class="content">
          <h2>Hi ${name}! 👋</h2>
          <p>Your order has been successfully delivered! We hope you love your purchase.</p>

          <div class="info-box">
            <p style="margin: 0;"><strong>✓ Order Number:</strong> ${orderNumber}</p>
            <p style="margin: 10px 0 0 0;"><strong>✓ Total Amount:</strong> Rs. ${total.toFixed(2)}</p>
            <p style="margin: 10px 0 0 0;"><strong>✓ Delivered Date:</strong> ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
          </div>

          <div class="feedback-section">
            <h3 style="margin-top: 0;">💭 How was your experience?</h3>
            <p>Your feedback helps us improve our service and helps other customers make informed decisions.</p>
            <div class="star-rating">⭐⭐⭐⭐⭐</div>
            <center>
              <a href="${process.env.FRONTEND_URL}/orders/${orderNumber}/review" class="button">Leave a Review</a>
            </center>
          </div>

          <p><strong>Need to return or exchange?</strong><br>
          You have 7 days from the delivery date to initiate a return or exchange request.</p>

          <center>
            <a href="${process.env.FRONTEND_URL}/orders/${orderNumber}" class="button button-secondary">View Order Details</a>
            <a href="${process.env.FRONTEND_URL}/shop" class="button button-secondary">Continue Shopping</a>
          </center>

          <p>Thank you for choosing Ecom-App! We look forward to serving you again. 🛍️</p>
          
          <p>Best regards,<br>The Ecom-App Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Ecom-App. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
export default orderDeliveredEmail