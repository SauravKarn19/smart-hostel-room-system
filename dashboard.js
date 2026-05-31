import { initializeApp } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-app.js";
import { getDatabase, ref, onValue, set } from "https://www.gstatic.com/firebasejs/12.7.0/firebase-database.js";

// ===== Firebase Config =====
const firebaseConfig = {
  apiKey: "AIzaSyA_z65J8idD_slOEqYghv5LPQJa4Bc6RJM",
  authDomain: "smart-hostel-system-a7a21.firebaseapp.com",
  databaseURL: "https://smart-hostel-system-a7a21-default-rtdb.firebaseio.com",
  projectId: "smart-hostel-system-a7a21",
  storageBucket: "smart-hostel-system-a7a21.firebasestorage.app",
  messagingSenderId: "66867139378",
  appId: "1:66867139378:web:df59ec79c059723f1d7d2b"
};

const app = initializeApp(firebaseConfig);
const database = getDatabase(app);

document.addEventListener('DOMContentLoaded', () => {

  // ==== Dark/Light Mode Toggle ====
  const toggle = document.getElementById('toggleDarkMode');
  const body = document.body;
  const emoji = document.querySelector('.mode-emoji');
  toggle.addEventListener('change', () => {
    body.classList.toggle('light-mode'); 
    emoji.classList.add('switching');
    setTimeout(() => {
      emoji.textContent = body.classList.contains('light-mode') ? '☀️' : '🌙';
      emoji.classList.remove('switching');
    }, 150);
  });

  // ==== Sidebar Elements ====
  const tempElem = document.querySelector('.sensor-item:nth-child(1)');
  const humElem = document.querySelector('.sensor-item:nth-child(2)');
  const aqiElem = document.querySelector('.sensor-item:nth-child(3)');

  // ==== Main Dashboard Elements ====
  const mainTemp = document.getElementById('mainTemp');
  const mainHum = document.getElementById('mainHum');
  const mainAQI = document.getElementById('mainAQI');

  // Default waiting messages
  tempElem.textContent = '🌡 Temp: Waiting…';
  humElem.textContent = '💧 Humidity: Waiting…';
  aqiElem.textContent = '🌬 AQI: Waiting…';
  if (mainTemp) mainTemp.textContent = '--°C';
  if (mainHum) mainHum.textContent = '--%';
  if (mainAQI) mainAQI.textContent = '--';
  document.querySelector('.update-time').textContent = 'Last Update: Waiting…';

  // ==== Chart.js Setup ====
  const tempChartCtx = document.getElementById('tempChart').getContext('2d');
  const humChartCtx = document.getElementById('humidityChart').getContext('2d');
  const aqiChartCtx = document.getElementById('aqiChart').getContext('2d');

  const createChart = (ctx, label, color, fillColor) => new Chart(ctx, {
    type: 'line',
    data: { labels: [], datasets: [{ label, data: [], borderColor: color, backgroundColor: fillColor, tension: 0.3, fill: true }] },
    options: { responsive: true, plugins: { legend: { display: false } }, scales: { y: { beginAtZero: false } } }
  });

  const tempChart = createChart(tempChartCtx, 'Temperature (°C)', '#ff6384', 'rgba(255,99,132,0.2)');
  const humChart = createChart(humChartCtx, 'Humidity (%)', '#36a2eb', 'rgba(54,162,235,0.2)');
  const aqiChart = createChart(aqiChartCtx, 'AQI', '#ffcd56', 'rgba(255,205,86,0.2)');

  // ===== Firebase Real-time Listener =====
  const sensorsRef = ref(database, '/Sensors');
  onValue(sensorsRef, (snapshot) => {
    const data = snapshot.val();
    if (!data) return;

    const { Temperature, Humidity, AQI } = data;

    // Use minute-only timestamp for charts
    const now = new Date();
    const nowLabel = `${now.getHours().toString().padStart(2,'0')}:${now.getMinutes().toString().padStart(2,'0')}`;

    // ---- Update sidebar ----
    tempElem.textContent = `🌡 Temp: ${Temperature?.toFixed(1) ?? '--'}°C`;
    humElem.textContent = `💧 Humidity: ${Humidity?.toFixed(0) ?? '--'}%`;
    aqiElem.textContent = `🌬 AQI: ${AQI ?? '--'}`;

    // ---- Update main dashboard ----
    if (mainTemp) mainTemp.textContent = `${Temperature?.toFixed(1) ?? '--'}°C`;
    if (mainHum) mainHum.textContent = `${Humidity?.toFixed(0) ?? '--'}%`;
    if (mainAQI) mainAQI.textContent = `${AQI ?? '--'}`;

    // ---- Update charts (rolling 60 minutes window) ----
    const updateChart = (chart, value) => {
      if (value === undefined || value === null) return;
      if (chart.data.labels.length >= 60) { // keep last 60 points
        chart.data.labels.shift();
        chart.data.datasets[0].data.shift();
      }
      chart.data.labels.push(nowLabel);
      chart.data.datasets[0].data.push(value);
      chart.update();
    };

    updateChart(tempChart, Temperature);
    updateChart(humChart, Humidity);
    updateChart(aqiChart, AQI);

    // ---- Last update ----
    document.querySelector('.update-time').textContent = `Last Update: ${nowLabel}`;
  });

  // ===== Device Control Buttons =====
  const lightsBtn = document.getElementById('lightsBtn');
  const lightsStatus = document.getElementById('lightsStatus');
  const fanBtn = document.getElementById('fanBtn');
  const fanStatus = document.getElementById('fanStatus');
  const alarmBtn = document.getElementById('alarmBtn');
  const alarmStatus = document.getElementById('alarmStatus');

  const toggleDevice = (statusElem, path, onText, offText) => {
    const newStatus = statusElem.textContent === onText ? offText : onText;
    statusElem.textContent = newStatus;
    set(ref(database, path), newStatus);
  };

  lightsBtn?.addEventListener('click', () => toggleDevice(lightsStatus, '/Devices/Lights', 'ON', 'OFF'));
  fanBtn?.addEventListener('click', () => toggleDevice(fanStatus, '/Devices/Fan', 'ON', 'OFF'));
  alarmBtn?.addEventListener('click', () => toggleDevice(alarmStatus, '/Devices/Alarm', 'ARMED', 'DISARMED'));

  // ===== Camera Feed from Firebase =====
  const cameraImg = document.querySelector('.camera-feed img');
  const cameraTimestamp = document.querySelector('.camera-feed + .timestamp') || document.querySelector('.timestamp');
  let lastImage = cameraImg.src; // keep last known image

  const cameraRef = ref(database, '/intrusion');
  onValue(cameraRef, (snapshot) => {
    const data = snapshot.val();
    if (!data || !data.image) return;

    // Update image if available
    if (data.image) {
      cameraImg.src = `data:image/jpeg;base64,${data.image}`;
      lastImage = cameraImg.src;
    } else {
      cameraImg.src = lastImage; // keep last image if ESP is offline
    }

    // Update timestamp
    const ts = data.timestamp ? new Date(data.timestamp).toLocaleTimeString() : 'Waiting...';
    if (cameraTimestamp) cameraTimestamp.textContent = `Last Snapshot: ${ts}`;
  });

});