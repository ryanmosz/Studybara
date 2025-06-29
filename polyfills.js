// Polyfills for React Native to support Node.js modules
// This must be imported before any other code

// CRITICAL: Import this first for crypto support
import 'react-native-get-random-values';

// Import polyfill globals first
import 'react-native-polyfill-globals/auto';

// Set up process global first
if (typeof process === 'undefined') {
  global.process = require('process');
}

// Ensure we have a proper process.env
if (!global.process.env) {
  global.process.env = {};
}

// Copy EXPO_PUBLIC_ variables to process.env for libraries that expect them there
Object.keys(global).forEach(key => {
  if (key.startsWith('EXPO_PUBLIC_')) {
    global.process.env[key] = global[key];
  }
});

// Polyfill Buffer
if (typeof Buffer === 'undefined') {
  global.Buffer = require('buffer').Buffer;
}

// Polyfill crypto (basic)
if (typeof crypto === 'undefined') {
  global.crypto = require('react-native-crypto');
}

// Import stream modules
import { Readable, Writable, Transform, Duplex, Stream } from 'readable-stream';
import { polyfillGlobal } from 'react-native-polyfill-globals/src/utils';

// Polyfill streams
polyfillGlobal('Readable', () => Readable);
polyfillGlobal('Writable', () => Writable);
polyfillGlobal('Transform', () => Transform);
polyfillGlobal('Duplex', () => Duplex);
polyfillGlobal('Stream', () => Stream);

// Create comprehensive stream module
const streamModule = {
  Readable,
  Writable,
  Transform,
  Duplex,
  Stream,
  PassThrough: Transform,
  pipeline: Stream.pipeline || function() {},
  finished: Stream.finished || function() {},
};

// Polyfill stream module
polyfillGlobal('stream', () => streamModule);

// Mock require for node: modules
if (!global.require) {
  global.require = function(moduleName) {
    if (moduleName === 'stream' || moduleName === 'node:stream') {
      return streamModule;
    }
    if (moduleName === 'buffer' || moduleName === 'node:buffer') {
      return { Buffer: global.Buffer };
    }
    if (moduleName === 'process' || moduleName === 'node:process') {
      return global.process;
    }
    if (moduleName === 'util' || moduleName === 'node:util') {
      return require('util');
    }
    if (moduleName === 'events' || moduleName === 'node:events') {
      return require('events');
    }
    // Fallback to actual require
    return require(moduleName);
  };
}

console.log('React Native polyfills loaded successfully'); 