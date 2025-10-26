/**
 * Type definitions for gRPC CRUD operations
 * These types match the proto file message definitions
 */

/**
 * Configuration for gRPC client
 */
export interface GrpcClientConfig {
  host?: string;
  serverAddress?: string;
  port?: number;
  useSsl?: boolean;
  timeout?: number;
  protoPath?: string;
  serviceName?: string;
  packageName?: string;
  credentials?: any;
  options?: GrpcProtoLoaderOptions;
}

/**
 * Proto loader options
 */
export interface GrpcProtoLoaderOptions {
  keepCase?: boolean;
  longs?: Function;
  enums?: Function;
  bytes?: Function;
  defaults?: boolean;
  arrays?: boolean;
  objects?: boolean;
  oneofs?: boolean;
  json?: boolean;
  includeDirs?: string[];
}

/**
 * gRPC connection options
 */
export interface GrpcConnectionOptions {
  timeout?: number;
  retryAttempts?: number;
  retryDelay?: number;
  keepAlive?: boolean;
  keepAliveTimeMs?: number;
  keepAliveTimeoutMs?: number;
  enableTrace?: boolean;
}

/**
 * Input for creating a new resource
 */
export interface CreateResourceInput {
  name: string;
  description: string;
  metadata?: Record<string, string>;
}

/**
 * Input for updating an existing resource
 */
export interface UpdateResourceInput {
  name?: string;
  description?: string;
  metadata?: Record<string, string>;
}

/**
 * Resource entity representing a resource in the system
 */
export interface Resource {
  id: string;
  name: string;
  description: string;
  metadata?: Record<string, string>;
  created_at: string;
  updated_at?: string;
  success: boolean;
  message?: string;
}

/**
 * Response for list operations
 */
export interface ListResourcesResponse {
  resources: Resource[];
  total: number;
  page: number;
  page_size: number;
  success: boolean;
  message?: string;
}

/**
 * Response for delete operations
 */
export interface DeleteResourceResponse {
  id: string;
  success: boolean;
  message: string;
}

/**
 * Generic gRPC response wrapper
 */
export interface GrpcResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: GrpcError;
}

/**
 * gRPC error details
 */
export interface GrpcError {
  code: number;
  message: string;
  details?: string;
  metadata?: Record<string, any>;
}

/**
 * Pagination options
 */
export interface PaginationOptions {
  page?: number;
  pageSize?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

/**
 * Filter options for list operations
 */
export interface FilterOptions {
  name?: string;
  description?: string;
  metadata?: Record<string, string>;
  createdAfter?: string;
  createdBefore?: string;
  updatedAfter?: string;
  updatedBefore?: string;
}

/**
 * Complete list request with pagination and filters
 */
export interface ListResourcesRequest {
  pagination?: PaginationOptions;
  filters?: FilterOptions;
}