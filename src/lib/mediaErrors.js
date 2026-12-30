// User-facing explanation for a failed getUserMedia call.
export function getMediaErrorMessage(err) {
  switch (err?.name) {
    case 'NotAllowedError':
    case 'SecurityError':
      return 'Camera or microphone access was blocked. Allow access in your browser settings and reload the page.';
    case 'NotFoundError':
    case 'OverconstrainedError':
      return 'No camera or microphone was found. Connect a device and reload the page.';
    case 'NotReadableError':
      return 'Your camera or microphone is in use by another app. Close it and reload the page.';
    case 'NotSupportedError':
      return 'Video calls are not supported in this browser or connection. Use a recent browser over HTTPS.';
    default:
      return 'Could not start your camera or microphone. Please reload the page and try again.';
  }
}
