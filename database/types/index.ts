export interface Member {
  memid: number;
  surname: string;
  firstname: string;
  address: string;
  zipcode: number;
  telephone: string;
  recommendedby: number | null;
  joindate: Date;
}

export interface CreateMemberInput {
  surname: string;
  firstname: string;
  address: string;
  zipcode: number;
  telephone: string;
  recommendedby?: number | null;
  joindate?: Date;
}

export interface UpdateMemberInput {
  surname?: string;
  firstname?: string;
  address?: string;
  zipcode?: number;
  telephone?: string;
  recommendedby?: number | null;
}

export interface Facility {
  facid: number;
  name: string;
  membercost: number | string;
  guestcost: number | string;
  initialoutlay: number | string;
  monthlymaintenance: number | string;
}

export interface CreateFacilityInput {
  name: string;
  membercost: number;
  guestcost: number;
  initialoutlay: number;
  monthlymaintenance: number;
}

export interface UpdateFacilityInput {
  name?: string;
  membercost?: number;
  guestcost?: number;
  initialoutlay?: number;
  monthlymaintenance?: number;
}

export interface FacilityWithBookingCount extends Facility {
  booking_count: string;
}

export interface Booking {
  facid: number;
  memid: number;
  starttime: Date;
  slots: number;
}

export interface CreateBookingInput {
  facid: number;
  memid: number;
  starttime: Date | string;
  slots: number;
}

export interface BookingKey {
  facid: number;
  memid: number;
  starttime: Date | string;
}

export interface UpdateBookingInput {
  slots: number;
}

export interface BookingFilters {
  facid?: number;
  memid?: number;
  starttime?: Date | string;
}

export interface BookingWithDetails extends Booking {
  facility_name: string;
  firstname: string;
  surname: string;
}

export interface MemberWithRecommendations {
  memid: number;
  firstname: string;
  surname: string;
  recommendation_count: string;
}

export interface BookingStats {
  facid: number;
  name: string;
  total_bookings: string;
  total_slots: string;
}

export interface DatabaseConfig {
  user: string;
  host: string;
  database: string;
  password: string;
  port: number;
  max?: number;
  idleTimeoutMillis?: number;
  connectionTimeoutMillis?: number;
}

/**
 * TypeScript interfaces for gRPC CRUD operations
 */

// Resource metadata type
export type Metadata = Record<string, string>;

// Base Resource interface
export interface Resource {
  id: string;
  name: string;
  description: string;
  metadata?: Metadata;
  created_at?: string;
  updated_at?: string;
}

// Create operation types
export interface CreateResourceInput {
  name: string;
  description: string;
  metadata?: Metadata;
}

export interface CreateResourceResponse {
  id: string;
  name: string;
  description: string;
  metadata?: Metadata;
  created_at: string;
  success: boolean;
  message: string;
}

// Read operation types
export interface ReadResourceInput {
  id: string;
}

export interface ReadResourceResponse extends Resource {
  success: boolean;
  message: string;
}

// Update operation types
export interface UpdateResourceInput {
  id: string;
  name?: string;
  description?: string;
  metadata?: Metadata;
}

export interface UpdateResourceResponse extends Resource {
  success: boolean;
  message: string;
}

// Delete operation types
export interface DeleteResourceInput {
  id: string;
}

export interface DeleteResourceResponse {
  id: string;
  success: boolean;
  message: string;
}

// List operation types
export interface ListResourcesInput {
  page?: number;
  page_size?: number;
}

export interface ListResourcesResponse {
  resources: Resource[];
  total: number;
  page: number;
  page_size: number;
  success: boolean;
  message: string;
}

// gRPC Client configuration
export interface GrpcClientConfig {
  host: string;
  port: number;
  useSsl?: boolean;
  timeout?: number;
}

// Error response type
export interface GrpcError {
  code: number;
  message: string;
  details?: string;
}