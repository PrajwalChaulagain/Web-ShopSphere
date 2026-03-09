import crypto from 'crypto';

const ESEWA_SECRET_KEY = process.env.ESEWA_SECRET_KEY || '8gBm/:&EnhH.1/q';

export function generateEsewaSignature(message: string): string {
    const hmac = crypto.createHmac('sha256', ESEWA_SECRET_KEY);
    hmac.update(message);
    return hmac.digest('base64');
}

export function getEsewaPaymentUrl(): string {
    return process.env.ESEWA_PAYMENT_URL || 'https://rc-epay.esewa.com.np/api/epay/main/v2/form';
}

export function getEsewaProductCode(): string {
    return process.env.ESEWA_PRODUCT_CODE || 'EPAYTEST';
}
