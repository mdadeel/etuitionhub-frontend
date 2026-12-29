import { describe, it, expect } from 'vitest';
import { getMediaErrorMessage } from '../mediaErrors';

describe('getMediaErrorMessage', () => {
  it('explains a blocked permission', () => {
    expect(getMediaErrorMessage({ name: 'NotAllowedError' })).toMatch(/blocked/i);
  });

  it('explains a missing device', () => {
    expect(getMediaErrorMessage({ name: 'NotFoundError' })).toMatch(/no camera or microphone/i);
  });

  it('explains a device in use', () => {
    expect(getMediaErrorMessage({ name: 'NotReadableError' })).toMatch(/in use/i);
  });

  it('explains an unsupported context', () => {
    expect(getMediaErrorMessage({ name: 'NotSupportedError' })).toMatch(/not supported/i);
  });

  it('falls back to a generic message for unknown or missing errors', () => {
    expect(getMediaErrorMessage(new Error('boom'))).toMatch(/could not start/i);
    expect(getMediaErrorMessage(undefined)).toMatch(/could not start/i);
  });
});
