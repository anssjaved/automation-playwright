/**
 * Mock gRPC Server for Testing
 * 
 * This is a simple in-memory gRPC server that implements the CRUDService
 * defined in your proto file. Use this for testing your Playwright tests.
 * 
 * Usage:
 *   node mock-grpc-server.js
 * 
 * Server will run on: localhost:9000
 */

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const fs = require('fs');

// Try to find proto file in multiple possible locations
const possibleProtoPaths = [
  path.resolve(__dirname, 'grpc/protos/crud.proto'),
  path.resolve(__dirname, 'grpc/proto/crud.proto'),
  path.resolve(__dirname, './grpc/protos/crud.proto'),
  path.resolve(__dirname, './grpc/proto/crud.proto'),
];

let PROTO_PATH = null;
for (const p of possibleProtoPaths) {
  if (fs.existsSync(p)) {
    PROTO_PATH = p;
    break;
  }
}

if (!PROTO_PATH) {
  console.error('❌ Could not find crud.proto file!');
  console.error('Searched in:');
  possibleProtoPaths.forEach(p => console.error('  -', p));
  console.error('\nPlease ensure your proto file is in one of these locations.');
  process.exit(1);
}

console.log('✓ Loading proto file from:', PROTO_PATH);

const packageDefinition = protoLoader.loadSync(PROTO_PATH, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition);
const crudService = protoDescriptor.grpcbin.CRUDService;

if (!crudService) {
  console.error('❌ CRUDService not found in proto file!');
  console.error('Make sure your proto file defines: service CRUDService {...}');
  process.exit(1);
}

console.log('✓ Proto file loaded successfully');

// In-memory storage for resources
const resourceStore = new Map();
let resourceIdCounter = 1;

/**
 * Generate a unique resource ID
 */
function generateId() {
  return `resource-${Date.now()}-${resourceIdCounter++}`;
}

/**
 * Implementation of gRPC service methods
 */
