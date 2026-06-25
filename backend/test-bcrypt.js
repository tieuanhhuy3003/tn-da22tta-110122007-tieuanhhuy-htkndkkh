const bcrypt = require('bcryptjs');

async function test() {
  const password = 'admin';
  const hash = await bcrypt.hash(password, 10);
  console.log('Generated hash:', hash);
  
  const match = await bcrypt.compare(password, hash);
  console.log('Match result:', match);
  
  const originalHash = '$2a$10$OIQbpGSl6j8qqXAD.5MJW.OeAfPuEPbbdWxj72epwEcuEEAj6X0v2';
  const matchOriginal = await bcrypt.compare(password, originalHash);
  console.log('Match with stored hash:', matchOriginal);
}

test();
