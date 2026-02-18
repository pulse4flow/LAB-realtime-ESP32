"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const http_1 = require("http");
const socket_io_1 = require("socket.io");
const serialport_1 = require("serialport");
const parser_readline_1 = require("@serialport/parser-readline");
const path_1 = __importDefault(require("path"));
const app = (0, express_1.default)();
const httpServer = (0, http_1.createServer)(app);
const io = new socket_io_1.Server(httpServer, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});
const PORT = 8000;
const SERIAL_PORT = '/dev/ttyUSB0';
const BAUD_RATE = 115200;
const MAX_DATA_POINTS = 100;
let dataBuffer = [];
// Serve static files
app.use(express_1.default.static(path_1.default.join(__dirname, '../public')));
// Initialize serial port connection
function initializeSerialPort() {
    const port = new serialport_1.SerialPort({
        path: SERIAL_PORT,
        baudRate: BAUD_RATE,
    });
    const parser = port.pipe(new parser_readline_1.ReadlineParser({ delimiter: '\n' }));
    port.on('open', () => {
        console.log(`Serial port ${SERIAL_PORT} opened at ${BAUD_RATE} baud`);
    });
    parser.on('data', (line) => {
        try {
            // Parse CSV data: touchValue,led_logic,temperature,humidity
            const [touchValueStr, ledLogicStr, temperatureStr, humidityStr] = line.trim().split(',');
            const touchValue = parseInt(touchValueStr, 10);
            const ledLogic = parseInt(ledLogicStr, 10);
            const temperature = parseFloat(temperatureStr);
            const humidity = parseFloat(humidityStr);
            // Validate data
            if (isNaN(touchValue) || isNaN(ledLogic) || isNaN(temperature) || isNaN(humidity)) {
                console.warn('Invalid data format:', line);
                return;
            }
            const newData = {
                touchValue,
                ledLogic,
                temperature,
                humidity,
                timestamp: Date.now()
            };
            // Add to buffer and maintain rolling window
            dataBuffer.push(newData);
            if (dataBuffer.length > MAX_DATA_POINTS) {
                dataBuffer.shift();
            }
            console.log(`Data received - Touch: ${touchValue}, LED: ${ledLogic}, Temp: ${temperature}°C, Humidity: ${humidity}%`);
            // Broadcast to all connected clients
            io.emit('sensor_data', {
                data: newData,
                buffer: dataBuffer
            });
        }
        catch (error) {
            console.error('Error parsing data:', error, 'Line:', line);
        }
    });
    port.on('error', (error) => {
        console.error('Serial port error:', error.message);
    });
    port.on('close', () => {
        console.log('Serial port closed');
    });
}
// WebSocket connection handling
io.on('connection', (socket) => {
    console.log(`Client connected: ${socket.id}`);
    // Send initial buffer to newly connected client
    socket.emit('initial_data', dataBuffer);
    socket.on('disconnect', () => {
        console.log(`Client disconnected: ${socket.id}`);
    });
});
// Start server
httpServer.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
    console.log('Initializing serial port connection...');
    initializeSerialPort();
});
//# sourceMappingURL=index.js.map