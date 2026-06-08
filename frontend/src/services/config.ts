interface AppConfig {
  wsUrl: string;
  apiUrl: string;
  environment: string;
}

let cachedConfig: AppConfig | null = null;

export async function getConfig(): Promise<AppConfig> {
  if (cachedConfig) {
    return cachedConfig;
  }

  try {
    // Try to fetch from backend first (works in production/Docker)
    const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:3000';
    const response = await fetch(`${apiUrl}/api/config`);

    if (response.ok) {
      const config = await response.json();
      cachedConfig = config;
      return config;
    }
  } catch (error) {
    console.warn('Failed to fetch config from backend, using environment variables', error);
  }

  // Fallback to environment variables (for local development)
  const config = {
    wsUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:3000',
    apiUrl: import.meta.env.VITE_API_URL || 'http://localhost:3000',
    environment: import.meta.env.MODE || 'development'
  };

  cachedConfig = config;
  return config;
}
