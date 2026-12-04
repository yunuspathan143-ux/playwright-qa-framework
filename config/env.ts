// Load environment variables from the .env file into process.env
import dotenv from 'dotenv';

// Read .env file from the project root (if it exists)
dotenv.config();

// Helper function to read an environment variable or use a fallback default
function getEnv(name: string, defaultValue: string): string {
  // Get the value from process.env
  const value = process.env[name];
  // Return the value if it is not empty, otherwise return the default
  return value && value.trim().length > 0 ? value.trim() : defaultValue;
}

// Export all environment settings in one simple object
export const env = {
  // Which UI app to run ('saucedemo' or 'todomvc')
  appName: getEnv('APP', 'saucedemo'),
  // Base URL for the Sauce Demo website
  sauceDemoBaseUrl: getEnv('SAUCEDEMO_BASE_URL', 'https://www.saucedemo.com'),
  // Base URL for the TodoMVC website
  todoMvcBaseUrl: getEnv('TODOMVC_BASE_URL', 'https://demo.playwright.dev/todomvc'),
  // Base URL for the Restful-Booker API
  bookerBaseUrl: getEnv('BOOKER_BASE_URL', 'https://restful-booker.herokuapp.com'),
  // Shared password for Sauce Demo test accounts
  sauceDemoPassword: getEnv('SAUCEDEMO_PASSWORD', 'secret_sauce'),
  // Admin username for Restful-Booker API auth
  bookerUsername: getEnv('BOOKER_USERNAME', 'admin'),
  // Admin password for Restful-Booker API auth
  bookerPassword: getEnv('BOOKER_PASSWORD', 'password123'),
};
