import { generateImage } from '../api/dist/services/image-generator';

async function testGemini() {
  try {
    console.log('Testing Gemini API...');
    const image = await generateImage('a simple red circle');
    console.log('✓ Gemini API working');
    console.log('  Image size:', image.length, 'bytes');
  } catch (error) {
    console.error('✗ Gemini API failed:', error);
  }
}

testGemini();