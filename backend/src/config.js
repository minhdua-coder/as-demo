import 'dotenv/config';

function required(name) {
  const v = process.env[name];
  if (!v) {
    console.error(`Thiếu biến môi trường ${name}. Xem backend/.env.example`);
    process.exit(1);
  }
  return v;
}

export const config = {
  port: Number(process.env.PORT ?? 5000),
  databaseUrl: required('DATABASE_URL'),
  azureConnectionString: required('AZURE_STORAGE_CONNECTION_STRING'),
  azureContainer: process.env.AZURE_STORAGE_CONTAINER ?? 'ai-underwritting',
  corsOrigins: (process.env.CORS_ORIGIN ?? 'http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
};
