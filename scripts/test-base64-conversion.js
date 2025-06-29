#!/usr/bin/env node

// Test base64 to blob conversion approach

async function testBase64Conversion() {
  console.log('Testing base64 to blob conversion...\n');

  // Small test image as base64 (1x1 red pixel)
  const testBase64 = '/9j/4AAQSkZJRgABAQEAYABgAAD/2wBDAAEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/2wBDAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQEBAQH/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCwAA8A/9k=';

  try {
    // Test 1: Create data URL
    console.log('1. Creating data URL from base64...');
    const dataUrl = `data:image/jpeg;base64,${testBase64}`;
    console.log('Data URL created, length:', dataUrl.length);

    // Test 2: Fetch the data URL
    console.log('\n2. Fetching data URL...');
    const response = await fetch(dataUrl);
    console.log('Fetch successful:', response.ok);
    console.log('Response type:', response.type);

    // Test 3: Convert to blob
    console.log('\n3. Converting to blob...');
    const blob = await response.blob();
    console.log('Blob created successfully!');
    console.log('Blob size:', blob.size);
    console.log('Blob type:', blob.type);

    if (blob.size > 0) {
      console.log('\n✓ Base64 to blob conversion works correctly!');
    } else {
      console.log('\n✗ Blob is empty - conversion failed');
    }

  } catch (error) {
    console.error('Conversion failed:', error);
  }
}

testBase64Conversion(); 