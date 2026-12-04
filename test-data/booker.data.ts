// Import the BookingPayload type so our test data matches the schema
import { BookingPayload } from '../utils/booker-schemas';

// Build a fresh booking payload so each test has its own isolated data
export function buildBookingPayload(overrides: Partial<BookingPayload> = {}): BookingPayload {
  // Return default booking fields merged with any custom overrides
  return {
    firstname: 'Jim',
    lastname: 'Brown',
    totalprice: 150,
    depositpaid: true,
    bookingdates: {
      checkin: '2026-05-01',
      checkout: '2026-05-05',
    },
    additionalneeds: 'Breakfast',
    ...overrides,
  };
}
