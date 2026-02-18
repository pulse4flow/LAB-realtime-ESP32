import express, { Express } from 'express';
import { createServer } from 'http';
import { Server, Socket } from 'socket.io';
import { SerialPort } from 'serialport';
import { ReadlineParser } from '@serialport/parser-readline';
import path from 'path';

const app: Express = express();
const httpServer = createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

const PORT = 8000;
const SERIAL_PORT = '/dev/ttyUSB0';
const BAUD_RATE = 115200;
const MAX_DATA_POINTS = 100;

interface SensorData {
  touchValue: number;
  ledLogic: number;
  temperature: number;
  humidity: number;
  timestamp: number;
}

let dataBuffer: SensorData[] = [];

// Serve static files
app.use(express.static(path.join(__dirname, '../public')));

// Initialize serial port connection
function initializeSerialPort() {
  const port = new SerialPort({
    path: SERIAL_PORT,
    baudRate: BAUD_RATE,
  });

  const parser = port.pipe(new ReadlineParser({ delimiter: '\n' }));

  port.on('open', () => {
    console.log(`Serial port ${SERIAL_PORT} opened at ${BAUD_RATE} baud`);
  });

  parser.on('data', (line: string) => {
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

      const newData: SensorData = {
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
    } catch (error) {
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
io.on('connection', (socket: Socket) => {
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
