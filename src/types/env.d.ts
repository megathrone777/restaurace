declare global {
  namespace NodeJS {
    interface ProcessEnv {
      BLOB_READ_WRITE_TOKEN: string;
      BLOB_STORE_ID: string;
      NEXT_PUBLIC_SITE_URL?: string;
      TELEGRAM_BOT_TOKEN: string;
      TELEGRAM_CHAT_ID: string;
      TELEGRAM_SECRET: string;
      VERCEL_PROJECT_PRODUCTION_URL?: string;
    }
  }
}

export {};
