const need = (k: string, fallback?: string) => {
  const v = process.env[k] ?? fallback;
  if (v === undefined) throw new Error(`Missing environment variable ${k} (see .env.example)`);
  return v;
};

export const env = {
  port: Number(process.env.PORT ?? 8080),
  jwtSecret: need('JWT_SECRET', process.env.NODE_ENV === 'production' ? undefined : 'dev-only-secret'),
  razorpay: {
    keyId: process.env.RAZORPAY_KEY_ID ?? '',
    keySecret: process.env.RAZORPAY_KEY_SECRET ?? '',
    webhookSecret: process.env.RAZORPAY_WEBHOOK_SECRET ?? '',
  },
  artisanShare: Number(process.env.ARTISAN_SHARE ?? 0.92),
  autoReleaseDays: Number(process.env.AUTO_RELEASE_DAYS ?? 7),
  shiprocket: {
    email: process.env.SHIPROCKET_EMAIL ?? '',
    password: process.env.SHIPROCKET_PASSWORD ?? '',
    webhookToken: process.env.SHIPROCKET_WEBHOOK_TOKEN ?? '',
  },
  otpProvider: process.env.OTP_PROVIDER ?? 'console',
};
