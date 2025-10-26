import { executeQuery } from '../../utils/db-helper';
import { 
  Member, 
  CreateMemberInput, 
  UpdateMemberInput, 
  MemberWithRecommendations 
} from '../types';

/**
 * CREATE - Insert a new member
 * @param memberData - Member information
 * @returns Created member record
 */
export async function createMember(memberData: CreateMemberInput): Promise<Member> {
  const { surname, firstname, address, zipcode, telephone, recommendedby, joindate } = memberData;
  
  const query = `
    INSERT INTO cd.members (surname, firstname, address, zipcode, telephone, recommendedby, joindate)
    VALUES ($1, $2, $3, $4, $5, $6, $7)
    RETURNING *
  `;
  
  const values = [
    surname,
    firstname,
    address,
    zipcode,
    telephone,
    recommendedby ?? null,
    joindate ?? new Date()
  ];
  
  try {
    const result = await executeQuery<Member>(query, values);
    console.log(`✓ Member created: ${firstname} ${surname} (ID: ${result.rows[0].memid})`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error creating member:', err.message);
    throw error;
  }
}

/**
 * READ - Get all members or a specific member by ID
 * @param memid - Optional member ID
 * @returns Member(s)
 */
export async function getMembers(memid?: number): Promise<Member | Member[]> {
  try {
    if (memid !== undefined) {
      const query = 'SELECT * FROM cd.members WHERE memid = $1';
      const result = await executeQuery<Member>(query, [memid]);
      
      if (result.rows.length === 0) {
        throw new Error(`Member with ID ${memid} not found`);
      }
      
      console.log(`✓ Retrieved member: ${result.rows[0].firstname} ${result.rows[0].surname}`);
      return result.rows[0];
    } else {
      const query = 'SELECT * FROM cd.members ORDER BY memid';
      const result = await executeQuery<Member>(query);
      console.log(`✓ Retrieved ${result.rows.length} members`);
      return result.rows;
    }
  } catch (error) {
    const err = error as Error;
    console.error('Error getting members:', err.message);
    throw error;
  }
}

/**
 * READ - Search members by name
 * @param searchTerm - Search term for firstname or surname
 * @returns Matching members
 */
export async function searchMembersByName(searchTerm: string): Promise<Member[]> {
  const query = `
    SELECT * FROM cd.members 
    WHERE firstname ILIKE $1 OR surname ILIKE $1
    ORDER BY surname, firstname
  `;
  
  try {
    const result = await executeQuery<Member>(query, [`%${searchTerm}%`]);
    console.log(`✓ Found ${result.rows.length} members matching "${searchTerm}"`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error searching members:', err.message);
    throw error;
  }
}

/**
 * UPDATE - Update member information
 * @param memid - Member ID to update
 * @param updates - Fields to update
 * @returns Updated member record
 */
export async function updateMember(memid: number, updates: UpdateMemberInput): Promise<Member> {
  const allowedFields: (keyof UpdateMemberInput)[] = [
    'surname', 'firstname', 'address', 'zipcode', 'telephone', 'recommendedby'
  ];
  
  const setFields: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;
  
  // Build dynamic SET clause
  for (const [key, value] of Object.entries(updates)) {
    if (allowedFields.includes(key as keyof UpdateMemberInput)) {
      setFields.push(`${key} = $${paramIndex}`);
      values.push(value);
      paramIndex++;
    }
  }
  
  if (setFields.length === 0) {
    throw new Error('No valid fields to update');
  }
  
  values.push(memid);
  
  const query = `
    UPDATE cd.members 
    SET ${setFields.join(', ')}
    WHERE memid = $${paramIndex}
    RETURNING *
  `;
  
  try {
    const result = await executeQuery<Member>(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Member with ID ${memid} not found`);
    }
    
    console.log(`✓ Member updated: ${result.rows[0].firstname} ${result.rows[0].surname}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error updating member:', err.message);
    throw error;
  }
}

/**
 * DELETE - Delete a member
 * @param memid - Member ID to delete
 * @returns Deleted member record
 */
export async function deleteMember(memid: number): Promise<Member> {
  const query = 'DELETE FROM cd.members WHERE memid = $1 RETURNING *';
  
  try {
    const result = await executeQuery<Member>(query, [memid]);
    
    if (result.rows.length === 0) {
      throw new Error(`Member with ID ${memid} not found`);
    }
    
    console.log(`✓ Member deleted: ${result.rows[0].firstname} ${result.rows[0].surname}`);
    return result.rows[0];
  } catch (error) {
    const err = error as Error;
    console.error('Error deleting member:', err.message);
    throw error;
  }
}

/**
 * Get members who recommended others
 * @returns Members with recommendation count
 */
export async function getMembersWithRecommendations(): Promise<MemberWithRecommendations[]> {
  const query = `
    SELECT m.memid, m.firstname, m.surname, COUNT(r.memid) as recommendation_count
    FROM cd.members m
    LEFT JOIN cd.members r ON m.memid = r.recommendedby
    GROUP BY m.memid, m.firstname, m.surname
    HAVING COUNT(r.memid) > 0
    ORDER BY recommendation_count DESC
  `;
  
  try {
    const result = await executeQuery<MemberWithRecommendations>(query);
    console.log(`✓ Found ${result.rows.length} members with recommendations`);
    return result.rows;
  } catch (error) {
    const err = error as Error;
    console.error('Error getting members with recommendations:', err.message);
    throw error;
  }
}