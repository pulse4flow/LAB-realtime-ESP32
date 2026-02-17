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
const BAUD_RATE = 1000;
const MAX_DATA_POINTS = 100;

interface SensorData {
  ledState: number;
  temperature: number;
  voltage: number;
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
      // Parse CSV data: led_state,temperature,voltage
      const [ledStateStr, temperatureStr, voltageStr] = line.trim().split(',');
      
      const ledState = parseInt(ledStateStr, 10);
      const temperature = parseFloat(temperatureStr);
      const voltage = parseFloat(voltageStr);

      // Validate data
      if (isNaN(ledState) || isNaN(temperature) || isNaN(voltage)) {
        console.warn('Invalid data format:', line);
        return;
      }

      const newData: SensorData = {
        ledState,
        temperature,
        voltage,
        timestamp: Date.now()
      };

      // Add to buffer and maintain rolling window
      dataBuffer.push(newData);
      if (dataBuffer.length > MAX_DATA_POINTS) {
        dataBuffer.shift();
      }

      console.log(`Data received - LED: ${ledState}, Temp: ${temperature}°C, Voltage: ${voltage}V`);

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
