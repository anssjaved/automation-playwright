# 🔌 gRPC CRUD Operations Guide

Complete guide for implementing and testing gRPC CRUD operations using **grpcb.in** in your Playwright project.

---

## 📋 Table of Contents

1. [Overview](#overview)
2. [Setup Instructions](#setup-instructions)
3. [Project Structure](#project-structure)
4. [gRPC Operations](#grpc-operations)
5. [Running Tests](#running-tests)
6. [API Reference](#api-reference)
7. [Troubleshooting](#troubleshooting)

---

## 🎯 Overview

This implementation provides a clean, maintainable structure for gRPC CRUD operations:

- ✅ **Create** - Add new resources
- ✅ **Read** - Retrieve resource details
- ✅ **Update** - Modify existing resources
- ✅ **Delete** - Remove resources
- ✅ **List** - Get all resources with pagination

**gRPC Endpoint:** `grpcb.in:9000`

---

## ⚙️ Setup Instructions

### 1️⃣ Install gRPC Dependencies

```bash
npm install @grpc/grpc-js @grpc/proto-loader --save
npm install @types/google-protobuf --save-dev
```

### 2️⃣ Verify Installation

```bash
npm list @grpc/grpc-js @grpc/proto-loader
```

### 3️⃣ Configure Environment Variables

Add to your `.env` file:

```env
GRPC_HOST=grpcb.in
GRPC_PORT=9000
GRPC_USE_SSL=false
GRPC_TIMEOUT=30000
```

### 4️⃣ Test Connection

```bash
npx ts-node -e "import('./grpc/utils/grpc-helper').then(m => m.testGrpcConnection())"
```

---

## 📁 Project Structure

```
automation-playwright/
│
├── grpc/
│   ├── config/
│   │   └── grpc.config.ts           # gRPC client configuration
│   │
│   ├── proto/
│   │   └── crud.proto               # Protocol buffer definition
│   │
│   ├── types/
│   │   └── index.ts                 # TypeScript interfaces
│   │
│   ├── utils/
│   │   └── grpc-helper.ts           # Connection & utility functions
│   │
│   └── operations/
│       └── resource.operations.ts    # CRUD operations
│
├── tests/
│   └── grpc/
│       └── resource-crud.spec.ts     # Comprehensive tests (30+)
│
└── .env                              # Environment configuration
```

---

## 🔧 gRPC Operations

### Create Resource

```typescript
import { createResource } from './grpc/operations/resource.operations';

const newResource = await createResource({
  name: 'My Resource',
  description: 'Resource description',
  metadata: {
    type: 'example',
    version: '1.0'
  }
});

console.log('Created:', newResource.id);
```

### Read Resource

```typescript
import { readResource } from './grpc/operations/resource.operations';

const resource = await readResource('resource-id-123');
console.log('Resource:', resource.name);
```

### Update Resource

```typescript
import { updateResource } from './grpc/operations/resource.operations';

const updated = await updateResource('resource-id-123', {
  name: 'Updated Name',
  description: 'Updated description'
});

console.log('Updated:', updated.updated_at);
```

### Delete Resource

```typescript
import { deleteResource } from './grpc/operations/resource.operations';

const result = await deleteResource('resource-id-123');
console.log('Deleted:', result.success);
```

### List Resources

```typescript
import { listResources } from './grpc/operations/resource.operations';

const result = await listResources(1, 10); // page 1, 10 items
console.log('Total resources:', result.total);
console.log('Resources:', result.resources);
```

---

## 🧪 Running Tests

### Run All gRPC Tests

```bash
npx playwright test tests/grpc
```

### Run Specific Test Suite

```bash
npx playwright test tests/grpc/resource-crud.spec.ts
```

### Run Specific Test

```bash
npx playwright test -g "should create a new resource"
```

### Run with Detailed Output

```bash
npx playwright test tests/grpc --reporter=list
```

### Run in Debug Mode

```bash
npx playwright test tests/grpc --debug
```

### Run in UI Mode

```bash
npx playwright test tests/grpc --ui
```

---

## 📚 API Reference

### Types

```typescript
// Resource structure
interface Resource {
  id: string;
  name: string;
  description: string;
  metadata?: Record<string, string>;
  created_at?: string;
  updated_at?: string;
}

// Create input
interface CreateResourceInput {
  name: string;
  description: string;
  metadata?: Record<string, string>;
}

// Update input
interface UpdateResourceInput {
  id: string;
  name?: string;
  description?: string;
  metadata?: Record<string, string>;
}
```

### Functions

#### `createResource(data: CreateResourceInput): Promise<CreateResourceResponse>`
Creates a new resource.

**Parameters:**
- `name` (string, required) - Resource name
- `description` (string, required) - Resource description
- `metadata` (object, optional) - Additional metadata

**Returns:** Created resource with ID and timestamp

---

#### `readResource(id: string): Promise<ReadResourceResponse>`
Retrieves a resource by ID.

**Parameters:**
- `id` (string, required) - Resource ID

**Returns:** Resource details or error

---

#### `updateResource(id: string, updates: Partial<UpdateResourceInput>): Promise<UpdateResourceResponse>`
Updates an existing resource.

**Parameters:**
- `id` (string, required) - Resource ID
- `updates` (object, required) - Fields to update

**Returns:** Updated resource with new timestamp

---

#### `deleteResource(id: string): Promise<DeleteResourceResponse>`
Deletes a resource.

**Parameters:**
- `id` (string, required) - Resource ID

**Returns:** Deletion confirmation

---

#### `listResources(page?: number, pageSize?: number): Promise<ListResourcesResponse>`
Lists all resources with pagination.

**Parameters:**
- `page` (number, optional) - Page number (default: 1)
- `pageSize` (number, optional) - Items per page (default: 10)

**Returns:** Array of resources with pagination metadata

---

### Utility Functions

#### `resourceExists(id: string): Promise<boolean>`
Checks if a resource exists.

#### `countResources(): Promise<number>`
Returns total number of resources.

#### `testGrpcConnection(): Promise<boolean>`
Tests gRPC connection status.

#### `closeGrpcClient(): void`
Closes gRPC client connection.

---

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution |
|-------|----------|
| `Cannot find module '@grpc/grpc-js'` | Run `npm install @grpc/grpc-js @grpc/proto-loader` |
| `Connection refused` | Check if grpcb.in is accessible: `telnet grpcb.in 9000` |
| `Service unavailable` | Verify GRPC_HOST and GRPC_PORT in .env |
| `Proto file not found` | Check PROTO_PATH in grpc.config.ts |
| `Method not found` | Ensure proto file matches service definition |
| `Timeout error` | Increase GRPC_TIMEOUT in .env |

### Debug Connection

```typescript
import { testGrpcConnection } from './grpc/utils/grpc-helper';

const isConnected = await testGrpcConnection();
console.log('Connection status:', isConnected);
```

### Check gRPC Server

```bash
# Test connectivity
telnet grpcb.in 9000

# Or using nc
nc -zv grpcb.in 9000
```

### Enable Debug Logging

Set environment variable:
```bash
export GRPC_VERBOSITY=DEBUG
export GRPC_TRACE=all
```

---

## 🎓 Best Practices

✅ **Always close connections** - Use `afterAll` hook to close gRPC client  
✅ **Handle errors gracefully** - Wrap operations in try-catch blocks  
✅ **Use unique test data** - Include timestamps in resource names  
✅ **Clean up after tests** - Delete created resources in afterEach/afterAll  
✅ **Log operations** - Use console.log for debugging  
✅ **Type safety** - Leverage TypeScript interfaces  
✅ **Reusable functions** - Keep operations in separate files  

---

## 📊 Test Coverage

The test suite includes **30+ comprehensive tests**:

- ✅ CREATE: Basic, minimal, with metadata (3 tests)
- ✅ READ: Existing, non-existent, exists check (3 tests)
- ✅ UPDATE: Name, description, multiple fields, metadata (4 tests)
- ✅ DELETE: Success, non-existent (2 tests)
- ✅ LIST: Default, custom page size, specific page, count (4 tests)
- ✅ COMPLEX: Full lifecycle, batch operations, concurrent (3 tests)

---

## 🔐 Security Notes

⚠️ **Production Considerations:**

- Use SSL/TLS for production (`GRPC_USE_SSL=true`)
- Implement authentication/authorization
- Validate input data
- Use environment variables for sensitive data
- Never commit `.env` to version control

---

## 📖 Additional Resources

- **gRPC Official Docs**: [https://grpc.io/docs/](https://grpc.io/docs/)
- **grpcb.in**: [https://grpcb.in/](https://grpcb.in/)
- **Protocol Buffers**: [https://protobuf.dev/](https://protobuf.dev/)
- **node-grpc**: [https://github.com/grpc/grpc-node](https://github.com/grpc/grpc-node)

---

## 🚀 Example Usage

### Complete Workflow

```typescript
import {
  createResource,
  readResource,
  updateResource,
  deleteResource,
  listResources
} from './grpc/operations/resource.operations';

async function exampleWorkflow() {
  // 1. Create
  const created = await createResource({
    name: 'Example Resource',
    description: 'This is an example',
    metadata: { type: 'demo' }
  });
  console.log('Created ID:', created.id);

  // 2. Read
  const resource = await readResource(created.id);
  console.log('Resource:', resource);

  // 3. Update
  const updated = await updateResource(created.id, {
    name: 'Updated Example'
  });
  console.log('Updated:', updated.name);

  // 4. List
  const list = await listResources();
  console.log('Total:', list.total);

  // 5. Delete
  await deleteResource(created.id);
  console.log('Deleted successfully');
}

exampleWorkflow();
```

---