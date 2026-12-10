/* 
*   HaxRat
*   A Remote Access Control Application
*   Author : Lokesh Pandey (Hax4Us)
*   github : https://github.com/Hax4Us
*  
*/

console.log('Server Started! \nhttp://localhost:22533');

const
    express = require('express'),
    app = express(),
    IO = require('socket.io'),
    geoip = require('geoip-lite'),
    CONST = require('./includes/const'),
    db = require('./includes/databaseGateway'),
    logManager = require('./includes/logManager'),
    clientManager = new (require('./includes/clientManager'))(db),
    apkBuilder = require('./includes/apkBuilder');

global.CONST = CONST;
global.db = db;
global.logManager = logManager;
global.app = app;
global.clientManager = clientManager;
global.apkBuilder = apkBuilder;

app.set("trust proxy", 1);

// spin up socket server
const server = app.listen(CONST.web_port, () => {
    console.log(`Web server listening on port ${CONST.web_port}`);
});

let client_io = IO.listen(server, { cors: { origin: "*", methods: ["GET", "POST"] }, pingTimeout: 60000 });

client_io.sockets.pingInterval = 30000;
client_io.on('connection', (socket) => {
    socket.emit('welcome');
    let clientParams = socket.handshake.query;
    let clientAddress = socket.request.connection;

    let clientIP = clientAddress.remoteAddress ? clientAddress.remoteAddress.substring(clientAddress.remoteAddress.lastIndexOf(':') + 1) : "";
    let clientGeo = geoip.lookup(clientIP) || {};

    let cid = clientParams.id; if(cid === undefined || cid === null || cid === 'null' || cid === 'undefined' || cid === ''){ cid = 'device_' + Math.random().toString(36).substring(7); } clientManager.clientConnect(socket, cid, {
        clientIP,
        clientGeo,
        device: {
            model: clientParams.model,
            manufacture: clientParams.manf,
            version: clientParams.release
        }
    });

    if (CONST.debug) {
        var onevent = socket.onevent;
        socket.onevent = function (packet) {
            var args = packet.data || [];
            onevent.call(this, packet);    // original call
            packet.data = ["*"].concat(args);
            onevent.call(this, packet);      // additional call to catch-all
        };

        socket.on("*", function (event, data) {
            console.log(event);
            console.log(data);
        });
    }

});

app.set('view engine', 'ejs');
app.set('views', './assets/views');
app.use(express.static(__dirname + '/assets/webpublic'));
app.use(require('./includes/expressRoutes'));
