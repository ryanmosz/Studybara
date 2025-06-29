// Learn more https://docs.expo.io/guides/customizing-metro
const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// Handle node: prefix and provide Node.js module shims
config.resolver = {
  ...config.resolver,
  // Add support for .cjs files (used by some Node modules)
  sourceExts: [...config.resolver.sourceExts, 'cjs'],
  
  // Provide Node.js module shims
  extraNodeModules: {
    ...config.resolver.extraNodeModules,
    // Direct mappings for node modules
    'stream': require.resolve('readable-stream'),
    'buffer': require.resolve('buffer'),
    'process': require.resolve('process'),
    'util': require.resolve('util'),
    'events': require.resolve('events'),
    'crypto': require.resolve('react-native-crypto'),
    // Handle node: prefixed imports
    'node:stream': require.resolve('readable-stream'),
    'node:buffer': require.resolve('buffer'),
    'node:process': require.resolve('process'),
    'node:util': require.resolve('util'),
    'node:events': require.resolve('events'),
  },
  
  // Custom resolver to handle edge cases
  resolveRequest: (context, moduleName, platform) => {
    // Handle node: prefix by stripping it and resolving normally
    if (moduleName && typeof moduleName === 'string' && moduleName.startsWith('node:')) {
      const strippedName = moduleName.slice(5);
      
      // Try to resolve the module without the node: prefix
      try {
        return context.resolveRequest(context, strippedName, platform);
      } catch (e) {
        // If that fails, try our polyfilled versions
        const polyfills = {
          'stream': require.resolve('readable-stream'),
          'buffer': require.resolve('buffer'),
          'process': require.resolve('process'),
          'util': require.resolve('util'),
          'events': require.resolve('events'),
        };
        
        if (polyfills[strippedName]) {
          return {
            filePath: polyfills[strippedName],
            type: 'sourceFile',
          };
        }
      }
    }
    
    // Default resolution
    return context.resolveRequest(context, moduleName, platform);
  },
};

// Add fallback for __dirname in modules
config.transformer = {
  ...config.transformer,
  minifierConfig: {
    ...config.transformer.minifierConfig,
    keep_fnames: true,
  },
};

module.exports = config; 