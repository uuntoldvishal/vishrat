const fs = require('fs');
const crypto = require('crypto');
let db = JSON.parse(fs.readFileSync('maindb.json'));
db.admin.password = crypto.createHash('md5').update('admin123').digest('hex');
fs.writeFileSync('maindb.json', JSON.stringify(db, null, 2));
console.log('Password hash set to admin123!');
