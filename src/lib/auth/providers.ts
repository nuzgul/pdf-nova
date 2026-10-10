/** Social sign-in providers PDF NOVA can offer. A provider is shown only when the server has its credentials. */
export const SOCIAL_PROVIDERS = [
  { id: 'google', label: 'Google' },
  { id: 'microsoft', label: 'Microsoft' },
  { id: 'apple', label: 'Apple' },
  { id: 'facebook', label: 'Facebook' },
] as const;

export type SocialProviderId = (typeof SOCIAL_PROVIDERS)[number]['id'];

export function isSocialProviderId(value: unknown): value is SocialProviderId {
  return SOCIAL_PROVIDERS.some((provider) => provider.id === value);
}

export function providerLabel(id: string): string {
  if (id === 'credential') return 'Email and password';
  return SOCIAL_PROVIDERS.find((provider) => provider.id === id)?.label ?? id;
}
