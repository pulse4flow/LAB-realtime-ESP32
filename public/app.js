// Socket.io connection
const socket = io();

// Chart instances
let ledChart, temperatureChart, voltageChart;

// Data buffer
let dataBuffer = [];

// Chart configuration
const chartColors = {
  led: {
    border: 'rgb(147, 51, 234)',
    background: 'rgba(147, 51, 234, 0.1)',
    point: 'rgb(147, 51, 234)'
  },
  temperature: {
    border: 'rgb(239, 68, 68)',
    background: 'rgba(239, 68, 68, 0.1)',
    point: 'rgb(239, 68, 68)'
  },
  voltage: {
    border: 'rgb(59, 130, 246)',
    background: 'rgba(59, 130, 246, 0.1)',
    point: 'rgb(59, 130, 246)'
  }
};

// Initialize charts
function initializeCharts() {
  const commonOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false
      }
    },
    scales: {
      x: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      },
      y: {
        display: true,
        grid: {
          color: 'rgba(0, 0, 0, 0.05)'
        }
      }
    }
  };

  // LED State Chart (0 or 1)
  ledChart = new Chart(document.getElementById('ledChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'LED State',
        data: [],
        borderColor: chartColors.led.border,
        backgroundColor: chartColors.led.background,
        borderWidth: 2,
        pointBackgroundColor: chartColors.led.point,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true
      }]
    },
    options: {
      ...commonOptions,
      scales: {
        ...commonOptions.scales,
        y: {
          ...commonOptions.scales.y,
          min: -0.1,
          max: 1.1,
          ticks: {
            callback: function (value) {
              return value === 0 ? 'OFF' : value === 1 ? 'ON' : '';
            }
          }
        }
      }
    }
  });

  // Temperature Chart
  temperatureChart = new Chart(document.getElementById('temperatureChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Temperature',
        data: [],
        borderColor: chartColors.temperature.border,
        backgroundColor: chartColors.temperature.background,
        borderWidth: 2,
        pointBackgroundColor: chartColors.temperature.point,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true
      }]
    },
    options: commonOptions
  });

  // Voltage Chart
  voltageChart = new Chart(document.getElementById('voltageChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Voltage',
        data: [],
        borderColor: chartColors.voltage.border,
        backgroundColor: chartColors.voltage.background,
        borderWidth: 2,
        pointBackgroundColor: chartColors.voltage.point,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true
      }]
    },
    options: commonOptions
  });
}

// Update all charts
function updateCharts() {
  const labels = dataBuffer.map((_, index) => index + 1);
  const ledData = dataBuffer.map(d => d.ledState);
  const temperatureData = dataBuffer.map(d => d.temperature);
  const voltageData = dataBuffer.map(d => d.voltage);

  // Update LED chart
  ledChart.data.labels = labels;
  ledChart.data.datasets[0].data = ledData;
  ledChart.update('none');

  // Update Temperature chart
  temperatureChart.data.labels = labels;
  temperatureChart.data.datasets[0].data = temperatureData;
  temperatureChart.update('none');

  // Update Voltage chart
  voltageChart.data.labels = labels;
  voltageChart.data.datasets[0].data = voltageData;
  voltageChart.update('none');

  // Update status
  updateStatus();
}

// Update status display
function updateStatus() {
  document.getElementById('dataPointCount').textContent = `${dataBuffer.length}/100`;

  if (dataBuffer.length > 0) {
    const lastData = dataBuffer[dataBuffer.length - 1];
    const lastTime = new Date(lastData.timestamp);
    document.getElementById('lastUpdate').textContent = lastTime.toLocaleTimeString();
  }
}

// Socket.io event handlers
socket.on('connect', () => {
  console.log('Connected to server');
  document.getElementById('connectionStatus').style.color = '#22c55e';
  document.getElementById('connectionStatusText').textContent = 'Connected';
  document.getElementById('connectionBanner').className = 'connection-banner connected';
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
  document.getElementById('connectionStatus').style.color = '#ef4444';
  document.getElementById('connectionStatusText').textContent = 'Disconnected';
  document.getElementById('connectionBanner').className = 'connection-banner disconnected';
  document.getElementById('connectionBanner').textContent = 'Disconnected from server';
});

socket.on('initial_data', (data) => {
  console.log('Received initial data:', data);
  dataBuffer = data;
  updateCharts();
});

socket.on('sensor_data', (payload) => {
  console.log('Received sensor data:', payload.data);
  dataBuffer = payload.buffer;
  updateCharts();
});

socket.on('connect_error', (error) => {
  console.error('Connection error:', error);
  document.getElementById('connectionBanner').className = 'connection-banner disconnected';
  document.getElementById('connectionBanner').textContent = 'Connection error: ' + error.message;
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeCharts();
  console.log('Charts initialized and waiting for data...');
});
