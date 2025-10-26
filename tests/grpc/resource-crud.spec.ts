import { test, expect } from '@playwright/test';
import {
  createResource,
  readResource,
  updateResource,
  deleteResource,
  listResources,
  resourceExists,
  countResources,
} from '../../grpc/operations/resource.operations';
import { closeGrpcClient, testGrpcConnection } from '../../grpc/utils/grpc-helper';
import { CreateResourceInput, UpdateResourceInput } from '../../grpc/types';

/**
 * gRPC CRUD Operations Tests
 * Comprehensive tests for all CRUD operations using grpcb.in
 */

test.describe('gRPC CRUD Operations', () => {
  // Test connection before running tests
  test.beforeAll(async () => {
    const isConnected = await testGrpcConnection();
    expect(isConnected).toBe(true);
  });

  // Close connection after all tests
  test.afterAll(async () => {
    closeGrpcClient();
  });

  test.describe('CREATE Operations', () => {
    test('should create a new resource successfully', async () => {
      const resourceData: CreateResourceInput = {
        name: `Test Resource ${Date.now()}`,
        description: 'This is a test resource created via gRPC',
        metadata: {
          type: 'test',
          environment: 'playwright',
          timestamp: new Date().toISOString(),
        },
      };

      const response = await createResource(resourceData);

      expect(response).toBeDefined();
      expect(response.id).toBeTruthy();
      expect(response.name).toBe(resourceData.name);
      expect(response.description).toBe(resourceData.description);
      expect(response.success).toBe(true);
      expect(response.created_at).toBeTruthy();

      // Cleanup
      await deleteResource(response.id);
    });

    test('should create resource with minimal data', async () => {
      const resourceData: CreateResourceInput = {
        name: `Minimal Resource ${Date.now()}`,
        description: 'Minimal test resource',
      };

      const response = await createResource(resourceData);

      expect(response).toBeDefined();
      expect(response.id).toBeTruthy();
      expect(response.name).toBe(resourceData.name);
      expect(response.success).toBe(true);

      // Cleanup
      await deleteResource(response.id);
    });

    test('should create resource with metadata', async () => {
      const resourceData: CreateResourceInput = {
        name: `Metadata Resource ${Date.now()}`,
        description: 'Resource with metadata',
        metadata: {
          author: 'Test User',
          version: '1.0',
          tags: 'test,grpc,playwright',
        },
      };

      const response = await createResource(resourceData);

      expect(response).toBeDefined();
      expect(response.metadata).toBeDefined();
      expect(response.metadata?.author).toBe('Test User');
      expect(response.success).toBe(true);

      // Cleanup
      await deleteResource(response.id);
    });
  });

  test.describe('READ Operations', () => {
    let createdResourceId: string;

    test.beforeAll(async () => {
      // Create a resource for read tests
      const resourceData: CreateResourceInput = {
        name: `Read Test Resource ${Date.now()}`,
        description: 'Resource for testing read operations',
      };
      const response = await createResource(resourceData);
      createdResourceId = response.id;
    });

    test.afterAll(async () => {
      // Cleanup
      if (createdResourceId) {
        await deleteResource(createdResourceId);
      }
    });

    test('should read an existing resource', async () => {
      const response = await readResource(createdResourceId);

      expect(response).toBeDefined();
      expect(response.id).toBe(createdResourceId);
      expect(response.name).toBeTruthy();
      expect(response.description).toBeTruthy();
      expect(response.success).toBe(true);
    });

    test('should handle reading non-existent resource', async () => {
      const nonExistentId = 'non-existent-id-12345';
      
      try {
        await readResource(nonExistentId);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    test('should check if resource exists', async () => {
      const exists = await resourceExists(createdResourceId);
      expect(exists).toBe(true);

      const notExists = await resourceExists('non-existent-id');
      expect(notExists).toBe(false);
    });
  });

  test.describe('UPDATE Operations', () => {
    let resourceId: string;

    test.beforeEach(async () => {
      // Create a resource for each update test
      const resourceData: CreateResourceInput = {
        name: `Update Test Resource ${Date.now()}`,
        description: 'Resource for testing updates',
      };
      const response = await createResource(resourceData);
      resourceId = response.id;
    });

    test.afterEach(async () => {
      // Cleanup
      if (resourceId) {
        await deleteResource(resourceId);
      }
    });

    test('should update resource name', async () => {
      const newName = `Updated Name ${Date.now()}`;
      const updates: Partial<UpdateResourceInput> = {
        name: newName,
      };

      const response = await updateResource(resourceId, updates);

      expect(response).toBeDefined();
      expect(response.name).toBe(newName);
      expect(response.success).toBe(true);
      expect(response.updated_at).toBeTruthy();
    });

    test('should update resource description', async () => {
      const newDescription = 'This description has been updated';
      const updates: Partial<UpdateResourceInput> = {
        description: newDescription,
      };

      const response = await updateResource(resourceId, updates);

      expect(response.description).toBe(newDescription);
      expect(response.success).toBe(true);
    });

    test('should update multiple fields at once', async () => {
      const updates: Partial<UpdateResourceInput> = {
        name: `Fully Updated ${Date.now()}`,
        description: 'Completely updated resource',
        metadata: {
          updated: 'true',
          version: '2.0',
        },
      };

      const response = await updateResource(resourceId, updates);

      expect(response.name).toBe(updates.name);
      expect(response.description).toBe(updates.description);
      expect(response.success).toBe(true);
    });

    test('should update resource metadata', async () => {
      const updates: Partial<UpdateResourceInput> = {
        metadata: {
          key1: 'value1',
          key2: 'value2',
        },
      };

      const response = await updateResource(resourceId, updates);

      expect(response.metadata).toBeDefined();
      expect(response.success).toBe(true);
    });
  });

  test.describe('DELETE Operations', () => {
    test('should delete an existing resource', async () => {
      // Create a resource to delete
      const resourceData: CreateResourceInput = {
        name: `Delete Test Resource ${Date.now()}`,
        description: 'This resource will be deleted',
      };
      const createResponse = await createResource(resourceData);
      const resourceId = createResponse.id;

      // Delete the resource
      const deleteResponse = await deleteResource(resourceId);

      expect(deleteResponse).toBeDefined();
      expect(deleteResponse.id).toBe(resourceId);
      expect(deleteResponse.success).toBe(true);

      // Verify resource no longer exists
      const exists = await resourceExists(resourceId);
      expect(exists).toBe(false);
    });

    test('should handle deleting non-existent resource', async () => {
      const nonExistentId = 'non-existent-resource-id';

      try {
        await deleteResource(nonExistentId);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });

  test.describe('LIST Operations', () => {
    let createdResourceIds: string[] = [];

    test.beforeAll(async () => {
      // Create multiple resources for list tests
      const resources = [
        { name: `List Test 1 ${Date.now()}`, description: 'First test resource' },
        { name: `List Test 2 ${Date.now()}`, description: 'Second test resource' },
        { name: `List Test 3 ${Date.now()}`, description: 'Third test resource' },
      ];

      for (const resourceData of resources) {
        const response = await createResource(resourceData);
        createdResourceIds.push(response.id);
      }
    });

    test.afterAll(async () => {
      // Cleanup all created resources
      for (const id of createdResourceIds) {
        await deleteResource(id);
      }
    });

    test('should list resources with default pagination', async () => {
      const response = await listResources();

      expect(response).toBeDefined();
      expect(response.resources).toBeDefined();
      expect(Array.isArray(response.resources)).toBe(true);
      expect(response.success).toBe(true);
      expect(response.total).toBeGreaterThanOrEqual(0);
    });

    test('should list resources with custom page size', async () => {
      const pageSize = 5;
      const response = await listResources(1, pageSize);

      expect(response.page_size).toBe(pageSize);
      expect(response.resources.length).toBeLessThanOrEqual(pageSize);
    });

    test('should list resources from specific page', async () => {
      const page = 2;
      const pageSize = 2;
      const response = await listResources(page, pageSize);

      expect(response.page).toBe(page);
      expect(response.page_size).toBe(pageSize);
    });

    test('should count total resources', async () => {
      const count = await countResources();

      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });
  });

  test.describe('COMPLEX Scenarios', () => {
    test('should perform complete CRUD lifecycle', async () => {
      // 1. CREATE
      const createData: CreateResourceInput = {
        name: `Lifecycle Test ${Date.now()}`,
        description: 'Testing complete CRUD lifecycle',
        metadata: { stage: 'create' },
      };
      const createResponse = await createResource(createData);
      expect(createResponse.success).toBe(true);
      const resourceId = createResponse.id;

      // 2. READ
      const readResponse = await readResource(resourceId);
      expect(readResponse.success).toBe(true);
      expect(readResponse.name).toBe(createData.name);

      // 3. UPDATE
      const updateData: Partial<UpdateResourceInput> = {
        name: 'Updated Lifecycle Test',
        metadata: { stage: 'update' },
      };
      const updateResponse = await updateResource(resourceId, updateData);
      expect(updateResponse.success).toBe(true);
      expect(updateResponse.name).toBe(updateData.name);

      // 4. DELETE
      const deleteResponse = await deleteResource(resourceId);
      expect(deleteResponse.success).toBe(true);

      // 5. VERIFY DELETION
      const exists = await resourceExists(resourceId);
      expect(exists).toBe(false);
    });

    test('should create multiple resources and list them', async () => {
      const resourceIds: string[] = [];

      // Create multiple resources
      for (let i = 1; i <= 3; i++) {
        const resourceData: CreateResourceInput = {
          name: `Batch Resource ${i} - ${Date.now()}`,
          description: `Resource number ${i}`,
        };
        const response = await createResource(resourceData);
        resourceIds.push(response.id);
      }

      // List resources
      const listResponse = await listResources();
      expect(listResponse.resources.length).toBeGreaterThanOrEqual(3);

      // Cleanup
      for (const id of resourceIds) {
        await deleteResource(id);
      }
    });

    test('should handle concurrent operations', async () => {
      // Create resources concurrently
      const promises = [
        createResource({ name: `Concurrent 1 ${Date.now()}`, description: 'Test 1' }),
        createResource({ name: `Concurrent 2 ${Date.now()}`, description: 'Test 2' }),
        createResource({ name: `Concurrent 3 ${Date.now()}`, description: 'Test 3' }),
      ];

      const responses = await Promise.all(promises);

      expect(responses).toHaveLength(3);
      responses.forEach((response) => {
        expect(response.success).toBe(true);
        expect(response.id).toBeTruthy();
      });

      // Cleanup
      const deletePromises = responses.map((r) => deleteResource(r.id));
      await Promise.all(deletePromises);
    });
  });
});