const serviceImplementation = {
  /**
   * Create a new resource
   */
  create: (call, callback) => {
    console.log('→ CREATE called with:', call.request);
    
    try {
      const { name, description, metadata } = call.request;
      
      // Validate input
      if (!name || name.trim() === '') {
        return callback({
          code: grpc.status.INVALID_ARGUMENT,
          details: 'Resource name is required',
        });
      }
      
      // Create resource
      const id = generateId();
      const resource = {
        id,
        name,
        description: description || '',
        metadata: metadata || {},
        created_at: new Date().toISOString(),
        success: true,
        message: 'Resource created successfully',
      };
      
      // Store resource
      resourceStore.set(id, resource);
      
      console.log('✓ Resource created:', id);
      callback(null, resource);
    } catch (error) {
      console.error('✗ Error creating resource:', error);
      callback({
        code: grpc.status.INTERNAL,
        details: error.message,
      });
    }
  },

  /**
   * Read a resource by ID
   */
  read: (call, callback) => {
    console.log('→ READ called with:', call.request);
    
    try {
      const { id } = call.request;
      
      if (!id) {
        return callback({
          code: grpc.status.INVALID_ARGUMENT,
          details: 'Resource ID is required',
        });
      }
      
      const resource = resourceStore.get(id);
      
      if (!resource) {
        return callback({
          code: grpc.status.NOT_FOUND,
          details: `Resource with ID ${id} not found`,
        });
      }
      
      console.log('✓ Resource found:', id);
      callback(null, {
        ...resource,
        success: true,
        message: 'Resource retrieved successfully',
      });
    } catch (error) {
      console.error('✗ Error reading resource:', error);
      callback({
        code: grpc.status.INTERNAL,
        details: error.message,
      });
    }
  },

  /**
   * Update an existing resource
   */
  update: (call, callback) => {
    console.log('→ UPDATE called with:', call.request);
    
    try {
      const { id, name, description, metadata } = call.request;
      
      if (!id) {
        return callback({
          code: grpc.status.INVALID_ARGUMENT,
          details: 'Resource ID is required',
        });
      }
      
      const resource = resourceStore.get(id);
      
      if (!resource) {
        return callback({
          code: grpc.status.NOT_FOUND,
          details: `Resource with ID ${id} not found`,
        });
      }
      
      // Update resource
      const updatedResource = {
        ...resource,
        name: name || resource.name,
        description: description || resource.description,
        metadata: metadata || resource.metadata,
        updated_at: new Date().toISOString(),
        success: true,
        message: 'Resource updated successfully',
      };
      
      resourceStore.set(id, updatedResource);
      
      console.log('✓ Resource updated:', id);
      callback(null, updatedResource);
    } catch (error) {
      console.error('✗ Error updating resource:', error);
      callback({
        code: grpc.status.INTERNAL,
        details: error.message,
      });
    }
  },

  /**
   * Delete a resource by ID
   */
  delete: (call, callback) => {
    console.log('→ DELETE called with:', call.request);
    
    try {
      const { id } = call.request;
      
      if (!id) {
        return callback({
          code: grpc.status.INVALID_ARGUMENT,
          details: 'Resource ID is required',
        });
      }
      
      const exists = resourceStore.has(id);
      
      if (!exists) {
        return callback({
          code: grpc.status.NOT_FOUND,
          details: `Resource with ID ${id} not found`,
        });
      }
      
      resourceStore.delete(id);
      
      console.log('✓ Resource deleted:', id);
      callback(null, {
        id,
        success: true,
        message: 'Resource deleted successfully',
      });
    } catch (error) {
      console.error('✗ Error deleting resource:', error);
      callback({
        code: grpc.status.INTERNAL,
        details: error.message,
      });
    }
  },

  /**
   * List resources with pagination
   */
  list: (call, callback) => {
    console.log('→ LIST called with:', call.request);
    
    try {
      const { page = 1, page_size = 10 } = call.request;
      
      // Get all resources
      const allResources = Array.from(resourceStore.values());
      
      // Calculate pagination
      const startIndex = (page - 1) * page_size;
      const endIndex = startIndex + page_size;
      const paginatedResources = allResources.slice(startIndex, endIndex);
      
      console.log(`✓ Listing ${paginatedResources.length} resources (total: ${allResources.length})`);
      
      callback(null, {
        resources: paginatedResources,
        total: allResources.length,
        page,
        page_size,
        success: true,
        message: 'Resources retrieved successfully',
      });
    } catch (error) {
      console.error('✗ Error listing resources:', error);
      callback({
        code: grpc.status.INTERNAL,
        details: error.message,
      });
    }
  },
};

/**
 * Start the gRPC server
 */
function startServer() {
  const server = new grpc.Server();
  
  // Add service implementation
  server.addService(crudService.service, serviceImplementation);
  
  // Bind server to port
  const PORT = process.env.GRPC_PORT || '9000';
  const HOST = '0.0.0.0';
  const address = `${HOST}:${PORT}`;
  
  server.bindAsync(
    address,
    grpc.ServerCredentials.createInsecure(),
    (error, port) => {
      if (error) {
        console.error('❌ Failed to start server:', error.message);
        console.error('Make sure port 9000 is not already in use.');
        process.exit(1);
      }
      
      console.log('');
      console.log('╔════════════════════════════════════════════╗');
      console.log('║   Mock gRPC CRUD Server                    ║');
      console.log('╚════════════════════════════════════════════╝');
      console.log(`✓ Server started successfully`);
      console.log(`✓ Listening on: ${address}`);
      console.log(`✓ Service: grpcbin.CRUDService`);
      console.log(`✓ Methods: Create, Read, Update, Delete, List`);
      console.log(`✓ Proto file: ${PROTO_PATH}`);
      console.log('');
      console.log('Server is ready to accept connections!');
      console.log('Press Ctrl+C to stop the server');
      console.log('─────────────────────────────────────────────');
      console.log('');
      
      server.start();
    }
  );
}

// Handle graceful shutdown
process.on('SIGINT', () => {
  console.log('\n\n─────────────────────────────────────────────');
  console.log('Shutting down gRPC server...');
  console.log(`✓ ${resourceStore.size} resources were in memory`);
  console.log('✓ Server stopped');
  process.exit(0);
});

// Start the server
console.log('Starting gRPC server...\n');
startServer();