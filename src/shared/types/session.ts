export type SessionDeviceType = "desktop" | "mobile" | "tablet" | "unknown";

export type ApiSession = {
  id: string;
  current: boolean;
  device: {
    type: SessionDeviceType;
    browser: string | null;
    os: string | null;
    label: string;
  };
  userAgent: string | null;
  ip: string | null;
  location: {
    city: string | null;
    region: string | null;
    country: string | null;
  } | null;
  signedInAt: string;
  lastActiveAt: string;
  expiresAt: string;
};
