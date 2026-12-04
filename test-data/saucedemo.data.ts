// Import env so password comes from .env or environment variables
import { env } from '../config/env';

// Test users available in Sauce Demo
export const sauceUsers = {
  // Normal user with no defects
  standard: {
    username: 'standard_user',
    password: env.sauceDemoPassword,
  },
  // User whose account is locked
  lockedOut: {
    username: 'locked_out_user',
    password: env.sauceDemoPassword,
  },
  // User with intentional UI bugs
  problem: {
    username: 'problem_user',
    password: env.sauceDemoPassword,
  },
  // User that experiences slow server responses
  performanceGlitch: {
    username: 'performance_glitch_user',
    password: env.sauceDemoPassword,
  },
};

// Common product slugs used in Sauce Demo data-test attributes
export const sauceProducts = {
  backpack: {
    slug: 'sauce-labs-backpack',
    name: 'Sauce Labs Backpack',
    price: '$29.99',
  },
  bikeLight: {
    slug: 'sauce-labs-bike-light',
    name: 'Sauce Labs Bike Light',
    price: '$9.99',
  },
};

// Sample shipping details for checkout tests
export const checkoutCustomer = {
  firstName: 'Test',
  lastName: 'User',
  postalCode: '12345',
};
