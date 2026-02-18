// Socket.io connection
const socket = io();

// Chart instances
let ledChart, temperatureChart, humidityChart, touchChart;

// Data buffer
let dataBuffer = [];

// Chart configuration
const chartColors = {
  led: {
    border: '#E38E49',
    background: 'rgba(227, 142, 73, 0.08)',
    point: '#E38E49'
  },
  temperature: {
    border: '#1F509A',
    background: 'rgba(31, 80, 154, 0.08)',
    point: '#1F509A'
  },
  humidity: {
    border: '#D4EBF8',
    background: 'rgba(212, 235, 248, 0.3)',
    point: '#0A3981'
  },
  touch: {
    border: '#0A3981',
    background: 'rgba(10, 57, 129, 0.08)',
    point: '#0A3981'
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

  // Humidity Chart
  humidityChart = new Chart(document.getElementById('humidityChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Humidity',
        data: [],
        borderColor: chartColors.humidity.border,
        backgroundColor: chartColors.humidity.background,
        borderWidth: 2,
        pointBackgroundColor: chartColors.humidity.point,
        pointRadius: 4,
        pointHoverRadius: 6,
        tension: 0.4,
        fill: true
      }]
    },
    options: commonOptions
  });

  // Touch Value Chart
  touchChart = new Chart(document.getElementById('touchChart'), {
    type: 'line',
    data: {
      labels: [],
      datasets: [{
        label: 'Touch Value',
        data: [],
        borderColor: chartColors.touch.border,
        backgroundColor: chartColors.touch.background,
        borderWidth: 2,
        pointBackgroundColor: chartColors.touch.point,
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
  const ledData = dataBuffer.map(d => d.ledLogic);
  const temperatureData = dataBuffer.map(d => d.temperature);
  const humidityData = dataBuffer.map(d => d.humidity);
  const touchData = dataBuffer.map(d => d.touchValue);

  // Update LED chart
  ledChart.data.labels = labels;
  ledChart.data.datasets[0].data = ledData;
  ledChart.update('none');

  // Update Temperature chart
  temperatureChart.data.labels = labels;
  temperatureChart.data.datasets[0].data = temperatureData;
  temperatureChart.update('none');

  // Update Humidity chart
  humidityChart.data.labels = labels;
  humidityChart.data.datasets[0].data = humidityData;
  humidityChart.update('none');

  // Update Touch chart
  touchChart.data.labels = labels;
  touchChart.data.datasets[0].data = touchData;
  touchChart.update('none');

  // Update status
  updateStatus();
}

// Update status display
function updateStatus() {
  // Status display removed
}

// Socket.io event handlers
socket.on('connect', () => {
  console.log('Connected to server');
});

socket.on('disconnect', () => {
  console.log('Disconnected from server');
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
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
  initializeCharts();
  console.log('Charts initialized and waiting for data...');
});
