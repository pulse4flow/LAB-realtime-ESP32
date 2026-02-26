# ESP32 Real-Time Dashboard

A modern, professional web-based real-time data visualization dashboard for ESP32 sensor monitoring. Displays live sensor data (touch value, LED state, temperature, and humidity) with smooth animated charts using Socket.io for real-time updates.

## 📋 Project Overview

This project creates a real-time dashboard that connects to an ESP32 microcontroller via serial port (USB) and displays sensor readings on an interactive web interface. The dashboard receives CSV-formatted data from the ESP32 and visualizes it with four beautiful, responsive charts.

**Lab Work:** Real-time plot of CSV data stream from ESP32 via serial port with web-based visualization.

## ✨ Features

- 🌐 **Real-time Web Dashboard** - Live sensor data visualization on localhost
- 📊 **4 Interactive Charts** - LED State, Temperature, Humidity, Touch Value
- 📈 **Smooth Animations** - Curved line graphs that update in real-time
- 🎨 **Modern Design** - Professional minimal UI with custom color theme
- 🔌 **Serial Port Integration** - Direct connection to ESP32 via USB
- 💬 **Socket.io Communication** - Instant data updates to all connected clients
- 📱 **Responsive Design** - Works on desktop, tablet, and mobile
- 🎯 **Data Buffering** - Stores last 100 data points for history

## 🛠️ Tech Stack

- **Backend:** Node.js + Express.js
- **Frontend:** HTML5 + CSS3 + JavaScript
- **Real-time Communication:** Socket.io
- **Data Visualization:** Chart.js
- **Language:** TypeScript (compiled to JavaScript)
- **Serial Communication:** serialport npm package

## 📦 Prerequisites

- Node.js (v14 or higher)
- npm (Node Package Manager)
- ESP32 microcontroller with USB connection
- Web browser (Firefox, Chrome, Safari, Edge)

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Project
Compile TypeScript to JavaScript:
```bash
npm run build
```

### 3. Start the Server
```bash
npm start
```

Server will start on `http://localhost:8000`

### 4. Open in Browser
- Open Firefox or Chrome
- Go to `http://localhost:8000`
- You should see the ESP32 Dashboard with 4 charts

## 📊 Dashboard Charts

| Chart | Parameter | Range | Unit |
|-------|-----------|-------|------|
| **LED State** | led_logic | 0 - 1 | Binary (OFF/ON) |
| **Temperature** | temperature | -40 to 125 | °C |
| **Humidity** | humidity | 0 - 100 | % |
| **Touch Value** | touch_value | 0 - 4095 | ADC units |

## 🔌 ESP32 Data Format

The ESP32 sends data as CSV in this format:
```
touchValue,led_logic,temperature,humidity
250,1,25.50,45.20
245,0,25.55,45.30
```

**Serial Configuration:**
- Baud Rate: 115200
- Data bits: 8
- Stop bits: 1
- Parity: None
- Delimiter: Newline (\n)

## 🎨 Design Theme

Professional color palette:
- **Primary Blue:** #1F509A
- **Dark Blue:** #0A3981
- **Light Blue:** #D4EBF8
- **Accent Orange:** #E38E49

## 📂 Project Structure

```
LAB-realtime-ESP32/
├── src/
│   └── index.ts           # Server code (Express + Socket.io)
├── public/
│   ├── index.html         # Web dashboard HTML
│   └── app.js             # Dashboard JavaScript & Chart.js
├── dist/
│   └── index.js           # Compiled server code
├── package.json           # Dependencies & scripts
├── tsconfig.json          # TypeScript config
├── esp32-code.ino         # ESP32 Arduino code
└── README.md              # This file
```

## 📖 Available Commands

| Command | Purpose |
|---------|---------|
| `npm install` | Install all dependencies |
| `npm run build` | Compile TypeScript to JavaScript |
| `npm start` | Start the web server on port 8000 |
| `npm run dev` | Watch TypeScript files and auto-compile |

## 🔧 Configuration

### Server Port
Edit `src/index.ts` line 17:
```typescript
const PORT = 8000;
```

### Serial Port
Edit `src/index.ts` line 18:
```typescript
const SERIAL_PORT = '/dev/ttyUSB0';
```

### Baud Rate
Edit `src/index.ts` line 19:
```typescript
const BAUD_RATE = 115200;
```

### Data Buffer Size
Edit `src/index.ts` line 20:
```typescript
const MAX_DATA_POINTS = 100;
```

## 🐛 Troubleshooting

### Server won't start
- Check if port 8000 is available
- Ensure all dependencies are installed: `npm install`
- Check if Node.js is installed: `node --version`

### No data appearing on dashboard
- Verify ESP32 is connected via USB
- Check serial port name (usually `/dev/ttyUSB0` on Linux)
- Verify ESP32 baud rate matches (115200)
- Open browser console (F12) to check for errors

### Can't access localhost:8000
- Ensure server is running: `npm start`
- Try `http://127.0.0.1:8000` instead
- Clear browser cache (Ctrl+Shift+Delete)
- Check firewall settings

### Charts not updating
- Check browser console for JavaScript errors (F12)
- Verify Socket.io connection in browser
- Make sure ESP32 is sending data correctly
- Check serial port connection

## 📝 ESP32 Arduino Code Example

The `esp32-code.ino` file contains the complete Arduino sketch that:
- Reads touch sensor on pin 4
- Controls LED on pin 16
- Reads temperature & humidity from SHT2x sensor
- Sends data via Serial at 115200 baud

## 🔄 Data Flow

```
ESP32 (Sensor Data)
        ↓
Serial Port (/dev/ttyUSB0)
        ↓
Node.js Server (Parse CSV)
        ↓
Socket.io Broadcast
        ↓
Web Browser (Display Charts)
```

## 🌐 Browser Compatibility

- ✅ Chrome/Chromium (latest)
- ✅ Firefox (latest)
- ✅ Safari (latest)
- ✅ Edge (latest)

## 📱 Responsive Design

The dashboard automatically adapts to:
- Desktop (1400px max width, 2x2 grid)
- Tablet (responsive grid)
- Mobile (1 column)

## 🔐 Security Notes

- CORS is enabled for all origins (for development)
- No authentication required (local network only)
- Not recommended for public internet exposure

## 📄 License

MIT

## 👨‍💻 Author

KOSEN KMITL - Year 2, Semester 2, Laboratory Work

## 🤝 Support

For issues or questions, check:
1. Browser console (F12) for JavaScript errors
2. Server logs for connection issues
3. Serial port connection status
4. ESP32 data format

## 🎯 Future Enhancements

- [ ] Data export to CSV
- [ ] Historical data graphs
- [ ] Real-time alerts/notifications
- [ ] Data logging to database
- [ ] Multi-device dashboard
- [ ] Authentication system
- [ ] API endpoints for data access
- [ ] Mobile app version
