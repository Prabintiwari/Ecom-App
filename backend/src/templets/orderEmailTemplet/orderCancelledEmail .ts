const orderCancelledEmail = (name: string, orderNumber: string, total: number, cancelledBy: 'user' | 'admin') => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #e74c3c 0%, #c0392b 100%); color: white; padding: 40px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }
        .info-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .order-details { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .refund-info { background: #d1ecf1; border-left: 4px solid #17a2b8; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>❌ Order Cancelled</h1>
        </div>
        <div class="content">
          <h2>Hi ${name}!</h2>
          
          ${cancelledBy === 'user' 
            ? '<p>Your order has been cancelled as per your request.</p>'
            : '<div class="info-box"><strong>Notice:</strong> Your order has been cancelled. If you did not request this, please contact our support team.</div>'
          }

          <div class="order-details">
            <h3 style="margin-top: 0;">📦 Cancelled Order Details</h3>
            <p><strong>Order Number:</strong> ${orderNumber}</p>
            <p><strong>Order Total:</strong> Rs. ${total.toFixed(2)}</p>
            <p><strong>Cancellation Date:</strong> ${new Date().toLocaleDateString('en-US', { dateStyle: 'long' })}</p>
          </div>

          <div class="refund-info">
            <h3 style="margin-top: 0;">💰 Refund Information</h3>
            <p>If you've already made the payment, your refund will be processed within 5-7 business days and credited back to your original payment method.</p>
          </div>

          <p>We're sorry to see you cancel your order. If there was an issue with your order, we'd love to hear your feedback so we can improve.</p>

          <center>
            <a href="${process.env.FRONTEND_URL}/shop" class="button">Continue Shopping</a>
          </center>

          <p>If you have any questions about the cancellation or refund process, please contact our customer support team.</p>
          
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

export default orderCancelledEmail