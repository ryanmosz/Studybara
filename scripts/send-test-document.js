import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const supabase = createClient(
  process.env.EXPO_PUBLIC_SUPABASE_URL,
  process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY
);

async function sendTestDocument() {
  const timestamp = new Date().toLocaleTimeString();
  const filename = `test_doc_${timestamp.replace(/:/g, '-')}.txt`;
  
  console.log(`📤 Sending document message: ${filename}`);
  
  const { data, error } = await supabase
    .from('messages')
    .insert({
      group_id: '0227dcc2-cfba-4a09-96a9-899e497f3d6c', // CS101
      sender_id: 'ac351e46-b2ba-4888-a656-a99f9896c49d', // Bob
      content_type: 'document',
      text_content: filename
    })
    .select()
    .single();

  if (error) {
    console.error('❌ Error:', error);
  } else {
    console.log('✅ Message sent successfully');
    console.log(`📍 Message ID: ${data.id}`);
    console.log('\n👀 Alice should now see a blue dot on CS101 group!');
  }
}

sendTestDocument(); 