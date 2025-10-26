/**
 * gRPC Connection Diagnostic Script
 * Run this to check your gRPC setup
 * 
 * Usage: node diagnose-grpc.js
 */

const grpc = require('@grpc/grpc-js');
const protoLoader = require('@grpc/proto-loader');
const path = require('path');
const fs = require('fs');

console.log('╔════════════════════════════════════════════╗');
console.log('║   gRPC Connection Diagnostic Tool         ║');
console.log('╚════════════════════════════════════════════╝\n');

// Check 1: Environment variables
console.log('1️⃣  Checking Environment Variables...');
console.log('   GRPC_HOST:', process.env.GRPC_HOST || 'not set (will use default)');
console.log('   GRPC_PORT:', process.env.GRPC_PORT || 'not set (will use 9000)');
console.log('   GRPC_USE_SSL:', process.env.GRPC_USE_SSL || 'not set (will use false)');

const host = process.env.GRPC_HOST || 'localhost';
const port = process.env.GRPC_PORT || '9000';
const serverAddress = `${host}:${port}`;
console.log('   → Will connect to:', serverAddress);
console.log('');

// Check 2: Proto file
console.log('2️⃣  Checking Proto File...');
const possibleProtoPaths = [
  path.join(__dirname, 'grpc', 'proto', 'crud.proto'),
  path.join(__dirname, 'grpc', 'protos', 'crud.proto'),
  path.join(__dirname, 'proto', 'crud.proto'),
  path.join(__dirname, 'protos', 'crud.proto'),
];

let protoPath = null;
for (const p of possibleProtoPaths) {
  if (fs.existsSync(p)) {
    protoPath = p;
    console.log('   ✓ Found proto file at:', p);
    break;
  }
}

if (!protoPath) {
  console.log('   ✗ Proto file not found!');
  console.log('   Searched in:');
  possibleProtoPaths.forEach(p => console.log('     -', p));
  console.log('\n❌ Cannot continue without proto file.');
  console.log('   Please create crud.proto in one of the above locations.\n');
  process.exit(1);
}
console.log('');

// Check 3: Load proto file
console.log('3️⃣  Loading Proto File...');
try {
  const packageDefinition = protoLoader.loadSync(protoPath, {
    keepCase: true,
    longs: String,
    enums: String,
    defaults: true,
    oneofs: true,
  });
  
  const protoDescriptor = grpc.loadPackageDefinition(packageDefinition);
  console.log('   ✓ Proto file loaded successfully');
  
  // Check for grpcbin package
  if (protoDescriptor.grpcbin) {
    console.log('   ✓ Found package: grpcbin');
    
    // Check for CRUDService
    if (protoDescriptor.grpcbin.CRUDService) {
      console.log('   ✓ Found service: CRUDService');
      
      // List methods
      const service = protoDescriptor.grpcbin.CRUDService.service;
      console.log('   Methods available:');
      Object.keys(service).forEach(method => {
        console.log('     -', method);
      });
    } else {
      console.log('   ✗ CRUDService not found in grpcbin package!');
      console.log('   Available services:', Object.keys(protoDescriptor.grpcbin));
    }
  } else {
    console.log('   ✗ Package "grpcbin" not found!');
    console.log('   Available packages:', Object.keys(protoDescriptor));
  }
} catch (error) {
  console.log('   ✗ Error loading proto file:', error.message);
  process.exit(1);
}
console.log('');

// Check 4: Test server connection
console.log('4️⃣  Testing Server Connection...');
console.log('   Attempting to connect to:', serverAddress);

const packageDefinition = protoLoader.loadSync(protoPath, {
  keepCase: true,
  longs: String,
  enums: String,
  defaults: true,
  oneofs: true,
});

const protoDescriptor = grpc.loadPackageDefinition(packageDefinition);
const CRUDService = protoDescriptor.grpcbin.CRUDService;

const client = new CRUDService(
  serverAddress,
  grpc.credentials.createInsecure()
);

// Test with a simple call
client.list({ page: 1, page_size: 1 }, (error, response) => {
  if (error) {
    console.log('   ✗ Connection failed!');
    console.log('   Error code:', error.code);
    console.log('   Error message:', error.message);
    console.log('   Error details:', error.details);
    console.log('');
    
    if (error.code === 14) {
      console.log('❌ Server is not running or not reachable!');
      console.log('');
      console.log('   Solutions:');
      console.log('   1. Start the mock server: node mock-grpc-server.js');
      console.log('   2. Check if server is running on correct port');
      console.log('   3. Check firewall settings');
    } else if (error.code === 12) {
      console.log('❌ Service not implemented on server!');
      console.log('');
      console.log('   Solutions:');
      console.log('   1. Make sure server implements grpcbin.CRUDService');
      console.log('   2. Check proto file matches server implementation');
      console.log('   3. Restart the server after proto changes');
    }
  } else {
    console.log('   ✓ Connection successful!');
    console.log('   Response:', JSON.stringify(response, null, 2));
    console.log('');
    console.log('✅ All checks passed! Your setup is working correctly.');
  }
  
  client.close();
  console.log('');
});