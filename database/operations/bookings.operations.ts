import { executeQuery } from '../../utils/db-helper';
import { 
  Booking, 
  CreateBookingInput, 
  BookingKey, 
  UpdateBookingInput, 
  BookingFilters, 
  BookingWithDetails,
  BookingStats 
} from '../types';

/**
 * CREATE - Insert a new booking
 * @param bookingData - Booking information
 * @returns Created booking record
 */
export async function createBooking(bookingData: CreateBookingInput): Promise<Booking> {
  const { facid, memid, starttime, slots } = bookingData;
  
  const query = `
    INSERT INTO cd.bookings (facid, memid, starttime, slots)
    VALUES ($1, $2, $3, $4)
    RETURNING *
  `;
  
  const values = [facid, memid, starttime, slots];
  
  try {
    const result = await executeQuery<Booking>(query, values);
    console.log(`✓ Booking created: Facility ${facid}, Member ${memid} at ${starttime}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error creating booking:', err.message);
    throw error;
  }
}

/**
 * READ - Get all bookings or filter by parameters
 * @param filters - Optional filters (facid, memid, starttime)
 * @returns Bookings
 */
export async function getBookings(filters: BookingFilters = {}): Promise<Booking[]> {
  let query = 'SELECT * FROM cd.bookings';
  const conditions: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  // Build WHERE clause dynamically
  if (filters.facid !== undefined) {
    conditions.push(`facid = $${paramIndex}`);
    values.push(filters.facid);
    paramIndex++;
  }
  
  if (filters.memid !== undefined) {
    conditions.push(`memid = $${paramIndex}`);
    values.push(filters.memid);
    paramIndex++;
  }
  
  if (filters.starttime !== undefined) {
    conditions.push(`starttime = $${paramIndex}`);
    values.push(filters.starttime);
    paramIndex++;
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' ORDER BY starttime';
  
  try {
    const result = await executeQuery<Booking>(query, values);
    console.log(`✓ Retrieved ${result.rows.length} bookings`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting bookings:', err.message);
    throw error;
  }
}

/**
 * READ - Get bookings with facility and member details
 * @param filters - Optional filters
 * @returns Detailed bookings
 */
export async function getBookingsWithDetails(filters: BookingFilters = {}): Promise<BookingWithDetails[]> {
  let query = `
    SELECT 
      b.facid,
      f.name as facility_name,
      b.memid,
      m.firstname,
      m.surname,
      b.starttime,
      b.slots
    FROM cd.bookings b
    JOIN cd.facilities f ON b.facid = f.facid
    JOIN cd.members m ON b.memid = m.memid
  `;
  
  const conditions: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  if (filters.facid !== undefined) {
    conditions.push(`b.facid = $${paramIndex}`);
    values.push(filters.facid);
    paramIndex++;
  }
  
  if (filters.memid !== undefined) {
    conditions.push(`b.memid = $${paramIndex}`);
    values.push(filters.memid);
    paramIndex++;
  }
  
  if (conditions.length > 0) {
    query += ' WHERE ' + conditions.join(' AND ');
  }
  
  query += ' ORDER BY b.starttime';
  
  try {
    const result = await executeQuery<BookingWithDetails>(query, values);
    console.log(`✓ Retrieved ${result.rows.length} detailed bookings`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting detailed bookings:', err.message);
    throw error;
  }
}

/**
 * UPDATE - Update a booking
 * @param bookingKey - Booking identifier (facid, memid, starttime)
 * @param updates - Fields to update (only slots can be updated)
 * @returns Updated booking record
 */
export async function updateBooking(bookingKey: BookingKey, updates: UpdateBookingInput): Promise<Booking> {
  const { facid, memid, starttime } = bookingKey;
  const { slots } = updates;
  
  const query = `
    UPDATE cd.bookings 
    SET slots = $1
    WHERE facid = $2 AND memid = $3 AND starttime = $4
    RETURNING *
  `;
  
  try {
    const result = await executeQuery<Booking>(query, [slots, facid, memid, starttime]);
    
    if (result.rows.length === 0) {
      throw new Error(`Booking not found`);
    }
    
    console.log(`✓ Booking updated: Facility ${facid}, Member ${memid}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error updating booking:', err.message);
    throw error;
  }
}

/**
 * DELETE - Delete a booking
 * @param bookingKey - Booking identifier (facid, memid, starttime)
 * @returns Deleted booking record
 */
export async function deleteBooking(bookingKey: BookingKey): Promise<Booking> {
  const { facid, memid, starttime } = bookingKey;
  
  const query = `
    DELETE FROM cd.bookings 
    WHERE facid = $1 AND memid = $2 AND starttime = $3
    RETURNING *
  `;
  
  try {
    const result = await executeQuery<Booking>(query, [facid, memid, starttime]);
    
    if (result.rows.length === 0) {
      throw new Error(`Booking not found`);
    }
    
    console.log(`✓ Booking deleted: Facility ${facid}, Member ${memid} at ${starttime}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error deleting booking:', err.message);
    throw error;
  }
}

/**
 * Get booking statistics by facility
 * @returns Booking counts per facility
 */
export async function getBookingStatsByFacility(): Promise<BookingStats[]> {
  const query = `
    SELECT 
      f.facid,
      f.name,
      COUNT(b.facid) as total_bookings,
      SUM(b.slots) as total_slots
    FROM cd.facilities f
    LEFT JOIN cd.bookings b ON f.facid = b.facid
    GROUP BY f.facid, f.name
    ORDER BY total_bookings DESC
  `;
  
  try {
    const result = await executeQuery<BookingStats>(query);
    console.log(`✓ Retrieved booking statistics for ${result.rows.length} facilities`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting booking stats:', err.message);
    throw error;
  }
}

/**
 * Get bookings for a specific date
 * @param date - Date in YYYY-MM-DD format
 * @returns Bookings for that date
 */
export async function getBookingsByDate(date: string): Promise<BookingWithDetails[]> {
  const query = `
    SELECT 
      b.*,
      f.name as facility_name,
      m.firstname,
      m.surname
    FROM cd.bookings b
    JOIN cd.facilities f ON b.facid = f.facid
    JOIN cd.members m ON b.memid = m.memid
    WHERE DATE(b.starttime) = $1
    ORDER BY b.starttime, f.name
  `;
  
  try {
    const result = await executeQuery<BookingWithDetails>(query, [date]);
    console.log(`✓ Found ${result.rows.length} bookings for ${date}`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting bookings by date:', err.message);
    throw error;
  }
}