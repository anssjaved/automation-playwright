import { credentials } from '@grpc/grpc-js';
import { CreateResourceInput, UpdateResourceInput, Resource, ListResourcesResponse } from '../types';
import { getGrpcClient } from '../utils/grpc-helper';

/**
 * Create a new resource
 */
export async function createResource(data: CreateResourceInput): Promise<Resource> {
  try {
    const client = getGrpcClient();
    
    console.log('→ Creating resource:', data.name);
    
    // Use 'create' method as defined in proto file
    const response = await new Promise((resolve, reject) => {
      client.create(
        {
          name: data.name,
          description: data.description,
          metadata: data.metadata || {},
        },
        (error: any, response: any) => {
          if (error) {
            reject(error);
          } else {
            resolve(response);
          }
        }
      );
    });

    console.log('✓ Resource created successfully:', response);
    return response as Resource;
  } catch (error: any) {
    const errorMessage = handleGrpcError(error);
    console.error('✗ Error creating resource:', errorMessage);
    throw new Error(`Failed to create resource: ${errorMessage}`);
  }
}

/**
 * Read a resource by ID
 */
export async function readResource(id: string): Promise<Resource> {
  try {
    const client = getGrpcClient();
    
    console.log('→ Reading resource:', id);
    
    // Use 'read' method as defined in proto file
    const response = await new Promise((resolve, reject) => {
      client.read(
        { id },
        (error: any, response: any) => {
          if (error) {
            reject(error);
          } else {
            resolve(response);
          }
        }
      );
    });

    console.log('✓ Resource read successfully:', response);
    return response as Resource;
  } catch (error: any) {
    const errorMessage = handleGrpcError(error);
    console.error('✗ Error reading resource:', errorMessage);
    throw new Error(`Failed to read resource: ${errorMessage}`);
  }
}

/**
 * Update an existing resource
 */
export async function updateResource(
  id: string,
  updates: Partial<UpdateResourceInput>
): Promise<Resource> {
  try {
    const client = getGrpcClient();
    
    console.log('→ Updating resource:', id, 'with data:', updates);
    
    // Use 'update' method as defined in proto file
    const response = await new Promise((resolve, reject) => {
      client.update(
        {
          id,
          name: updates.name || '',
          description: updates.description || '',
          metadata: updates.metadata || {},
        },
        (error: any, response: any) => {
          if (error) {
            reject(error);
          } else {
            resolve(response);
          }
        }
      );
    });

    console.log('✓ Resource updated successfully:', response);
    return response as Resource;
  } catch (error: any) {
    const errorMessage = handleGrpcError(error);
    console.error('✗ Error updating resource:', errorMessage);
    throw new Error(`Failed to update resource: ${errorMessage}`);
  }
}

/**
 * Delete a resource by ID
 */
export async function deleteResource(id: string): Promise<{ id: string; success: boolean; message: string }> {
  try {
    const client = getGrpcClient();
    
    console.log('→ Deleting resource:', id);
    
    // Use 'delete' method as defined in proto file
    const response = await new Promise((resolve, reject) => {
      client.delete(
        { id },
        (error: any, response: any) => {
          if (error) {
            reject(error);
          } else {
            resolve(response);
          }
        }
      );
    });

    console.log('✓ Resource deleted successfully:', response);
    return response as { id: string; success: boolean; message: string };
  } catch (error: any) {
    const errorMessage = handleGrpcError(error);
    console.error('✗ Error deleting resource:', errorMessage);
    throw new Error(`Failed to delete resource: ${errorMessage}`);
  }
}

/**
 * List resources with pagination
 */
export async function listResources(
  page: number = 1,
  pageSize: number = 10
): Promise<ListResourcesResponse> {
  try {
    const client = getGrpcClient();
    
    console.log(`→ Listing resources (page: ${page}, pageSize: ${pageSize})`);
    
    // Use 'list' method as defined in proto file
    const response = await new Promise((resolve, reject) => {
      client.list(
        {
          page,
          page_size: pageSize,
        },
        (error: any, response: any) => {
          if (error) {
            reject(error);
          } else {
            resolve(response);
          }
        }
      );
    });

    console.log('✓ Resources listed successfully:', response);
    return response as ListResourcesResponse;
  } catch (error: any) {
    const errorMessage = handleGrpcError(error);
    console.error('✗ Error listing resources:', errorMessage);
    throw new Error(`Failed to list resources: ${errorMessage}`);
  }
}

/**
 * Check if a resource exists
 */
export async function resourceExists(id: string): Promise<boolean> {
  try {
    await readResource(id);
    return true;
  } catch (error) {
    return false;
  }
}

/**
 * Count total resources
 */
export async function countResources(): Promise<number> {
  try {
    const response = await listResources(1, 1);
    return response.total || 0;
  } catch (error) {
    console.error('Error counting resources:', error);
    return 0;
  }
}

/**
 * Handle gRPC errors and return meaningful error messages
 */
function handleGrpcError(error: any): string {
  if (error.code) {
    const errorMessages: { [key: number]: string } = {
      1: 'Operation cancelled',
      2: 'Unknown error',
      3: 'Invalid argument',
      4: 'Deadline exceeded',
      5: 'Not found',
      6: 'Already exists',
      7: 'Permission denied',
      8: 'Resource exhausted',
      9: 'Failed precondition',
      10: 'Operation aborted',
      11: 'Out of range',
      12: 'Method not implemented',
      13: 'Internal error',
      14: 'Service unavailable',
      15: 'Data loss',
      16: 'Unauthenticated',
    };

    const message = errorMessages[error.code] || 'Unknown gRPC error';
    return `${error.code} ${error.details || message}`;
  }

  return error.message || 'Unknown error occurred';
}