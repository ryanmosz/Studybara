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

// Set stream on global
global.stream = streamModule;

// Also make individual stream classes available globally
global.Readable = Readable;
global.Writable = Writable;
global.Transform = Transform;
global.Duplex = Duplex;
global.Stream = Stream;

console.log('React Native polyfills loaded successfully'); 