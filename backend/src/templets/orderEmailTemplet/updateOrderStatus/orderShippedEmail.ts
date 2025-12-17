const orderShippedEmail = (
  name: string,
  orderNumber: string,
  trackingNumber?: string
) => {
  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #3498db 0%, #2980b9 100%); color: white; padding: 40px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; border-radius: 0 0 10px 10px; }
        .shipping-icon { font-size: 60px; margin-bottom: 10px; }
        .info-box { background: #d1ecf1; border-left: 4px solid #17a2b8; padding: 15px; margin: 20px 0; border-radius: 4px; }
        .tracking-box { background: #f8f9fa; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
        .tracking-number { font-size: 24px; font-weight: bold; color: #3498db; letter-spacing: 2px; }
        .timeline { margin: 30px 0; }
        .timeline-item { display: flex; align-items: center; margin: 15px 0; }
        .timeline-icon { width: 40px; height: 40px; background: #3498db; color: white; border-radius: 50%; display: flex; align-items: center; justify-content: center; margin-right: 15px; font-weight: bold; }
        .timeline-icon.completed { background: #27ae60; }
        .button { display: inline-block; background: #3498db; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 20px; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <div class="shipping-icon">📦✈️</div>
          <h1>Your Order Has Shipped!</h1>
        </div>
        <div class="content">
          <h2>Hi ${name}! 👋</h2>
          <p>Great news! Your order is on its way to you.</p>

          <div class="info-box">
            <p style="margin: 0;"><strong>Order Number:</strong> ${orderNumber}</p>
            <p style="margin: 10px 0 0 0;"><strong>Shipped Date:</strong> ${new Date().toLocaleDateString(
              "en-US",
              { dateStyle: "long" }
            )}</p>
          </div>

          ${
            trackingNumber
              ? `
            <div class="tracking-box">
              <p style="margin: 0 0 10px 0;">Tracking Number</p>
              <div class="tracking-number">${trackingNumber}</div>
              <p style="margin: 10px 0 0 0; font-size: 12px; color: #666;">Use this number to track your package</p>
            </div>
          `
              : ""
          }

          <div class="timeline">
            <h3>📍 Delivery Timeline</h3>
            <div class="timeline-item">
              <div class="timeline-icon completed">✓</div>
              <div>
                <strong>Order Confirmed</strong>
                <p style="margin: 0; color: #666; font-size: 14px;">Your order has been received</p>
              </div>
            </div>
            <div class="timeline-item">
              <div class="timeline-icon completed">✓</div>
              <div>
                <strong>Order Shipped</strong>
                <p style="margin: 0; color: #666; font-size: 14px;">Package is on the way</p>
              </div>
            </div>
            <div class="timeline-item">
              <div class="timeline-icon">3</div>
              <div>
                <strong>Out for Delivery</strong>
                <p style="margin: 0; color: #666; font-size: 14px;">Coming soon</p>
              </div>
            </div>
            <div class="timeline-item">
              <div class="timeline-icon">4</div>
              <div>
                <strong>Delivered</strong>
                <p style="margin: 0; color: #666; font-size: 14px;">Estimated in 3-5 business days</p>
              </div>
            </div>
          </div>

          <center>
            <a href="${
              process.env.FRONTEND_URL
            }/orders/${orderNumber}" class="button">Track Your Package</a>
          </center>

          <p>We'll send you another email when your package is delivered. If you have any questions, please contact our support team.</p>
          
          <p>Thank you for shopping with us! 🎉<br>The Ecom-App Team</p>
        </div>
        <div class="footer">
          <p>&copy; ${new Date().getFullYear()} Ecom-App. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};
export default orderShippedEmail;
