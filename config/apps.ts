// Import environment settings so URLs come from .env or environment variables
import { env } from './env';

// Define the list of supported UI application names
export type AppName = 'saucedemo' | 'todomvc';

// Define the structure (type) for an application configuration
export interface AppConfig {
  // Friendly name of the app
  name: AppName;
  // Base URL where the app is hosted
  baseUrl: string;
  // Folder where this app's tests live
  testDir: string;
  // HTML attribute used by page.getByTestId()
  testIdAttribute: string;
  // Available user roles for this app (empty array if no login is needed)
  roles: string[];
  // Tags used for organizing tests in this app
  tags: string[];
}

// Central registry of all UI apps supported by this framework
export const apps: Record<AppName, AppConfig> = {
  // Configuration for Sauce Demo
  saucedemo: {
    name: 'saucedemo',
    baseUrl: env.sauceDemoBaseUrl,
    testDir: './tests/saucedemo',
    // Sauce Demo uses data-test="..." attributes instead of data-testid="..."
    testIdAttribute: 'data-test',
    roles: ['standard_user', 'locked_out_user', 'problem_user', 'performance_glitch_user'],
    tags: ['@smoke', '@regression'],
  },
  // Configuration for TodoMVC
  todomvc: {
    name: 'todomvc',
    baseUrl: env.todoMvcBaseUrl,
    testDir: './tests/todomvc',
    // TodoMVC uses the standard data-testid="..." attribute
    testIdAttribute: 'data-testid',
    roles: [],
    tags: ['@smoke', '@regression'],
  },
};

// Return the active app config based on the APP environment variable
export function getActiveAppConfig(): AppConfig {
  // Read APP name in lowercase so "TodoMVC" or "todomvc" both work
  const requestedApp = env.appName.toLowerCase() as AppName;
  // Look up the app in our registry
  const config = apps[requestedApp];
  // Show a clear error if someone passes an unknown APP name
  if (!config) {
    const supported = Object.keys(apps).join(', ');
    throw new Error(`Unknown APP="${env.appName}". Supported apps are: ${supported}`);
  }
  // Return the matching configuration
  return config;
}
