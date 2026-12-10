import { BlobServiceClient } from '@azure/storage-blob';
import { config } from './config.js';

const container = BlobServiceClient.fromConnectionString(config.azureConnectionString).getContainerClient(
  config.azureContainer
);

// Mở luồng tải blob. Ném RestError (statusCode 404) nếu blob không tồn tại.
export async function downloadBlob(blobName) {
  return container.getBlobClient(blobName).download();
}
