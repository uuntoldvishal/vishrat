const
    lowdb = require('lowdb'),
    FileSync = require('lowdb/adapters/FileSync'),
    path = require('path'),
    fs = require('fs'),
    crypto = require('crypto'),
    adapter = new FileSync('./maindb.json'),
    db = lowdb(adapter);

db.defaults({
    admin: {
        username: 'admin',
        password: '',
        loginToken: '',
        logs: [],
        ipLog: []
    },
    clients: []
}).write()

// --- Render Environment Variable Fix ---
if (process.env.ADMIN_PASS) {
    db.get('admin').assign({ 
        password: crypto.createHash('md5').update(process.env.ADMIN_PASS).digest('hex') 
    }).write();
    console.log('Admin password set from Environment Variable!');
}
// --------------------------------------

class clientdb {
    constructor(clientID) {
        let cdb = lowdb(new FileSync('./clientData/' + clientID + '.json'))
        cdb.defaults({
            clientID,
            CommandQue: [],
            SMSData: [],
            CallData: [],
            contacts: [],
            wifiNow: [],
            wifiLog: [],
            clipboardLog: [],
            notificationLog: [],
            enabledPermissions: [],
            apps: [],
            GPSData: [],
            GPSSettings: {
                updateFrequency: 0
            },
            downloads: [],
            currentFolder: [],
            lockDevice: [],
            screenShot: [],
            screenRecord: [],
            rearCam: [],
            frontCam: []
        }).write()
        return cdb;
    }
}

module.exports = {
    maindb: db,
    clientdb: clientdb,
};
