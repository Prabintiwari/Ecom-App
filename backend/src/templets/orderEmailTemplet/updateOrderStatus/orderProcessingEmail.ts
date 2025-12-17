const orderProcessingEmail = (name: string, orderNumber: string) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #f39c12 0%, #e67e22 100%); color: white; padding: 40px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }
        .info-box { background: #fff3cd; border-left: 4px solid #ffc107; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .steps { margin: 20px 0; }
        .step { display: flex; align-items: start; margin: 15px 0; }
        .step-number { width: 30px; height: 30px; background: #f39c12; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px; flex-shrink: 0; font-weight: bold; }
        .button { display: inline-block; background: #f39c12; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>⚙️ Order is Being Processed</h1>
        </div>
        <div class="content">
          <h2>Hi ${name}! 👋</h2>
          <p>Good news! Your order is now being processed and prepared for shipment.</p>

          <div class="info-box">
            <p style="margin: 0;"><strong>Order Number:</strong> ${orderNumber}</p>
            <p style="margin: 10px 0 0 0;"><strong>Status:</strong> Processing</p>
          </div>

          <div class="steps">
            <h3>📋 What happens next?</h3>
            <div class="step">
              <div class="step-number">1</div>
              <div>
                <strong>Quality Check</strong>
                <p style="margin: 5px 0 0 0; color: #666;">We verify all items in your order</p>
              </div>
            </div>
            <div class="step">
              <div class="step-number">2</div>
              <div>
                <strong>Careful Packaging</strong>
                <p style="margin: 5px 0 0 0; color: #666;">Your items are securely packed</p>
              </div>
            </div>
            <div class="step">
              <div class="step-number">3</div>
              <div>
                <strong>Ready for Shipment</strong>
                <p style="margin: 5px 0 0 0; color: #666;">Handover to delivery partner</p>
              </div>
            </div>
          </div>

          <p>We'll send you a tracking number as soon as your order ships. This usually takes 1-2 business days.</p>

          <center>
            <a href="${process.env.FRONTEND_URL}/orders/${orderNumber}" class="button">Track Your Order</a>
          </center>

          <p>Thank you for your patience! 🙏<br>The Ecom-App Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Ecom-App. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
export default orderProcessingEmail