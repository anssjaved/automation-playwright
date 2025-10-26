import { test, expect } from '@playwright/test';
import { 
  createBooking, 
  getBookings, 
  getBookingsWithDetails,
  updateBooking, 
  deleteBooking,
  getBookingStatsByFacility,
  getBookingsByDate
} from '../../database/operations/bookings.operations';
import { createFacility, deleteFacility } from '../../database/operations/facilities.operations';
import { createMember, deleteMember } from '../../database/operations/members.operations';
import { 
  CreateBookingInput, 
  BookingKey, 
  UpdateBookingInput,
  CreateFacilityInput,
  CreateMemberInput
} from '../../database/types';

test.describe('Bookings CRUD Operations', () => {
  
  test.describe('CREATE Operations', () => {
    test('should create a new booking successfully', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Test Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create test member
      const member: CreateMemberInput = {
        surname: `BookingMember_${Date.now()}`,
        firstname: 'Test',
        address: '123 Booking St',
        zipcode: 12345,
        telephone: '555-0100',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create booking
      const newBooking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-01T10:00:00'),
        slots: 2
      };

      const createdBooking = await createBooking(newBooking);

      expect(createdBooking).toBeDefined();
      expect(createdBooking.facid).toBe(createdFacility.facid);
      expect(createdBooking.memid).toBe(createdMember.memid);
      expect(createdBooking.slots).toBe(2);

      // Cleanup
      await deleteBooking({
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      });
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });

    test('should create multiple bookings for same facility', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Multi Booking Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create two test members
      const member1: CreateMemberInput = {
        surname: `Member1_${Date.now()}`,
        firstname: 'First',
        address: '123 First St',
        zipcode: 11111,
        telephone: '555-0101',
        recommendedby: null,
        joindate: new Date()
      };
      const member2: CreateMemberInput = {
        surname: `Member2_${Date.now()}`,
        firstname: 'Second',
        address: '456 Second St',
        zipcode: 22222,
        telephone: '555-0102',
        recommendedby: null,
        joindate: new Date()
      };

      const createdMember1 = await createMember(member1);
      const createdMember2 = await createMember(member2);

      // Create two bookings
      const booking1: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember1.memid,
        starttime: new Date('2025-11-01T10:00:00'),
        slots: 2
      };

      const booking2: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember2.memid,
        starttime: new Date('2025-11-01T14:00:00'),
        slots: 3
      };

      const createdBooking1 = await createBooking(booking1);
      const createdBooking2 = await createBooking(booking2);

      expect(createdBooking1.facid).toBe(createdFacility.facid);
      expect(createdBooking2.facid).toBe(createdFacility.facid);
      expect(createdBooking1.memid).toBe(createdMember1.memid);
      expect(createdBooking2.memid).toBe(createdMember2.memid);

      // Cleanup
      await deleteBooking({
        facid: createdBooking1.facid,
        memid: createdBooking1.memid,
        starttime: createdBooking1.starttime
      });
      await deleteBooking({
        facid: createdBooking2.facid,
        memid: createdBooking2.memid,
        starttime: createdBooking2.starttime
      });
      await deleteMember(createdMember1.memid);
      await deleteMember(createdMember2.memid);
      await deleteFacility(createdFacility.facid);
    });
  });

  test.describe('READ Operations', () => {
    test('should get all bookings', async () => {
      const bookings = await getBookings();

      expect(Array.isArray(bookings)).toBe(true);
      expect(bookings.length).toBeGreaterThan(0);
      expect(bookings[0]).toHaveProperty('facid');
      expect(bookings[0]).toHaveProperty('memid');
      expect(bookings[0]).toHaveProperty('starttime');
      expect(bookings[0]).toHaveProperty('slots');
    });

    test('should get bookings filtered by facility', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Filter Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create test member
      const member: CreateMemberInput = {
        surname: `FilterMember_${Date.now()}`,
        firstname: 'Test',
        address: '789 Filter St',
        zipcode: 78901,
        telephone: '555-0200',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create booking
      const newBooking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-02T10:00:00'),
        slots: 2
      };
      const createdBooking = await createBooking(newBooking);

      // Get bookings for this facility
      const filteredBookings = await getBookings({ facid: createdFacility.facid });

      expect(filteredBookings.length).toBeGreaterThan(0);
      filteredBookings.forEach(booking => {
        expect(booking.facid).toBe(createdFacility.facid);
      });

      // Cleanup
      await deleteBooking({
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      });
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });

    test('should get bookings filtered by member', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Member Filter Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create test member
      const member: CreateMemberInput = {
        surname: `MemberFilter_${Date.now()}`,
        firstname: 'Test',
        address: '321 Member St',
        zipcode: 32109,
        telephone: '555-0300',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create booking
      const newBooking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-03T10:00:00'),
        slots: 2
      };
      const createdBooking = await createBooking(newBooking);

      // Get bookings for this member
      const filteredBookings = await getBookings({ memid: createdMember.memid });

      expect(filteredBookings.length).toBeGreaterThan(0);
      filteredBookings.forEach(booking => {
        expect(booking.memid).toBe(createdMember.memid);
      });

      // Cleanup
      await deleteBooking({
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      });
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });

    test('should get bookings with details', async () => {
      const detailedBookings = await getBookingsWithDetails();

      expect(Array.isArray(detailedBookings)).toBe(true);
      expect(detailedBookings.length).toBeGreaterThan(0);
      expect(detailedBookings[0]).toHaveProperty('facility_name');
      expect(detailedBookings[0]).toHaveProperty('firstname');
      expect(detailedBookings[0]).toHaveProperty('surname');
    });

    test('should get booking statistics by facility', async () => {
      const stats = await getBookingStatsByFacility();

      expect(Array.isArray(stats)).toBe(true);
      expect(stats.length).toBeGreaterThan(0);
      expect(stats[0]).toHaveProperty('facid');
      expect(stats[0]).toHaveProperty('name');
      expect(stats[0]).toHaveProperty('total_bookings');
      expect(stats[0]).toHaveProperty('total_slots');
    });

    test('should get bookings by date', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Date Filter Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create test member
      const member: CreateMemberInput = {
        surname: `DateMember_${Date.now()}`,
        firstname: 'Test',
        address: '654 Date St',
        zipcode: 65432,
        telephone: '555-0400',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create booking for specific date
      const specificDate = '2025-12-15';
      const newBooking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date(`${specificDate}T10:00:00`),
        slots: 2
      };
      const createdBooking = await createBooking(newBooking);

      // Get bookings for that date
      const bookingsByDate = await getBookingsByDate(specificDate);

      const foundBooking = bookingsByDate.find(
        b => b.facid === createdFacility.facid && b.memid === createdMember.memid
      );
      expect(foundBooking).toBeDefined();

      // Cleanup
      await deleteBooking({
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      });
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });
  });

  test.describe('UPDATE Operations', () => {
    test('should update booking slots', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Update Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create test member
      const member: CreateMemberInput = {
        surname: `UpdateMember_${Date.now()}`,
        firstname: 'Test',
        address: '987 Update St',
        zipcode: 98765,
        telephone: '555-0500',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create booking
      const newBooking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-04T10:00:00'),
        slots: 2
      };
      const createdBooking = await createBooking(newBooking);

      // Update booking
      const bookingKey: BookingKey = {
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      };

      const updates: UpdateBookingInput = {
        slots: 5
      };

      const updatedBooking = await updateBooking(bookingKey, updates);

      expect(updatedBooking.slots).toBe(5);
      expect(updatedBooking.facid).toBe(createdFacility.facid);
      expect(updatedBooking.memid).toBe(createdMember.memid);

      // Cleanup
      await deleteBooking(bookingKey);
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });

    test('should throw error when updating non-existent booking', async () => {
      const nonExistentKey: BookingKey = {
        facid: 999999,
        memid: 999999,
        starttime: new Date('2025-11-05T10:00:00')
      };

      const updates: UpdateBookingInput = {
        slots: 5
      };

      await expect(updateBooking(nonExistentKey, updates)).rejects.toThrow();
    });
  });

  test.describe('DELETE Operations', () => {
    test('should delete a booking', async () => {
      // Create test facility
      const facility: CreateFacilityInput = {
        name: `Delete Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create test member
      const member: CreateMemberInput = {
        surname: `DeleteMember_${Date.now()}`,
        firstname: 'Test',
        address: '147 Delete St',
        zipcode: 14725,
        telephone: '555-0600',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create booking
      const newBooking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-06T10:00:00'),
        slots: 2
      };
      const createdBooking = await createBooking(newBooking);

      // Delete booking
      const bookingKey: BookingKey = {
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      };

      const deletedBooking = await deleteBooking(bookingKey);

      expect(deletedBooking).toBeDefined();
      expect(deletedBooking.facid).toBe(createdFacility.facid);
      expect(deletedBooking.memid).toBe(createdMember.memid);

      // Verify booking no longer exists
      const bookingsForFacility = await getBookings({ 
        facid: createdFacility.facid,
        memid: createdMember.memid 
      });
      
      const foundBooking = bookingsForFacility.find(
        b => b.starttime.getTime() === createdBooking.starttime.getTime()
      );
      expect(foundBooking).toBeUndefined();

      // Cleanup
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });

    test('should throw error when deleting non-existent booking', async () => {
      const nonExistentKey: BookingKey = {
        facid: 999999,
        memid: 999999,
        starttime: new Date('2025-11-07T10:00:00')
      };

      await expect(deleteBooking(nonExistentKey)).rejects.toThrow();
    });
  });

  test.describe('COMPLEX Scenarios', () => {
    test('should handle complete booking workflow', async () => {
      // 1. Create facility
      const facility: CreateFacilityInput = {
        name: `Workflow Pool ${Date.now()}`,
        membercost: 10.0,
        guestcost: 20.0,
        initialoutlay: 10000,
        monthlymaintenance: 500
      };
      const createdFacility = await createFacility(facility);

      // 2. Create member
      const member: CreateMemberInput = {
        surname: `WorkflowMember_${Date.now()}`,
        firstname: 'Complete',
        address: '258 Workflow Rd',
        zipcode: 25836,
        telephone: '555-0700',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // 3. Create booking
      const booking: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-08T10:00:00'),
        slots: 3
      };
      const createdBooking = await createBooking(booking);

      // 4. Verify booking exists
      const bookings = await getBookings({ 
        facid: createdFacility.facid,
        memid: createdMember.memid 
      });
      expect(bookings.length).toBeGreaterThan(0);

      // 5. Update booking
      const bookingKey: BookingKey = {
        facid: createdBooking.facid,
        memid: createdBooking.memid,
        starttime: createdBooking.starttime
      };
      const updatedBooking = await updateBooking(bookingKey, { slots: 4 });
      expect(updatedBooking.slots).toBe(4);

      // 6. Get detailed booking info
      const detailedBookings = await getBookingsWithDetails({ 
        facid: createdFacility.facid 
      });
      const found = detailedBookings.find(
        b => b.memid === createdMember.memid
      );
      expect(found).toBeDefined();
      expect(found?.facility_name).toBe(facility.name);

      // 7. Cleanup
      await deleteBooking(bookingKey);
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });

    test('should handle multiple bookings for same member', async () => {
      // Create facility
      const facility: CreateFacilityInput = {
        name: `Multi Booking Pool ${Date.now()}`,
        membercost: 5.0,
        guestcost: 10.0,
        initialoutlay: 5000,
        monthlymaintenance: 200
      };
      const createdFacility = await createFacility(facility);

      // Create member
      const member: CreateMemberInput = {
        surname: `MultiBooking_${Date.now()}`,
        firstname: 'Test',
        address: '369 Multi St',
        zipcode: 36925,
        telephone: '555-0800',
        recommendedby: null,
        joindate: new Date()
      };
      const createdMember = await createMember(member);

      // Create multiple bookings
      const booking1: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-09T10:00:00'),
        slots: 2
      };

      const booking2: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-09T14:00:00'),
        slots: 3
      };

      const booking3: CreateBookingInput = {
        facid: createdFacility.facid,
        memid: createdMember.memid,
        starttime: new Date('2025-11-10T10:00:00'),
        slots: 1
      };

      const created1 = await createBooking(booking1);
      const created2 = await createBooking(booking2);
      const created3 = await createBooking(booking3);

      // Get all bookings for this member
      const memberBookings = await getBookings({ memid: createdMember.memid });
      
      expect(memberBookings.length).toBeGreaterThanOrEqual(3);

      // Cleanup
      await deleteBooking({
        facid: created1.facid,
        memid: created1.memid,
        starttime: created1.starttime
      });
      await deleteBooking({
        facid: created2.facid,
        memid: created2.memid,
        starttime: created2.starttime
      });
      await deleteBooking({
        facid: created3.facid,
        memid: created3.memid,
        starttime: created3.starttime
      });
      await deleteMember(createdMember.memid);
      await deleteFacility(createdFacility.facid);
    });
  });
});