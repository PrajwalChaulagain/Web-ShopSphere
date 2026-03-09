import nodemailer from 'nodemailer';
import { ApiError } from '../exceptions/api.error';

// Configure transporter
const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST || 'smtp.gmail.com',
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true' || false, // true for 465, false for other ports
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// Verify connection configuration
transporter.verify((error, success) => {
  if (error) {
    console.log('Email service not configured properly:', error);
  } else {
    console.log('Email service is ready to accept messages');
  }
});

export const sendPasswordResetEmail = async (email: string, resetToken: string, userName: string) => {
  try {
    const resetUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}/reset-password/${resetToken}`;

    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Password Reset Request</h2>
        <p>Hi ${userName},</p>
        <p>You have requested to reset your password. Click the link below to reset it:</p>
        <p>
          <a href="${resetUrl}" style="background-color: #4CAF50; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block;">
            Reset Password
          </a>
        </p>
        <p>Or copy and paste this link in your browser:</p>
        <p><a href="${resetUrl}">${resetUrl}</a></p>
        <p>This link will expire in 1 hour.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <hr style="margin-top: 30px; border: none; border-top: 1px solid #ddd;">
        <p style="color: #999; font-size: 12px;">ShopSphere - Your E-Commerce Platform</p>
      </div>
    `;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Password Reset Request',
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', email);
  } catch (error) {
    console.error('Error sending password reset email:', error);
    throw new ApiError('Failed to send password reset email', 500);
  }
};

export const sendWelcomeEmail = async (email: string, userName: string) => {
  try {
    const htmlContent = `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2>Welcome to ShopSphere!</h2>
        <p>Hi ${userName},</p>
        <p>Your account has been successfully created. Welcome to our platform!</p>
        <p>You can now log in and start shopping.</p>
        <hr style="margin-top: 30px; border: none; border-top: 1px solid #ddd;">
        <p style="color: #999; font-size: 12px;">ShopSphere - Your E-Commerce Platform</p>
      </div>
    `;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: 'Welcome to ShopSphere',
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent to:', email);
  } catch (error) {
    console.error('Error sending welcome email:', error);
    // Don't throw error for welcome email as it's not critical
  }
};

export const sendOrderConfirmationEmail = async (
  email: string,
  userName: string,
  order: {
    _id: string;
    items: Array<{ product: any; quantity: number; price: number }>;
    totalAmount: number;
    paymentMethod: string;
    shippingAddress: {
      fullName: string;
      address: string;
      city: string;
      state: string;
      phoneNumber: string;
    };
  }
) => {
  try {
    const itemsHtml = order.items
      .map(
        (item) => `
        <tr>
          <td style="padding: 12px; border-bottom: 1px solid #eee;">${item.product?.name || 'Product'}</td>
          <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
          <td style="padding: 12px; border-bottom: 1px solid #eee; text-align: right;">Rs. ${(item.price * item.quantity).toLocaleString()}</td>
        </tr>`
      )
      .join('');

    const paymentLabel = order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'eSewa';

    const htmlContent = `
      <div style="font-family: 'Segoe UI', Arial, sans-serif; max-width: 600px; margin: 0 auto; background: #ffffff;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 8px 8px 0 0;">
          <h1 style="color: white; margin: 0; font-size: 24px;">Order Confirmed! 🎉</h1>
          <p style="color: rgba(255,255,255,0.9); margin: 8px 0 0;">Thank you for shopping with ShopSphere</p>
        </div>

        <div style="padding: 30px;">
          <p style="font-size: 16px; color: #333;">Hi ${userName},</p>
          <p style="color: #555; line-height: 1.6;">Your order <strong>#${String(order._id).slice(-8).toUpperCase()}</strong> has been placed successfully!</p>

          <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin: 0 0 15px; color: #333; font-size: 16px;">Order Details</h3>
            <table style="width: 100%; border-collapse: collapse;">
              <thead>
                <tr style="background: #eee;">
                  <th style="padding: 10px; text-align: left; font-size: 13px;">Item</th>
                  <th style="padding: 10px; text-align: center; font-size: 13px;">Qty</th>
                  <th style="padding: 10px; text-align: right; font-size: 13px;">Price</th>
                </tr>
              </thead>
              <tbody>
                ${itemsHtml}
              </tbody>
            </table>

            <div style="border-top: 2px solid #333; margin-top: 10px; padding-top: 10px; text-align: right;">
              <strong style="font-size: 18px; color: #333;">Total: Rs. ${order.totalAmount.toLocaleString()}</strong>
            </div>
          </div>

          <div style="display: flex; gap: 20px; margin: 20px 0;">
            <div style="flex: 1; background: #f0f7ff; border-radius: 8px; padding: 15px;">
              <h4 style="margin: 0 0 8px; color: #1a73e8; font-size: 13px;">Payment Method</h4>
              <p style="margin: 0; color: #333; font-weight: bold;">${paymentLabel}</p>
              <p style="margin: 4px 0 0; color: #666; font-size: 12px;">${order.paymentMethod === 'cod' ? 'Pay on delivery' : 'Paid via eSewa'}</p>
            </div>
          </div>

          <div style="background: #f8f9fa; border-radius: 8px; padding: 15px; margin: 20px 0;">
            <h4 style="margin: 0 0 8px; color: #333; font-size: 13px;">Shipping Address</h4>
            <p style="margin: 0; color: #555; line-height: 1.5;">
              ${order.shippingAddress.fullName}<br>
              ${order.shippingAddress.address}<br>
              ${order.shippingAddress.city}, ${order.shippingAddress.state}<br>
              Phone: ${order.shippingAddress.phoneNumber}
            </p>
          </div>

          <p style="color: #555; line-height: 1.6;">We'll notify you when your order is shipped. You can track your order status from your dashboard.</p>
        </div>

        <div style="background: #f8f9fa; padding: 20px; text-align: center; border-radius: 0 0 8px 8px;">
          <p style="color: #999; font-size: 12px; margin: 0;">ShopSphere - Modern Fashion Platform</p>
        </div>
      </div>
    `;

    const mailOptions = {
      from: process.env.SMTP_USER,
      to: email,
      subject: `Order Confirmed - #${String(order._id).slice(-8).toUpperCase()} | ShopSphere`,
      html: htmlContent,
    };

    await transporter.sendMail(mailOptions);
    console.log('Order confirmation email sent to:', email);
  } catch (error) {
    console.error('Error sending order confirmation email:', error);
    // Don't throw - email failure shouldn't block order
  }
};
