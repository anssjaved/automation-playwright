import * as grpc from '@grpc/grpc-js';
import * as protoLoader from '@grpc/proto-loader';
import * as path from 'path';
import * as fs from 'fs';

let grpcClient: any = null;

/**
 * Find the proto file in possible locations
 */
function findProtoFile(): string {
  const possiblePaths = [
    path.resolve(__dirname, '../protos/crud.proto'),
    path.resolve(__dirname, '../proto/crud.proto'),
    path.resolve(__dirname, '../../grpc/protos/crud.proto'),
    path.resolve(__dirname, '../../grpc/proto/crud.proto'),
  ];

  for (const protoPath of possiblePaths) {
    if (fs.existsSync(protoPath)) {
      return protoPath;
    }
  }

  throw new Error(
    'Proto file not found! Searched in:\n' +
    possiblePaths.map(p => `  - ${p}`).join('\n')
  );
}

/**
 * Get or create gRPC client instance
 */
export function getGrpcClient(): any {
  if (grpcClient) {
    return grpcClient;
  }

  try {
    // Find proto file
    const PROTO_PATH = findProtoFile();

    // Load proto file
    const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
      keepCase: true,
      longs: String,
      enums: String,
      defaults: true,
      oneofs: true,
    });

    const protoDescriptor = grpc.loadPackageDefinition(packageDefinition) as any;
    
    // Get the service
    const packageObj = protoDescriptor.grpcbin;
    if (!packageObj) {
      throw new Error('Package "grpcbin" not found in proto file');
    }

    const ServiceConstructor = packageObj.CRUDService;
    if (!ServiceConstructor) {
      throw new Error('Service "CRUDService" not found in package "grpcbin"');
    }

    // Get server address
    const host = process.env.GRPC_HOST || 'localhost';
    const port = process.env.GRPC_PORT || '9000';
    const serverAddress = `${host}:${port}`;

    // Create credentials
    const useSsl = process.env.GRPC_USE_SSL === 'true';
    const credentials = useSsl
      ? grpc.credentials.createSsl()
      : grpc.credentials.createInsecure();

    // Create client instance
    grpcClient = new ServiceConstructor(serverAddress, credentials);

    console.log(`✓ gRPC client initialized for ${serverAddress}`);
    return grpcClient;
  } catch (error: any) {
    console.error('✗ Failed to initialize gRPC client:', error.message);
    throw error;
  }
}

/**
 * Test gRPC connection
 */
export async function testGrpcConnection(): Promise<boolean> {
  try {
    const client = getGrpcClient();
    
    // Test connection by attempting to list resources
    return new Promise((resolve) => {
      client.list(
        { page: 1, page_size: 1 },
        (error: any, response: any) => {
          if (error) {
            console.error('✗ gRPC connection test failed:', error.message);
            resolve(false);
          } else {
            console.log('✓ gRPC connection test successful');
            resolve(true);
          }
        }
      );
    });
  } catch (error: any) {
    console.error('✗ Error testing gRPC connection:', error.message);
    return false;
  }
}

/**
 * Close gRPC client connection
 */
export function closeGrpcClient(): void {
  if (grpcClient) {
    try {
      grpcClient.close();
      grpcClient = null;
      console.log('✓ gRPC client connection closed');
    } catch (error) {
      console.error('Error closing gRPC client:', error);
    }
  }
}

/**
 * Get gRPC error code name
 */
export function getGrpcErrorName(code: number): string {
  const errorCodes: { [key: number]: string } = {
    0: 'OK',
    1: 'CANCELLED',
    2: 'UNKNOWN',
    3: 'INVALID_ARGUMENT',
    4: 'DEADLINE_EXCEEDED',
    5: 'NOT_FOUND',
    6: 'ALREADY_EXISTS',
    7: 'PERMISSION_DENIED',
    8: 'RESOURCE_EXHAUSTED',
    9: 'FAILED_PRECONDITION',
    10: 'ABORTED',
    11: 'OUT_OF_RANGE',
    12: 'UNIMPLEMENTED',
    13: 'INTERNAL',
    14: 'UNAVAILABLE',
    15: 'DATA_LOSS',
    16: 'UNAUTHENTICATED',
  };

  return errorCodes[code] || 'UNKNOWN_ERROR';
}

/**
 * Reset client (force reconnection on next getGrpcClient call)
 */
export function resetGrpcClient(): void {
  closeGrpcClient();
}