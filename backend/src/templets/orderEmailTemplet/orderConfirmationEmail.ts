const orderConfirmationEmail = (name: string, order: any) => {
  const itemsHtml = order.items
    .map((item: any) => {
      const thumbnail =
        item.product.thumbnail ||
        (item.product.images && item.product.images[0]) ||
        "";

      return `
    <tr>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0;">
        <div style="display: flex; align-items: center;">
          ${
            thumbnail
              ? `<img src="${thumbnail}" alt="${item.product.title}" 
               style="width: 50px; height: 50px; object-fit: cover; border-radius: 4px; margin-right: 10px;">`
              : ""
          }
          <span>${item.product.title}</span>
        </div>
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: center;">
        ${item.quantity}
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: right;">
        Rs. ${item.price.toFixed(2)}
      </td>
      <td style="padding: 10px; border-bottom: 1px solid #e0e0e0; text-align: right; font-weight: bold;">
        Rs. ${(item.price * item.quantity).toFixed(2)}
      </td>
    </tr>
  `;
    })
    .join("");

  return `
    <!DOCTYPE html>
    <html>
    <head>
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; margin: 0; padding: 0; }
        .container { max-width: 650px; margin: 0 auto; padding: 20px; }
        .header { background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); color: white; padding: 40px 20px; text-align: center; border-radius: 10px 10px 0 0; }
        .content { background: #ffffff; padding: 30px; border: 1px solid #e0e0e0; border-top: none; }
        .order-info { background: #f8f9fa; padding: 20px; border-radius: 8px; margin: 20px 0; }
        .info-row { display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px dashed #ddd; }
        .info-row:last-child { border-bottom: none; }
        table { width: 100%; border-collapse: collapse; margin: 20px 0; }
        th { background: #f8f9fa; padding: 12px; text-align: left; font-weight: bold; }
        .total-section { background: #667eea; color: white; padding: 15px; border-radius: 8px; margin: 20px 0; text-align: right; }
        .button { display: inline-block; background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; margin: 20px 0; }
        .footer { text-align: center; margin-top: 30px; padding-top: 20px; border-top: 1px solid #e0e0e0; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>🎉 Order Confirmed!</h1>
          <p style="margin: 10px 0 0 0;">Thank you for your order</p>
        </div>
        <div class="content">
          <h2>Hi ${name}! 👋</h2>
          <p>We've received your order and we're getting it ready. You'll receive a shipping confirmation email as soon as your order ships.</p>
          
          <div class="order-info">
            <h3 style="margin-top: 0;">📦 Order Details</h3>
            <div class="info-row">
              <strong>Order Number:</strong>
              <span>${order.orderNumber}</span>
            </div>
            <div class="info-row">
              <strong>Payment Method:</strong>
              <span>${order.paymentMethod}</span>
            </div>
            <div class="info-row">
              <strong>Order Date:</strong>
              <span>${new Date().toLocaleDateString("en-US", {
                dateStyle: "long",
              })}</span>
            </div>
          </div>

          <h3>🛍️ Order Items</h3>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th style="text-align: center;">Quantity</th>
                <th style="text-align: right;">Price</th>
                <th style="text-align: right;">Total</th>
              </tr>
            </thead>
            <tbody>
              ${itemsHtml}
            </tbody>
          </table>

          <div class="total-section">
            <h2 style="button font-size: 20px">Total: Rs. ${order.total.toFixed(2)}</h2>
          </div>

          <div class="order-info">
            <h3 style="margin-top: 0;">🚚 Shipping Address</h3>
            <p style="margin: 5px 0;">${
               order.user.name || ""
            }</p>
            <p style="margin: 5px 0;">${order.shippingInfo.street}</p>
            <p style="margin: 5px 0;">${order.shippingInfo.city}, ${
    order.shippingInfo.state || ""
  } </p>
            <p style="margin: 5px 0;">Phone: ${order.shippingInfo.phone}</p>
          </div>

          <center>
            <a href="${process.env.FRONTEND_URL}/orders/${
    order.orderNumber
  }" class="button">Track Your Order</a>
          </center>

          <p>If you have any questions, please don't hesitate to contact our customer support.</p>
          
          <p>Thank you for shopping with us! 🛒<br>The Ecom-App Team</p>
        </div>
        <div class="footer">
          <p>This is an automated email, please do not reply.</p>
          <p>&copy; ${new Date().getFullYear()} Ecom-App. All rights reserved.</p>
        </div>
      </div>
    </body>
    </html>
  `;
};

export default orderConfirmationEmail;
