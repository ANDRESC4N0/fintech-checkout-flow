import { TextDecoder, TextEncoder } from 'util';
import '@testing-library/jest-dom';

// jsdom doesn't provide these by default, but react-router-dom needs them.
if (typeof globalThis.TextEncoder === 'undefined') {
  globalThis.TextEncoder = TextEncoder as unknown as typeof globalThis.TextEncoder;
}
if (typeof globalThis.TextDecoder === 'undefined') {
  globalThis.TextDecoder = TextDecoder as unknown as typeof globalThis.TextDecoder;
}
