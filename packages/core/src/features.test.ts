import { describe, expect, it } from 'vitest';
import {
  FEATURES,
  FEATURE_IDS,
  getFeature,
  isFeatureEnabled,
  needsPermissions,
  permissionsToRemove,
  visibleFeatures,
} from './features';
import { DEFAULT_SETTINGS } from './settings';

const withFeatures = (features: Partial<typeof DEFAULT_SETTINGS.features>) => ({
  features: { ...DEFAULT_SETTINGS.features, ...features },
});

describe('feature registry', () => {
  it('registers every id once', () => {
    expect(FEATURES.map((f) => f.id)).toEqual([...FEATURE_IDS]);
  });

  it('registers encrypted sync: off by default, synced, no permissions', () => {
    const feature = FEATURES.find((f) => f.id === 'encryptedSync')!;
    expect(feature).toMatchObject({
      defaultEnabled: false,
      syncScope: 'synced',
      implemented: true,
    });
    expect(needsPermissions(feature)).toBe(false);
    expect(isFeatureEnabled(DEFAULT_SETTINGS, 'encryptedSync')).toBe(false);
  });

  it('keeps features that need permissions on the device', () => {
    for (const feature of FEATURES.filter(needsPermissions)) {
      expect(feature.syncScope, feature.id).toBe('device');
    }
  });

  it('shows only implemented features, and planned ones are always off', () => {
    expect(visibleFeatures().map((f) => f.id)).toEqual([
      'import',
      'smartHelpers',
      'insights',
      'encryptedSync',
      'resumeMatch',
      'autofill',
      'gmailSuggestions',
    ]);
    expect(isFeatureEnabled(DEFAULT_SETTINGS, 'gmailSuggestions')).toBe(false);
    expect(isFeatureEnabled(withFeatures({ gmailSuggestions: true }), 'gmailSuggestions')).toBe(
      true,
    );
    expect(isFeatureEnabled(DEFAULT_SETTINGS, 'autofill')).toBe(false);
    expect(isFeatureEnabled(withFeatures({ autofill: true }), 'autofill')).toBe(true);
    expect(isFeatureEnabled(DEFAULT_SETTINGS, 'resumeMatch')).toBe(true);
    expect(isFeatureEnabled(DEFAULT_SETTINGS, 'import')).toBe(true);
    expect(isFeatureEnabled(withFeatures({ import: false }), 'import')).toBe(false);
  });

  it('removes only permissions no other enabled feature needs', () => {
    // Gmail suggestions asks for mail.google.com only, and gives it back when turned off.
    expect(getFeature('gmailSuggestions').permissions).toEqual({
      origins: ['https://mail.google.com/*'],
    });
    expect(
      permissionsToRemove(withFeatures({ gmailSuggestions: true }), 'gmailSuggestions'),
    ).toEqual({ permissions: [], origins: ['https://mail.google.com/*'] });
    // Autofill itself needs nothing beyond what the popup already has.
    expect(permissionsToRemove(withFeatures({ autofill: true }), 'autofill')).toEqual({
      permissions: [],
      origins: [],
    });
    expect(permissionsToRemove(DEFAULT_SETTINGS, 'import')).toEqual({
      permissions: [],
      origins: [],
    });
  });
});
