import dotenv from 'dotenv';
import { GrpcClientConfig } from '../types';

dotenv.config();

/**
 * gRPC Client Configuration
 * Configuration for connecting to grpcb.in service
 */
export const grpcConfig: GrpcClientConfig = {
  host: process.env.GRPC_HOST || 'grpcb.in',
  port: parseInt(process.env.GRPC_PORT || '9000', 10),
  useSsl: process.env.GRPC_USE_SSL === 'true',
  timeout: parseInt(process.env.GRPC_TIMEOUT || '30000', 10),
};

/**
 * Get full gRPC server address
 * @returns Server address string
 */
export function getGrpcAddress(): string {
  return `${grpcConfig.host}:${grpcConfig.port}`;
}

/**
 * Proto file path
 */
export const PROTO_PATH = require('path').join(__dirname, '../proto/crud.proto');

/**
 * Package name from proto file
 */
export const PACKAGE_NAME = 'grpcbin';

/**
 * Service name from proto file
 */
export const SERVICE_NAME = 'CRUDService';

/**
 * gRPC call options
 */
export const CALL_OPTIONS = {
  deadline: Date.now() + grpcConfig.timeout,
};