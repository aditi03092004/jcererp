export interface PublicSystemConfig {
  collegeName: string;
  admissionOpen: boolean;
  admissionCycle: string;
  maintenanceMode: boolean;
  supportEmail: string;
  supportPhone: string;
  copyrightYear?: string | number;
}

const REQUEST_TIMEOUT_MS = 5000;

let cachedConfig: PublicSystemConfig | null = null;
let inFlightPromise: Promise<PublicSystemConfig | null> | null = null;

function resolveSystemConfigUrl(): string {
  const apiBase = (import.meta.env.VITE_API_URL || '/api').replace(/\/+$/, '');
  return `${apiBase}/system/config`;
}

/**
 * Fetches public system configuration with a strict timeout and JSON check.
 * Deduplicates concurrent calls and never throws, so public pages never block
 * or crash when the backend is unavailable or cold-starting.
 */
export async function fetchPublicSystemConfig(): Promise<PublicSystemConfig | null> {
  if (cachedConfig) {
    return cachedConfig;
  }

  if (inFlightPromise) {
    return inFlightPromise;
  }

  inFlightPromise = (async () => {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

    try {
      const res = await fetch(resolveSystemConfigUrl(), {
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });

      if (!res.ok) {
        return null;
      }

      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) {
        return null;
      }

      const json = await res.json();
      if (json && json.success && json.data) {
        cachedConfig = json.data as PublicSystemConfig;
        return cachedConfig;
      }
      return null;
    } catch {
      return null;
    } finally {
      window.clearTimeout(timeoutId);
      inFlightPromise = null;
    }
  })();

  return inFlightPromise;
}
