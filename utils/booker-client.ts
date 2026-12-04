// Import Playwright's APIRequestContext and APIResponse types
import { APIRequestContext, APIResponse } from '@playwright/test';
// Import environment credentials for Restful-Booker
import { env } from '../config/env';
// Import booking payload type
import { BookingPayload } from './booker-schemas';

// Reusable API client for Restful-Booker
export class BookerClient {
  // Store Playwright's API request context
  private readonly request: APIRequestContext;

  // Constructor receives Playwright's request fixture
  constructor(request: APIRequestContext) {
    // Save request on this instance
    this.request = request;
  }

  // Request a new auth token using admin credentials
  async createToken(
    username: string = env.bookerUsername,
    password: string = env.bookerPassword,
  ): Promise<string> {
    // Send POST /auth with username and password
    const response = await this.request.post('/auth', {
      data: { username, password },
    });
    // Parse JSON body
    const body = (await response.json()) as { token?: string };
    // Throw a clear error if token is missing
    if (!response.ok() || !body.token) {
      throw new Error(`Failed to create auth token. Status: ${response.status()}`);
    }
    // Return the token string
    return body.token;
  }

  // Create a new booking (POST /booking)
  async createBooking(payload: BookingPayload): Promise<APIResponse> {
    // Send POST request with JSON body
    return this.request.post('/booking', {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      data: payload,
    });
  }

  // Get a booking by ID (GET /booking/:id)
  async getBooking(bookingId: number): Promise<APIResponse> {
    // Send GET request
    return this.request.get(`/booking/${bookingId}`, {
      headers: { Accept: 'application/json' },
    });
  }

  // Full update of a booking (PUT /booking/:id) - requires auth token cookie
  async updateBooking(
    bookingId: number,
    payload: BookingPayload,
    token: string,
  ): Promise<APIResponse> {
    // Send PUT request with Cookie: token=<value>
    return this.request.put(`/booking/${bookingId}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `token=${token}`,
      },
      data: payload,
    });
  }

  // Partial update of a booking (PATCH /booking/:id) - requires auth token cookie
  async partialUpdateBooking(
    bookingId: number,
    payload: Partial<BookingPayload>,
    token: string,
  ): Promise<APIResponse> {
    // Send PATCH request with Cookie: token=<value>
    return this.request.patch(`/booking/${bookingId}`, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Cookie: `token=${token}`,
      },
      data: payload,
    });
  }

  // Delete a booking (DELETE /booking/:id) - requires auth token cookie
  async deleteBooking(bookingId: number, token: string): Promise<APIResponse> {
    // Send DELETE request with Cookie: token=<value>
    return this.request.delete(`/booking/${bookingId}`, {
      headers: {
        'Content-Type': 'application/json',
        Cookie: `token=${token}`,
      },
    });
  }
}
