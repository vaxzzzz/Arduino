
  (function(){
    "use strict";

    const API_URL = "http://localhost:1880/leituras";
    let SENSOR_ID = "DHT22-PRO";
    let DEVICE_ID = "ARDU-MEGA";

    // Estado
    let historyData = [];
    let currentTemp = 0, currentHum = 0;
    let lastTimestamp = null;

    // Elementos DOM
    const tempDisplay = document.getElementById('tempDisplay');
    const humDisplay = document.getElementById('humDisplay');
    const tempMaxSpan = document.getElementById('tempMax');
    const tempMinSpan = document.getElementById('tempMin');
    const liveClock = document.getElementById('liveClock');
    const liveDate = document.getElementById('liveDate');
    const sensorLabel = document.getElementById('sensorLabel');
    const deviceLabel = document.getElementById('deviceLabel');
    const ultimaLeituraSpan = document.getElementById('ultimaLeitura');
    const historyBody = document.getElementById('historyBody');
    const tempCard = document.getElementById('tempCard');

    // Navegação
    const navDash = document.getElementById('navDash');
    const navHist = document.getElementById('navHist');
    const dashPage = document.getElementById('dashPage');
    const histPage = document.getElementById('histPage');

    // Helpers
    function formatDateTime(isoString) {
      const d = new Date(isoString);
      return d.toLocaleString('pt-BR');
    }

    function updateClock() {
      const now = new Date();
      liveClock.textContent = now.toLocaleTimeString('pt-BR', { hour12: false });
      liveDate.textContent = now.toLocaleDateString('pt-BR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    }

    function refreshUI() {
      tempDisplay.innerHTML = `${currentTemp.toFixed(1)}<span class="unit">°C</span>`;
      humDisplay.innerHTML = `${currentHum.toFixed(1)}<span class="unit">%</span>`;

    

      // Máx/Min
      if (historyData.length) {
        const temps = historyData.map(r => r.temperatura);
        tempMaxSpan.textContent = Math.max(...temps).toFixed(1);
        tempMinSpan.textContent = Math.min(...temps).toFixed(1);
      } else {
        tempMaxSpan.textContent = currentTemp.toFixed(1);
        tempMinSpan.textContent = currentTemp.toFixed(1);
      }

      sensorLabel.textContent = SENSOR_ID;
      deviceLabel.textContent = DEVICE_ID;

      if (lastTimestamp) {
        ultimaLeituraSpan.textContent = formatDateTime(lastTimestamp);
      }
    }

    function renderTable() {
      if (!historyData.length) {
        historyBody.innerHTML = `<tr><td colspan="5" style="text-align:center; padding:30px;">Nenhum dado ainda.</td></tr>`;
        return;
      }
      const sorted = [...historyData].sort((a,b) => new Date(b.dataHora) - new Date(a.dataHora));
      let html = '';
      sorted.forEach(r => {
        const sensor = r.idSensor || SENSOR_ID;
        const device = r.idDispositivo || DEVICE_ID;
        html += `<tr>
          <td><span class="badge">${sensor}</span></td>
          <td>${device}</td>
          <td class="temp-color">${r.temperatura.toFixed(1)} °C</td>
          <td class="hum-color">${r.umidade.toFixed(1)} %</td>
          <td>${formatDateTime(r.dataHora)}</td>
        </tr>`;
      });
      historyBody.innerHTML = html;
    }

    function processData(json) {
      if (!json || !json.length) return;
      historyData = json;
      const ultimo = json[json.length - 1];
      
      if (ultimo.idSensor) SENSOR_ID = ultimo.idSensor;
      if (ultimo.idDispositivo) DEVICE_ID = ultimo.idDispositivo;
      
      currentTemp = ultimo.temperatura;
      currentHum = ultimo.umidade;
      lastTimestamp = ultimo.dataHora;

      refreshUI();
      renderTable();
    }

    async function fetchData() {
      try {
        const res = await fetch(API_URL);
        if (!res.ok) throw new Error(`Erro ${res.status}`);
        const json = await res.json();
        processData(json);
      } catch (err) {
        console.warn("Falha ao buscar:", err);
      }
    }

    function setPage(page) {
      if (page === 'dash') {
        dashPage.classList.add('active');
        histPage.classList.remove('active');
        navDash.classList.add('active');
        navHist.classList.remove('active');
      } else {
        histPage.classList.add('active');
        dashPage.classList.remove('active');
        navHist.classList.add('active');
        navDash.classList.remove('active');
        renderTable();
      }
    }

    // Init
    async function init() {
      updateClock();
      setInterval(updateClock, 1000);
      await fetchData();
      setInterval(fetchData, 2000);

      navDash.addEventListener('click', () => setPage('dash'));
      navHist.addEventListener('click', () => setPage('hist'));
      document.getElementById('refreshBtn').addEventListener('click', fetchData);
      document.getElementById('refreshTableBtn').addEventListener('click', () => {
        fetchData();
        setPage('hist');
      });
    }

    init();
  })();