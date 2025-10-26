import { test, expect } from '@playwright/test';
import { 
  createMember, 
  getMembers, 
  searchMembersByName,
  updateMember, 
  deleteMember,
  getMembersWithRecommendations
} from '../../database/operations/members.operations';
import { CreateMemberInput, Member, UpdateMemberInput } from '../../database/types';

test.describe('Members CRUD Operations', () => {
  
  test.describe('CREATE Operations', () => {
    test('should create a new member successfully', async () => {
      const newMember: CreateMemberInput = {
        surname: `TestUser_${Date.now()}`,
        firstname: 'John',
        address: '123 Test Street',
        zipcode: 12345,
        telephone: '555-0100',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      expect(createdMember).toBeDefined();
      expect(createdMember.memid).toBeGreaterThan(0);
      expect(createdMember.surname).toBe(newMember.surname);
      expect(createdMember.firstname).toBe('John');
      expect(createdMember.address).toBe('123 Test Street');
      expect(createdMember.zipcode).toBe(12345);
      expect(createdMember.telephone).toBe('555-0100');

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should create member with recommender', async () => {
      // Create recommender first
      const recommender: CreateMemberInput = {
        surname: `Recommender_${Date.now()}`,
        firstname: 'Jane',
        address: '456 Recommender St',
        zipcode: 54321,
        telephone: '555-0200',
        recommendedby: null,
        joindate: new Date()
      };

      const recommenderMember = await createMember(recommender);

      // Create recommended member
      const recommended: CreateMemberInput = {
        surname: `Recommended_${Date.now()}`,
        firstname: 'Bob',
        address: '789 Recommended Ave',
        zipcode: 98765,
        telephone: '555-0300',
        recommendedby: recommenderMember.memid,
        joindate: new Date()
      };

      const recommendedMember = await createMember(recommended);

      expect(recommendedMember.recommendedby).toBe(recommenderMember.memid);

      // Cleanup
      await deleteMember(recommendedMember.memid);
      await deleteMember(recommenderMember.memid);
    });

    test('should create member with default joindate if not provided', async () => {
      const newMember: CreateMemberInput = {
        surname: `DefaultDate_${Date.now()}`,
        firstname: 'Test',
        address: '111 Default St',
        zipcode: 11111,
        telephone: '555-0400',
        recommendedby: null
        // joindate not provided
      };

      const createdMember = await createMember(newMember);

      expect(createdMember.joindate).toBeDefined();
      expect(createdMember.joindate).toBeInstanceOf(Date);

      // Cleanup
      await deleteMember(createdMember.memid);
    });
  });

  test.describe('READ Operations', () => {
    test('should get all members', async () => {
      const result = await getMembers();

      expect(Array.isArray(result)).toBe(true);
      
      const members = result as Member[];
      expect(members.length).toBeGreaterThan(0);
      
      if (members.length > 0) {
        expect(members[0]).toHaveProperty('memid');
        expect(members[0]).toHaveProperty('surname');
        expect(members[0]).toHaveProperty('firstname');
      }
    });

    test('should get member by ID', async () => {
      // Create a test member
      const newMember: CreateMemberInput = {
        surname: `FindMe_${Date.now()}`,
        firstname: 'Test',
        address: '222 Find Street',
        zipcode: 22222,
        telephone: '555-0500',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      const result = await getMembers(createdMember.memid);

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(false);
      
      const foundMember = result as Member;
      expect(foundMember.memid).toBe(createdMember.memid);
      expect(foundMember.surname).toBe(newMember.surname);
      expect(foundMember.firstname).toBe('Test');

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should throw error for non-existent member ID', async () => {
      const nonExistentId = 999999;

      await expect(getMembers(nonExistentId)).rejects.toThrow();
    });

    test('should search members by firstname', async () => {
      const uniqueFirstname = `SearchFirst_${Date.now()}`;
      const newMember: CreateMemberInput = {
        surname: 'TestSurname',
        firstname: uniqueFirstname,
        address: '333 Search Street',
        zipcode: 33333,
        telephone: '555-0600',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      const foundMembers = await searchMembersByName(uniqueFirstname);

      expect(foundMembers.length).toBeGreaterThan(0);
      expect(foundMembers[0].firstname).toBe(uniqueFirstname);

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should search members by surname', async () => {
      const uniqueSurname = `SearchSur_${Date.now()}`;
      const newMember: CreateMemberInput = {
        surname: uniqueSurname,
        firstname: 'TestFirst',
        address: '444 Search Ave',
        zipcode: 44444,
        telephone: '555-0700',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      const foundMembers = await searchMembersByName(uniqueSurname);

      expect(foundMembers.length).toBeGreaterThan(0);
      expect(foundMembers[0].surname).toBe(uniqueSurname);

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should search members case-insensitively', async () => {
      const uniqueName = `CaseTest_${Date.now()}`;
      const newMember: CreateMemberInput = {
        surname: uniqueName,
        firstname: 'TestCase',
        address: '555 Case St',
        zipcode: 55555,
        telephone: '555-0800',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      
      // Search with lowercase
      const foundMembers = await searchMembersByName(uniqueName.toLowerCase());

      expect(foundMembers.length).toBeGreaterThan(0);

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should search with partial name match', async () => {
      const uniqueName = `PartialMatch_${Date.now()}`;
      const newMember: CreateMemberInput = {
        surname: uniqueName,
        firstname: 'TestPartial',
        address: '666 Partial Rd',
        zipcode: 66666,
        telephone: '555-0900',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      
      // Search with partial string
      const foundMembers = await searchMembersByName('Partial');

      expect(foundMembers.length).toBeGreaterThan(0);

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should return empty array for non-matching search', async () => {
      const foundMembers = await searchMembersByName('NonExistentNameXYZ123456');

      expect(Array.isArray(foundMembers)).toBe(true);
      expect(foundMembers.length).toBe(0);
    });

    test('should get members with recommendations', async () => {
      // Create recommender
      const recommender: CreateMemberInput = {
        surname: `WithRecs_${Date.now()}`,
        firstname: 'Recommender',
        address: '777 Recommender Way',
        zipcode: 77777,
        telephone: '555-1000',
        recommendedby: null,
        joindate: new Date()
      };

      const recommenderMember = await createMember(recommender);

      // Create recommended members
      const recommended1: CreateMemberInput = {
        surname: `RecMember1_${Date.now()}`,
        firstname: 'First',
        address: '888 First Ave',
        zipcode: 88888,
        telephone: '555-1100',
        recommendedby: recommenderMember.memid,
        joindate: new Date()
      };

      const recommended2: CreateMemberInput = {
        surname: `RecMember2_${Date.now()}`,
        firstname: 'Second',
        address: '999 Second Ave',
        zipcode: 99999,
        telephone: '555-1200',
        recommendedby: recommenderMember.memid,
        joindate: new Date()
      };

      const recMember1 = await createMember(recommended1);
      const recMember2 = await createMember(recommended2);

      // Get members with recommendations
      const membersWithRecs = await getMembersWithRecommendations();

      expect(Array.isArray(membersWithRecs)).toBe(true);
      expect(membersWithRecs.length).toBeGreaterThan(0);

      // Find our recommender
      const ourRecommender = membersWithRecs.find(m => m.memid === recommenderMember.memid);
      expect(ourRecommender).toBeDefined();
      expect(parseInt(ourRecommender!.recommendation_count as any)).toBeGreaterThanOrEqual(2);

      // Cleanup
      await deleteMember(recMember1.memid);
      await deleteMember(recMember2.memid);
      await deleteMember(recommenderMember.memid);
    });
  });

  test.describe('UPDATE Operations', () => {
    test('should update member information', async () => {
      // Create a member to update
      const newMember: CreateMemberInput = {
        surname: `UpdateTest_${Date.now()}`,
        firstname: 'Original',
        address: '101 Old Street',
        zipcode: 10101,
        telephone: '555-1300',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      // Update the member
      const updates: UpdateMemberInput = {
        firstname: 'Updated',
        address: '202 New Street',
        telephone: '555-1400'
      };

      const updatedMember = await updateMember(createdMember.memid, updates);

      expect(updatedMember).toBeDefined();
      expect(updatedMember.firstname).toBe('Updated');
      expect(updatedMember.address).toBe('202 New Street');
      expect(updatedMember.telephone).toBe('555-1400');
      expect(updatedMember.surname).toBe(newMember.surname); // Should remain unchanged

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should handle partial updates', async () => {
      const newMember: CreateMemberInput = {
        surname: `PartialUpdate_${Date.now()}`,
        firstname: 'Test',
        address: '303 Partial Street',
        zipcode: 30303,
        telephone: '555-1500',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      // Update only telephone
      const updates: UpdateMemberInput = {
        telephone: '555-9999'
      };

      const updatedMember = await updateMember(createdMember.memid, updates);

      expect(updatedMember.telephone).toBe('555-9999');
      expect(updatedMember.firstname).toBe('Test'); // Should remain unchanged
      expect(updatedMember.address).toBe('303 Partial Street'); // Should remain unchanged

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should update surname', async () => {
      const newMember: CreateMemberInput = {
        surname: `OldSurname_${Date.now()}`,
        firstname: 'Test',
        address: '404 Surname St',
        zipcode: 40404,
        telephone: '555-1600',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      const updates: UpdateMemberInput = {
        surname: `NewSurname_${Date.now()}`
      };

      const updatedMember = await updateMember(createdMember.memid, updates);

      expect(updatedMember.surname).toBe(updates.surname);
      expect(updatedMember.firstname).toBe('Test'); // Should remain unchanged

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should update zipcode', async () => {
      const newMember: CreateMemberInput = {
        surname: `ZipUpdate_${Date.now()}`,
        firstname: 'Test',
        address: '505 Zip Ave',
        zipcode: 50505,
        telephone: '555-1700',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      const updates: UpdateMemberInput = {
        zipcode: 99999
      };

      const updatedMember = await updateMember(createdMember.memid, updates);

      expect(updatedMember.zipcode).toBe(99999);

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should update recommendedby', async () => {
      // Create recommender
      const recommender: CreateMemberInput = {
        surname: `NewRecommender_${Date.now()}`,
        firstname: 'Recommender',
        address: '606 Rec St',
        zipcode: 60606,
        telephone: '555-1800',
        recommendedby: null,
        joindate: new Date()
      };

      const recommenderMember = await createMember(recommender);

      // Create member without recommender
      const member: CreateMemberInput = {
        surname: `NoRec_${Date.now()}`,
        firstname: 'Test',
        address: '707 No Rec Ave',
        zipcode: 70707,
        telephone: '555-1900',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(member);

      // Update to add recommender
      const updates: UpdateMemberInput = {
        recommendedby: recommenderMember.memid
      };

      const updatedMember = await updateMember(createdMember.memid, updates);

      expect(updatedMember.recommendedby).toBe(recommenderMember.memid);

      // Cleanup
      await deleteMember(createdMember.memid);
      await deleteMember(recommenderMember.memid);
    });

    test('should update all allowed fields', async () => {
      const newMember: CreateMemberInput = {
        surname: `AllFields_${Date.now()}`,
        firstname: 'Original',
        address: '808 All Fields Rd',
        zipcode: 80808,
        telephone: '555-2000',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      const updates: UpdateMemberInput = {
        surname: `UpdatedAll_${Date.now()}`,
        firstname: 'UpdatedFirst',
        address: '909 Updated Blvd',
        zipcode: 90909,
        telephone: '555-2100'
      };

      const updatedMember = await updateMember(createdMember.memid, updates);

      expect(updatedMember.surname).toBe(updates.surname);
      expect(updatedMember.firstname).toBe('UpdatedFirst');
      expect(updatedMember.address).toBe('909 Updated Blvd');
      expect(updatedMember.zipcode).toBe(90909);
      expect(updatedMember.telephone).toBe('555-2100');

      // Cleanup
      await deleteMember(createdMember.memid);
    });

    test('should throw error when updating non-existent member', async () => {
      const nonExistentId = 999999;
      const updates: UpdateMemberInput = {
        firstname: 'ShouldFail'
      };

      await expect(updateMember(nonExistentId, updates)).rejects.toThrow();
    });

    test('should throw error when no valid fields to update', async () => {
      const newMember: CreateMemberInput = {
        surname: `NoUpdate_${Date.now()}`,
        firstname: 'Test',
        address: '1010 No Update St',
        zipcode: 10100,
        telephone: '555-2200',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);

      await expect(updateMember(createdMember.memid, {})).rejects.toThrow('No valid fields to update');

      // Cleanup
      await deleteMember(createdMember.memid);
    });
  });

  test.describe('DELETE Operations', () => {
    test('should delete a member', async () => {
      // Create a member to delete
      const newMember: CreateMemberInput = {
        surname: `DeleteTest_${Date.now()}`,
        firstname: 'ToDelete',
        address: '1111 Delete Street',
        zipcode: 11110,
        telephone: '555-2300',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      const memidToDelete = createdMember.memid;

      // Delete the member
      const deletedMember = await deleteMember(memidToDelete);
      
      expect(deletedMember).toBeDefined();
      expect(deletedMember.memid).toBe(memidToDelete);
      expect(deletedMember.firstname).toBe('ToDelete');

      // Verify member no longer exists
      await expect(getMembers(memidToDelete)).rejects.toThrow();
    });

    test('should throw error when deleting non-existent member', async () => {
      const nonExistentId = 999999;

      await expect(deleteMember(nonExistentId)).rejects.toThrow();
    });

    test('should return deleted member details', async () => {
      const newMember: CreateMemberInput = {
        surname: `DeleteDetails_${Date.now()}`,
        firstname: 'Details',
        address: '1212 Details Rd',
        zipcode: 12121,
        telephone: '555-2400',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      const deletedMember = await deleteMember(createdMember.memid);

      expect(deletedMember.surname).toBe(newMember.surname);
      expect(deletedMember.firstname).toBe('Details');
      expect(deletedMember.address).toBe('1212 Details Rd');
    });
  });

  test.describe('COMPLEX Scenarios', () => {
    test('should handle recommendation chain', async () => {
      // Create member A
      const memberA: CreateMemberInput = {
        surname: `ChainA_${Date.now()}`,
        firstname: 'A',
        address: '1313 Chain A St',
        zipcode: 13131,
        telephone: '555-2500',
        recommendedby: null,
        joindate: new Date()
      };

      const createdA = await createMember(memberA);

      // Create member B recommended by A
      const memberB: CreateMemberInput = {
        surname: `ChainB_${Date.now()}`,
        firstname: 'B',
        address: '1414 Chain B St',
        zipcode: 14141,
        telephone: '555-2600',
        recommendedby: createdA.memid,
        joindate: new Date()
      };

      const createdB = await createMember(memberB);

      // Create member C recommended by B
      const memberC: CreateMemberInput = {
        surname: `ChainC_${Date.now()}`,
        firstname: 'C',
        address: '1515 Chain C St',
        zipcode: 15151,
        telephone: '555-2700',
        recommendedby: createdB.memid,
        joindate: new Date()
      };

      const createdC = await createMember(memberC);

      // Verify the chain
      const memberBResult = await getMembers(createdB.memid);
      const memberBData = memberBResult as Member;
      expect(memberBData.recommendedby).toBe(createdA.memid);

      const memberCResult = await getMembers(createdC.memid);
      const memberCData = memberCResult as Member;
      expect(memberCData.recommendedby).toBe(createdB.memid);

      // Check recommendations
      const membersWithRecs = await getMembersWithRecommendations();
      const memberARecs = membersWithRecs.find(m => m.memid === createdA.memid);
      const memberBRecs = membersWithRecs.find(m => m.memid === createdB.memid);

      expect(memberARecs).toBeDefined();
      expect(memberBRecs).toBeDefined();

      // Cleanup (in reverse order to avoid foreign key issues)
      await deleteMember(createdC.memid);
      await deleteMember(createdB.memid);
      await deleteMember(createdA.memid);
    });

    test('should handle multiple members with same recommender', async () => {
      // Create recommender
      const recommender: CreateMemberInput = {
        surname: `MultiRec_${Date.now()}`,
        firstname: 'Recommender',
        address: '1616 Multi St',
        zipcode: 16161,
        telephone: '555-2800',
        recommendedby: null,
        joindate: new Date()
      };

      const recommenderMember = await createMember(recommender);

      // Create multiple recommended members
      const recommendedMembers = [];
      for (let i = 1; i <= 3; i++) {
        const member: CreateMemberInput = {
          surname: `Recommended${i}_${Date.now()}`,
          firstname: `Member${i}`,
          address: `${1700 + i} Member ${i} Ave`,
          zipcode: 17000 + i,
          telephone: `555-${2900 + i}`,
          recommendedby: recommenderMember.memid,
          joindate: new Date()
        };
        const created = await createMember(member);
        recommendedMembers.push(created);
      }

      // Verify recommender has recommendations
      const membersWithRecs = await getMembersWithRecommendations();
      const ourRecommender = membersWithRecs.find(m => m.memid === recommenderMember.memid);
      
      expect(ourRecommender).toBeDefined();
      expect(parseInt(ourRecommender!.recommendation_count as any)).toBeGreaterThanOrEqual(3);

      // Cleanup
      for (const member of recommendedMembers) {
        await deleteMember(member.memid);
      }
      await deleteMember(recommenderMember.memid);
    });

    test('should handle create, update, search, and delete workflow', async () => {
      // 1. Create member
      const newMember: CreateMemberInput = {
        surname: `Workflow_${Date.now()}`,
        firstname: 'Complete',
        address: '1818 Workflow Rd',
        zipcode: 18181,
        telephone: '555-3000',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember = await createMember(newMember);
      expect(createdMember.memid).toBeGreaterThan(0);

      // 2. Read member
      const foundMemberResult = await getMembers(createdMember.memid);
      const foundMember = foundMemberResult as Member;
      expect(foundMember.surname).toBe(newMember.surname);

      // 3. Search member
      const searchResults = await searchMembersByName('Complete');
      expect(searchResults.some(m => m.memid === createdMember.memid)).toBe(true);

      // 4. Update member
      const updatedMember = await updateMember(createdMember.memid, {
        firstname: 'UpdatedComplete',
        telephone: '555-3100'
      });
      expect(updatedMember.firstname).toBe('UpdatedComplete');

      // 5. Delete member
      const deletedMember = await deleteMember(createdMember.memid);
      expect(deletedMember.memid).toBe(createdMember.memid);

      // 6. Verify deletion
      await expect(getMembers(createdMember.memid)).rejects.toThrow();
    });
  });
});