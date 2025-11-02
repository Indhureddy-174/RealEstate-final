// Script to update properties in MongoDB with Indian-style names
const API_URL = 'https://elaborate-hummingbird-4b214e.netlify.app';

async function updateProperties() {
  try {
    console.log('🔄 Updating properties with Indian-style names...');
    const response = await fetch(`${API_URL}/api/seed-properties`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      console.log('✅ Properties updated successfully!');
      console.log(`   Updated ${data.count} properties`);
      console.log('\n📋 Updated Properties:');
      data.properties.forEach((prop, index) => {
        console.log(`   ${index + 1}. ${prop.title} - ${prop.location}`);
      });
    } else {
      console.error('❌ Error:', data.error || data.message);
    }
  } catch (error) {
    console.error('❌ Error updating properties:', error.message);
  }
}

updateProperties();

