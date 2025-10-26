import { executeQuery } from '../../utils/db-helper';
import { 
  Facility, 
  CreateFacilityInput, 
  UpdateFacilityInput
} from '../types';

/**
 * CREATE - Insert a new facility
 * @param facilityData - Facility information
 * @returns Created facility record
 */
export async function createFacility(facilityData: CreateFacilityInput): Promise<Facility> {
  const { name, membercost, guestcost, initialoutlay, monthlymaintenance } = facilityData;
  
  const query = `
    INSERT INTO cd.facilities (name, membercost, guestcost, initialoutlay, monthlymaintenance)
    VALUES ($1, $2, $3, $4, $5)
    RETURNING *
  `;
  
  const values = [name, membercost, guestcost, initialoutlay, monthlymaintenance];
  
  try {
    const result = await executeQuery<Facility>(query, values);
    console.log(`✓ Facility created: ${name} (ID: ${result.rows[0].facid})`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error creating facility:', err.message);
    throw error;
  }
}

/**
 * READ - Get all facilities
 * @returns All facilities
 */
export async function getAllFacilities(): Promise<Facility[]> {
  const query = 'SELECT * FROM cd.facilities ORDER BY facid';
  
  try {
    const result = await executeQuery<Facility>(query);
    console.log(`✓ Retrieved ${result.rows.length} facilities`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting facilities:', err.message);
    throw error;
  }
}

/**
 * READ - Get facility by ID
 * @param facid - Facility ID
 * @returns Facility or null if not found
 */
export async function getFacilityById(facid: number): Promise<Facility | null> {
  const query = 'SELECT * FROM cd.facilities WHERE facid = $1';
  
  try {
    const result = await executeQuery<Facility>(query, [facid]);
    
    if (result.rows.length === 0) {
      console.log(`✗ Facility not found: ${facid}`);
      return null;
    }
    
    console.log(`✓ Retrieved facility: ${result.rows[0].name}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error getting facility by ID:', err.message);
    throw error;
  }
}

/**
 * READ - Get facility by name
 * @param name - Facility name
 * @returns Facility or null if not found
 */
export async function getFacilityByName(name: string): Promise<Facility | null> {
  const query = 'SELECT * FROM cd.facilities WHERE name = $1';
  
  try {
    const result = await executeQuery<Facility>(query, [name]);
    
    if (result.rows.length === 0) {
      console.log(`✗ Facility not found: ${name}`);
      return null;
    }
    
    console.log(`✓ Retrieved facility: ${result.rows[0].name}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error getting facility by name:', err.message);
    throw error;
  }
}

/**
 * READ - Get facilities with member cost below a certain amount
 * @param maxCost - Maximum member cost
 * @returns Facilities within the cost range
 */
export async function getFacilitiesByMemberCost(maxCost: number): Promise<Facility[]> {
  const query = 'SELECT * FROM cd.facilities WHERE membercost <= $1 ORDER BY membercost';
  
  try {
    const result = await executeQuery<Facility>(query, [maxCost]);
    console.log(`✓ Found ${result.rows.length} facilities with member cost <= ${maxCost}`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting facilities by member cost:', err.message);
    throw error;
  }
}

/**
 * UPDATE - Update facility information
 * @param facid - Facility ID
 * @param updates - Fields to update
 * @returns Updated facility record
 */
export async function updateFacility(facid: number, updates: UpdateFacilityInput): Promise<Facility> {
  const fields: string[] = [];
  const values: any[] = [];
  let paramCount = 1;

  if (updates.name !== undefined) {
    fields.push(`name = $${paramCount++}`);
    values.push(updates.name);
  }
  if (updates.membercost !== undefined) {
    fields.push(`membercost = $${paramCount++}`);
    values.push(updates.membercost);
  }
  if (updates.guestcost !== undefined) {
    fields.push(`guestcost = $${paramCount++}`);
    values.push(updates.guestcost);
  }
  if (updates.initialoutlay !== undefined) {
    fields.push(`initialoutlay = $${paramCount++}`);
    values.push(updates.initialoutlay);
  }
  if (updates.monthlymaintenance !== undefined) {
    fields.push(`monthlymaintenance = $${paramCount++}`);
    values.push(updates.monthlymaintenance);
  }

  if (fields.length === 0) {
    throw new Error('No fields to update');
  }

  values.push(facid);
  const query = `
    UPDATE cd.facilities 
    SET ${fields.join(', ')}
    WHERE facid = $${paramCount}
    RETURNING *
  `;

  try {
    const result = await executeQuery<Facility>(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Facility not found: ${facid}`);
    }
    
    console.log(`✓ Facility updated: ${result.rows[0].name} (ID: ${facid})`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error updating facility:', err.message);
    throw error;
  }
}

/**
 * DELETE - Delete a facility by ID
 * @param facid - Facility ID
 * @returns Deleted facility record
 */
export async function deleteFacility(facid: number): Promise<Facility> {
  const query = 'DELETE FROM cd.facilities WHERE facid = $1 RETURNING *';
  
  try {
    const result = await executeQuery<Facility>(query, [facid]);
    
    if (result.rows.length === 0) {
      throw new Error(`Facility not found: ${facid}`);
    }
    
    console.log(`✓ Facility deleted: ${result.rows[0].name} (ID: ${facid})`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error deleting facility:', err.message);
    throw error;
  }
}

/**
 * UTILITY - Count total facilities
 * @returns Total number of facilities
 */
export async function countFacilities(): Promise<number> {
  const query = 'SELECT COUNT(*) as count FROM cd.facilities';
  
  try {
    const result = await executeQuery<{ count: string }>(query);
    const count = parseInt(result.rows[0].count);
    console.log(`✓ Total facilities: ${count}`);
    return count;
  } catch (error) {
    const err = error as Error;
    console.error('Error counting facilities:', err.message);
    throw error;
  }
}

/**
 * UTILITY - Check if facility exists
 * @param facid - Facility ID
 * @returns True if facility exists, false otherwise
 */
export async function facilityExists(facid: number): Promise<boolean> {
  const query = 'SELECT EXISTS(SELECT 1 FROM cd.facilities WHERE facid = $1) as exists';
  
  try {
    const result = await executeQuery<{ exists: boolean }>(query, [facid]);
    return result.rows[0].exists;
  } catch (error) {
    const err = error as Error;
    console.error('Error checking facility existence:', err.message);
    throw error;
  }
}