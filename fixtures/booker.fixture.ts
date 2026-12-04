// Import Playwright's base test and expect
import { test as base, expect } from '@playwright/test';
// Import our reusable API client
import { BookerClient } from '../utils/booker-client';
// Import Zod schema and type for created booking response
import { BookingPayload, createBookingResponseSchema } from '../utils/booker-schemas';
// Import test data builder
import { buildBookingPayload } from '../test-data/booker.data';

// Declare the fixtures provided to API tests
type BookerFixtures = {
  // Reusable API client
  bookerClient: BookerClient;
  // Valid authentication token
  authToken: string;
  // A booking created before the test and automatically deleted after
  createdBooking: {
    bookingId: number;
    payload: BookingPayload;
  };
};

// Extend Playwright's base test with our API fixtures
export const test = base.extend<BookerFixtures>({
  // Create a BookerClient instance per test
  bookerClient: async ({ request }, use) => {
    // Instantiate the client with Playwright's request fixture
    const client = new BookerClient(request);
    // Provide the client to the test
    await use(client);
  },

  // Create an auth token for the test
  authToken: async ({ bookerClient }, use) => {
    // Request a fresh token
    const token = await bookerClient.createToken();
    // Provide the token to the test
    await use(token);
  },

  // Test-data fixture: creates a booking before the test and cleans it up in finally
  createdBooking: async ({ bookerClient, authToken }, use) => {
    // Build fresh booking data
    const payload = buildBookingPayload();
    // Create the booking via API
    const createRes = await bookerClient.createBooking(payload);
    // Ensure creation succeeded
    expect(createRes.status()).toBe(200);
    // Validate the creation response against our Zod schema
    const parsed = createBookingResponseSchema.parse(await createRes.json());

    try {
      // Hand the created booking ID and payload to the test
      await use({ bookingId: parsed.bookingid, payload });
    } finally {
      // Always attempt cleanup, even if the test failed
      const deleteRes = await bookerClient.deleteBooking(parsed.bookingid, authToken);
      // 201 = deleted, 405 = already deleted by the test itself
      expect([201, 405]).toContain(deleteRes.status());
    }
  },
});

// Re-export expect so test files only need one import
export { expect };
