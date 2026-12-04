// Import our custom API fixtures and expect
import { test, expect } from '../../fixtures/booker.fixture';
// Import Zod schemas to validate response shapes
import { bookingSchema, createBookingResponseSchema } from '../../utils/booker-schemas';
// Import test data builder
import { buildBookingPayload } from '../../test-data/booker.data';

// Group all Restful-Booker API tests together
test.describe('Restful-Booker API', () => {
  // Test 1: Create and Read booking with Zod schema validation
  test(
    'creates and reads a booking with valid schema',
    { tag: ['@smoke', '@regression'] },
    async ({ bookerClient, createdBooking }) => {
      // Fetch the booking that our fixture created
      const getRes = await bookerClient.getBooking(createdBooking.bookingId);
      // Verify HTTP 200 OK
      expect(getRes.status()).toBe(200);

      // Parse and validate the JSON response against bookingSchema
      const body = bookingSchema.parse(await getRes.json());
      // Verify the returned fields match what was created
      expect(body.firstname).toBe(createdBooking.payload.firstname);
      expect(body.lastname).toBe(createdBooking.payload.lastname);
      expect(body.totalprice).toBe(createdBooking.payload.totalprice);
    },
  );

  // Test 2: Full update (PUT) and Partial update (PATCH)
  test(
    'updates a booking using PUT and PATCH',
    { tag: ['@regression'] },
    async ({ bookerClient, authToken, createdBooking }) => {
      // Build a completely updated booking payload for PUT
      const updatedPayload = buildBookingPayload({
        firstname: 'Alice',
        lastname: 'Smith',
        totalprice: 250,
      });

      // Send PUT /booking/:id
      const putRes = await bookerClient.updateBooking(
        createdBooking.bookingId,
        updatedPayload,
        authToken,
      );
      // Verify HTTP 200 OK
      expect(putRes.status()).toBe(200);
      // Validate response schema and updated fields
      const putBody = bookingSchema.parse(await putRes.json());
      expect(putBody.firstname).toBe('Alice');
      expect(putBody.totalprice).toBe(250);

      // Send PATCH /booking/:id to update only firstname
      const patchRes = await bookerClient.partialUpdateBooking(
        createdBooking.bookingId,
        { firstname: 'Bob' },
        authToken,
      );
      // Verify HTTP 200 OK
      expect(patchRes.status()).toBe(200);
      // Validate response schema and partial update
      const patchBody = bookingSchema.parse(await patchRes.json());
      expect(patchBody.firstname).toBe('Bob');
      expect(patchBody.lastname).toBe('Smith');
    },
  );

  // Test 3: Delete booking and verify it is no longer found
  test(
    'deletes a booking and confirms it returns 404 afterward',
    { tag: ['@smoke', '@regression'] },
    async ({ bookerClient, authToken, createdBooking }) => {
      // Send DELETE /booking/:id
      const deleteRes = await bookerClient.deleteBooking(createdBooking.bookingId, authToken);
      // Restful-Booker returns 201 Created on successful DELETE
      expect(deleteRes.status()).toBe(201);

      // Try fetching the deleted booking
      const getAfterDelete = await bookerClient.getBooking(createdBooking.bookingId);
      // Verify it returns 404 Not Found
      expect(getAfterDelete.status()).toBe(404);
    },
  );

  // Test 4: Negative case - invalid token should be rejected with 403 Forbidden
  test(
    'rejects update when auth token is invalid',
    { tag: ['@regression'] },
    async ({ bookerClient, createdBooking }) => {
      // Send PATCH with a fake token
      const res = await bookerClient.partialUpdateBooking(
        createdBooking.bookingId,
        { firstname: 'Hacker' },
        'invalid-token-123',
      );
      // Verify HTTP 403 Forbidden
      expect(res.status()).toBe(403);
    },
  );

  // Test 5: Negative case - invalid payload should fail
  test(
    'rejects booking creation with invalid payload',
    { tag: ['@regression'] },
    async ({ request }) => {
      // Send an incomplete payload missing required fields
      const res = await request.post('/booking', {
        headers: { 'Content-Type': 'application/json' },
        data: { firstname: 'OnlyFirstName' },
      });
      // Verify server returns 500 (Restful-Booker's response for malformed/incomplete payloads)
      expect(res.status()).toBe(500);
    },
  );

  // Test 6: Negative case - non-existent booking ID returns 404
  test(
    'returns 404 for a non-existent booking ID',
    { tag: ['@regression'] },
    async ({ bookerClient }) => {
      // Query a booking ID that does not exist
      const res = await bookerClient.getBooking(999999999);
      // Verify HTTP 404 Not Found
      expect(res.status()).toBe(404);
    },
  );

  // Test 7: Verify POST /booking response matches createBookingResponseSchema directly
  test(
    'validates POST /booking response schema and cleans up',
    { tag: ['@regression'] },
    async ({ bookerClient, authToken }) => {
      // Build a fresh payload
      const payload = buildBookingPayload({ additionalneeds: 'Late Checkout' });
      // Create the booking
      const res = await bookerClient.createBooking(payload);
      expect(res.status()).toBe(200);

      // Validate response using Zod
      const parsed = createBookingResponseSchema.parse(await res.json());
      expect(parsed.booking.additionalneeds).toBe('Late Checkout');

      // Clean up the created booking
      const delRes = await bookerClient.deleteBooking(parsed.bookingid, authToken);
      expect(delRes.status()).toBe(201);
    },
  );
});
