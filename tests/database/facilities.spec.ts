import { test, expect } from '@playwright/test';
import { 
  createFacility, 
  getAllFacilities, 
  getFacilityById, 
  getFacilityByName,
  getFacilitiesByMemberCost,
  updateFacility, 
  deleteFacility,
  countFacilities,
  facilityExists
} from '../../database/operations/facilities.operations';
import { CreateFacilityInput, UpdateFacilityInput } from '../../database/types';

test.describe('Facilities CRUD Operations', () => {
  
  test.describe('CREATE Operations', () => {
    test('should create a new facility successfully', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Test Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };

      const createdFacility = await createFacility(newFacility);

      expect(createdFacility).toBeDefined();
      expect(createdFacility.facid).toBeGreaterThan(0);
      expect(createdFacility.name).toBe(newFacility.name);
      expect(createdFacility.membercost).toBe("5");
      expect(createdFacility.guestcost).toBe("10");
      expect(createdFacility.initialoutlay).toBe("5000");
      expect(createdFacility.monthlymaintenance).toBe("200");

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should create facility with zero costs', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Free Facility ${Date.now()}`,
        membercost: 0,
        guestcost: 0,
        initialoutlay: 1000,
        monthlymaintenance: 50
      };

      const createdFacility = await createFacility(newFacility);

      expect(createdFacility.membercost).toBe("0");
      expect(createdFacility.guestcost).toBe("0");

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should create facility with high costs', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Premium Court ${Date.now()}`,
        membercost: 100.5,
        guestcost: 200.75,
        initialoutlay: 50000,
        monthlymaintenance: 5000
      };

      const createdFacility = await createFacility(newFacility);

      expect(createdFacility.membercost).toBe("100.5");
      expect(createdFacility.guestcost).toBe("200.75");

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });
  });

  test.describe('READ Operations', () => {
    test('should get all facilities', async () => {
      const facilities = await getAllFacilities();

      expect(Array.isArray(facilities)).toBe(true);
      expect(facilities.length).toBeGreaterThan(0);
      expect(facilities[0]).toHaveProperty('facid');
      expect(facilities[0]).toHaveProperty('name');
      expect(facilities[0]).toHaveProperty('membercost');
      expect(facilities[0]).toHaveProperty('guestcost');
    });

    test('should get facility by ID', async () => {
      // Create a test facility
      const newFacility: CreateFacilityInput = {
        name: `Find Me Pool ${Date.now()}`,
        membercost: 7.5,
        guestcost: 15.0,
        initialoutlay: 8000,
        monthlymaintenance: 300
      };

      const createdFacility = await createFacility(newFacility);
      const foundFacility = await getFacilityById(createdFacility.facid);

      expect(foundFacility).toBeDefined();
      expect(foundFacility?.facid).toBe(createdFacility.facid);
      expect(foundFacility?.name).toBe(newFacility.name);
      expect(foundFacility?.membercost).toBe("7.5");

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should return null for non-existent facility', async () => {
      const nonExistentId = 999999;
      const facility = await getFacilityById(nonExistentId);

      expect(facility).toBeNull();
    });

    test('should get facility by name', async () => {
      const uniqueName = `Unique Court ${Date.now()}`;
      const newFacility: CreateFacilityInput = {
        name: uniqueName,
        membercost: 3.5,
        guestcost: 7.0,
        initialoutlay: 3000,
        monthlymaintenance: 100
      };

      const createdFacility = await createFacility(newFacility);
      const foundFacility = await getFacilityByName(uniqueName);

      expect(foundFacility).toBeDefined();
      expect(foundFacility?.name).toBe(uniqueName);
      expect(foundFacility?.facid).toBe(createdFacility.facid);

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should return null for non-existent facility name', async () => {
      const facility = await getFacilityByName('Non Existent Facility XYZ123');

      expect(facility).toBeNull();
    });

    test('should get facilities by member cost', async () => {
      // Create facilities with different costs
      const facility1: CreateFacilityInput = {
        name: `Low Cost ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 2000,
        monthlymaintenance: 100
      };

      const facility2: CreateFacilityInput = {
        name: `Med Cost ${Date.now()}`,
        membercost: 15.0,
        guestcost: 30.0,
        initialoutlay: 5000,
        monthlymaintenance: 250
      };

      const created1 = await createFacility(facility1);
      const created2 = await createFacility(facility2);

      // Find facilities with member cost <= 10
      const cheapFacilities = await getFacilitiesByMemberCost(10);

      expect(cheapFacilities.length).toBeGreaterThan(0);
      // All returned facilities should have member cost <= 10
      cheapFacilities.forEach(facility => {
        expect(Number(facility.membercost)).toBeLessThanOrEqual(10);
      });

      // Cleanup
      await deleteFacility(created1.facid);
      await deleteFacility(created2.facid);
    });
  });

  test.describe('UPDATE Operations', () => {
    test('should update facility name', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Old Name ${Date.now()}`,
        membercost: 10.0,
        guestcost: 20.0,
        initialoutlay: 4000,
        monthlymaintenance: 150
      };

      const createdFacility = await createFacility(newFacility);

      const updates: UpdateFacilityInput = {
        name: `New Name ${Date.now()}`
      };

      const updatedFacility = await updateFacility(createdFacility.facid, updates);

      expect(updatedFacility.name).toBe(updates.name);
      expect(updatedFacility.membercost).toBe("10"); // Should remain unchanged

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should update facility costs', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Cost Update ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 3000,
        monthlymaintenance: 100
      };

      const createdFacility = await createFacility(newFacility);

      const updates: UpdateFacilityInput = {
        membercost: 7.5,
        guestcost: 15.0
      };

      const updatedFacility = await updateFacility(createdFacility.facid, updates);

      expect(updatedFacility.membercost).toBe("7.5");
      expect(updatedFacility.guestcost).toBe("15");
      expect(updatedFacility.name).toBe(newFacility.name); // Should remain unchanged

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should update facility maintenance costs', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Maintenance Update ${Date.now()}`,
        membercost: 10.0,
        guestcost: 20.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };

      const createdFacility = await createFacility(newFacility);

      const updates: UpdateFacilityInput = {
        initialoutlay: 10000,
        monthlymaintenance: 500
      };

      const updatedFacility = await updateFacility(createdFacility.facid, updates);

      expect(updatedFacility.initialoutlay).toBe("10000");
      expect(updatedFacility.monthlymaintenance).toBe("500");

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should handle partial updates', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Partial Update ${Date.now()}`,
        membercost: 8.0,
        guestcost: 16.0,
        initialoutlay: 6000,
        monthlymaintenance: 250
      };

      const createdFacility = await createFacility(newFacility);

      // Update only member cost
      const updates: UpdateFacilityInput = {
        membercost: 12.0
      };

      const updatedFacility = await updateFacility(createdFacility.facid, updates);

      expect(updatedFacility.membercost).toBe("12");
      expect(updatedFacility.guestcost).toBe("16"); // Should remain unchanged
      expect(updatedFacility.name).toBe(newFacility.name); // Should remain unchanged

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should update all fields at once', async () => {
      const newFacility: CreateFacilityInput = {
        name: `Full Update ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 3000,
        monthlymaintenance: 150
      };

      const createdFacility = await createFacility(newFacility);

      const updates: UpdateFacilityInput = {
        name: `Fully Updated ${Date.now()}`,
        membercost: 15.0,
        guestcost: 30.0,
        initialoutlay: 10000,
        monthlymaintenance: 500
      };

      const updatedFacility = await updateFacility(createdFacility.facid, updates);

      expect(updatedFacility.name).toBe(updates.name);
      expect(updatedFacility.membercost).toBe("15");
      expect(updatedFacility.guestcost).toBe("30");
      expect(updatedFacility.initialoutlay).toBe("10000");
      expect(updatedFacility.monthlymaintenance).toBe("500");

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });

    test('should throw error when updating non-existent facility', async () => {
      const nonExistentId = 999999;
      const updates: UpdateFacilityInput = {
        name: 'Should Fail'
      };

      await expect(updateFacility(nonExistentId, updates)).rejects.toThrow();
    });

    test('should throw error when no fields to update', async () => {
      const newFacility: CreateFacilityInput = {
        name: `No Update ${Date.now()}`,
        membercost: 10.0,
        guestcost: 20.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };

      const createdFacility = await createFacility(newFacility);

      await expect(updateFacility(createdFacility.facid, {})).rejects.toThrow('No fields to update');

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });
  });

  test.describe('DELETE Operations', () => {
    test('should delete a facility', async () => {
      // Create a facility to delete
      const newFacility: CreateFacilityInput = {
        name: `Delete Me ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 2000,
        monthlymaintenance: 100
      };

      const createdFacility = await createFacility(newFacility);
      const facidToDelete = createdFacility.facid;

      // Delete the facility
      const deletedFacility = await deleteFacility(facidToDelete);
      
      expect(deletedFacility).toBeDefined();
      expect(deletedFacility.facid).toBe(facidToDelete);
      expect(deletedFacility.name).toBe(newFacility.name);

      // Verify facility no longer exists
      const foundFacility = await getFacilityById(facidToDelete);
      expect(foundFacility).toBeNull();
    });

    test('should throw error when deleting non-existent facility', async () => {
      const nonExistentId = 999999;

      await expect(deleteFacility(nonExistentId)).rejects.toThrow();
    });
  });

  test.describe('UTILITY Operations', () => {
    test('should count facilities correctly', async () => {
      const count = await countFacilities();

      expect(typeof count).toBe('number');
      expect(count).toBeGreaterThanOrEqual(0);
    });

    test('should check if facility exists', async () => {
      // Create a test facility
      const newFacility: CreateFacilityInput = {
        name: `Exists Check ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 2000,
        monthlymaintenance: 100
      };

      const createdFacility = await createFacility(newFacility);

      // Check existence
      const exists = await facilityExists(createdFacility.facid);
      expect(exists).toBe(true);

      const notExists = await facilityExists(999999);
      expect(notExists).toBe(false);

      // Cleanup
      await deleteFacility(createdFacility.facid);
    });
  });

  test.describe('COMPLEX Scenarios', () => {
    test('should create multiple facilities and retrieve them', async () => {
      const facilities: CreateFacilityInput[] = [
        {
          name: `Multi Pool 1 ${Date.now()}`,
          membercost: 5.0,
          guestcost: 10.0,
          initialoutlay: 5000,
          monthlymaintenance: 200
        },
        {
          name: `Multi Court 2 ${Date.now()}`,
          membercost: 8.0,
          guestcost: 16.0,
          initialoutlay: 7000,
          monthlymaintenance: 300
        },
        {
          name: `Multi Field 3 ${Date.now()}`,
          membercost: 12.0,
          guestcost: 24.0,
          initialoutlay: 10000,
          monthlymaintenance: 400
        }
      ];

      const createdFacilities = [];
      for (const facility of facilities) {
        const created = await createFacility(facility);
        createdFacilities.push(created);
      }

      expect(createdFacilities.length).toBe(3);

      // Verify they all exist
      for (const facility of createdFacilities) {
        const found = await getFacilityById(facility.facid);
        expect(found).toBeDefined();
      }

      // Cleanup
      for (const facility of createdFacilities) {
        await deleteFacility(facility.facid);
      }
    });

    test('should handle facilities with same costs', async () => {
      const sameCost = 10.0;
      const facility1: CreateFacilityInput = {
        name: `Same Cost 1 ${Date.now()}`,
        membercost: sameCost,
        guestcost: 20.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };

      const facility2: CreateFacilityInput = {
        name: `Same Cost 2 ${Date.now()}`,
        membercost: sameCost,
        guestcost: 20.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };

      const created1 = await createFacility(facility1);
      const created2 = await createFacility(facility2);

      const facilitiesByCost = await getFacilitiesByMemberCost(sameCost);
      const createdIds = [created1.facid, created2.facid];
      
      const foundBoth = facilitiesByCost.some(f => f.facid === created1.facid) &&
                        facilitiesByCost.some(f => f.facid === created2.facid);
      
      expect(foundBoth).toBe(true);

      // Cleanup
      await deleteFacility(created1.facid);
      await deleteFacility(created2.facid);
    });
  });
});