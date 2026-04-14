// ========== VARIÁVEIS GLOBAIS DO SISTEMA DE CÁLCULO ==========
let patrimonioChart = null;
let miniDolarChart = null;
const BACKEND_URL = "http://localhost:8000/api/v1/calculations";

// ========== FUNÇÕES DO SISTEMA DE CÁLCULO ==========
function formatarData(data) {
  const d = new Date(data);
  return d.toLocaleDateString("pt-BR");
}

function carregarRegistrosPatrimonio() {
  const registros = JSON.parse(localStorage.getItem("patrimonio")) || [];
  return registros.map(r => ({
    data: r.data || "",
    saldo: r.saldo || 0,
    ganhos: r.ganhos || 0,
    perdas: r.perdas || 0,
    tipo: r.tipo || "real"
  }));
}

function renderizarTabelaPatrimonio() {
  const registros = carregarRegistrosPatrimonio();
  const tbody = document.getElementById("tabelaRegistros");
  if (!tbody) return;
  tbody.inner "";

  const tipoAtual = window.currentPatrimonioTab || "real";
  const registrosFiltrados = registros.filter(r => r.tipo === tipoAtual);

  registrosFiltrados.forEach((registro, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td class="px-4 py-3 whitespace-nowrap">${formatarData(registro.data)}</td>
      <td class="px-4 py-3 whitespace-nowrap">
        <span class="px-2 py-1 text-xs rounded-full ${registro.tipo === 'real' ? 'bg-green-100 text-green-800' : 'bg-purple-100 text-purple-800'}">
          ${registro.tipo === 'real' ? 'Real' : 'Simulador'}
        </span>
      </td>
      <td class="px-4 py-3 whitespace-nowrap">R$ ${registro.saldo.toFixed(2)}</td>
      <td class="px-4 py-3 whitespace-nowrap text-green-600">+R$ ${registro.ganhos.toFixed(2)}</td>
      <td class="px-4 py-3 whitespace-nowrap text-red-600">-R$ ${registro.perdas.toFixed(2)}</td>
      <td class="px-4 py-3 whitespace-nowrap">
        <button onclick="removerRegistroPatrimonio(${registros.indexOf(registro)})" class="text-red-600 hover:text-red-900">
          <i data-feather="trash-2" class="w-4 h-4"></i>
        </button>
      </td>
    `;
    tbody.appendChild(tr);
  });
  if (typeof feather !== "undefined") feather.replace();
}

window.removerRegistroPatrimonio = function (index) {
  let registros = carregarRegistrosPatrimonio();
  registros.splice(index, 1);
  localStorage.setItem("patrimonio", JSON.stringify(registros));
  renderizarTabelaPatrimonio();
  atualizarGraficoPatrimonio();
};

function atualizarGraficoPatrimonio() {
  const registros = carregarRegistrosPatrimonio();
  const ctx = document.getElementById("graficoPatrimonio");
  if (!ctx) return;
  const canvasCtx = ctx.getContext("2d");

  if (patrimonioChart) patrimonioChart.destroy();

  registros.sort((a, b) => new Date(a.data) - new Date(b.data));

  const datas = registros.map((r) => formatarData(r.data));
  const saldos = registros.map((r) => r.saldo);
  const ganhos = registros.map((r) => r.ganhos);
  const perdas = registros.map((r) => r.perdas);

  patrimonioChart = new Chart(canvasCtx, {
    type: "line",
    data: {
      labels: datas,
      datasets: [
        {
          label: "Saldo Total (R$)",
          data: saldos,
          borderColor: "rgb(59, 130, 246)",
          backgroundColor: "rgba(59, 130, 246, 0.1)",
          fill: true,
          tension: 0.4,
          yAxisID: "y",
        },
        {
          label: "Ganhos Diários (R$)",
          data: ganhos,
          borderColor: "rgb(16, 185, 129)",
          backgroundColor: "rgba(16, 185, 129, 0.1)",
          fill: false,
          tension: 0.4,
          yAxisID: "y1",
        },
        {
          label: "Perdas Diárias (R$)",
          data: perdas,
          borderColor: "rgb(239, 68, 68)",
          backgroundColor: "rgba(239, 68, 68, 0.1)",
          fill: false,
          tension: 0.4,
          yAxisID: "y1",
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: {
          type: "linear",
          display: true,
          position: "left",
          title: { display: true, text: "Saldo Total (R$)" },
        },
        y1: {
          type: "linear",
          display: true,
          position: "right",
          title: { display: true, text: "Ganhos/Perdas Diários (R$)" },
          grid: { drawOnChartArea: false },
        },
      },
      plugins: {
        tooltip: {
          callbacks: {
            label: function (context) {
              let label = context.dataset.label || "";
              if (label) label += ": ";
              if (context.parsed.y !== null) {
                label += new Intl.NumberFormat("pt-BR", {
                  style: "currency",
                  currency: "BRL",
                }).format(context.parsed.y);
              }
              return label;
            },
          },
        },
      },
    },
  });
}

function adicionarRegistroPatrimonio() {
  const data = document.getElementById("dataRegistro")?.value;
  const saldo = parseFloat(document.getElementById("saldo")?.value);
  const ganhos = parseFloat(document.getElementById("ganhos")?.value);
  const perdas = parseFloat(document.getElementById("perdas")?.value);
  const tipo = document.getElementById("tipoConta")?.value || "real";

  if (!data || isNaN(saldo) || isNaN(ganhos) || isNaN(perdas)) {
    alert("Preencha todos os campos corretamente.");
    return;
  }

  let registros = carregarRegistrosPatrimonio();
  registros.push({ data, saldo, ganhos, perdas, tipo });
  registros.sort((a, b) => new Date(a.data) - new Date(b.data));
  localStorage.setItem("patrimonio", JSON.stringify(registros));

  if (document.getElementById("formPatrimonio"))
    document.getElementById("formPatrimonio").reset();
  renderizarTabelaPatrimonio();
  atualizarGraficoPatrimonio();
  alert("Registro adicionado com sucesso!");
}

function atualizarGrafico(abertura, justissimo, maxima, minima) {
  const ctx = document.getElementById("graficoMiniDolar");
  if (!ctx) return;
  if (miniDolarChart) miniDolarChart.destroy();

  miniDolarChart = new Chart(ctx, {
    type: "bar",
    data: {
      labels: ["Abertura", "Justíssimo", "Máxima", "Mínima"],
      datasets: [
        {
          data: [abertura, justissimo, maxima, minima],
          backgroundColor: [
            "rgba(59, 130, 246, 0.7)",
            "rgba(16, 185, 129, 0.7)",
            "rgba(239, 68, 68, 0.7)",
            "rgba(245, 158, 11, 0.7)",
          ],
          borderColor: [
            "rgba(59, 130, 246, 1)",
            "rgba(16, 185, 129, 1)",
            "rgba(239, 68, 68, 1)",
            "rgba(245, 158, 11, 1)",
          ],
          borderWidth: 1,
        },
      ],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        y: { beginAtZero: false, title: { display: true, text: "Valor" } },
      },
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: function (context) {
              return context.parsed.y.toFixed(2);
            },
          },
        },
      },
    },
  });
}

function calcularResultados() {
  const fechamentoMiniDolar =
    parseFloat(document.getElementById("fechamentoMiniDolar")?.value) || 0;
  const fechamentoMiniIndice =
    parseFloat(document.getElementById("fechamentoMiniIndice")?.value) || 0;
  const dxPercent =
    parseFloat(document.getElementById("dxPercent")?.value) || 0;
  const sp500Percent =
    parseFloat(document.getElementById("sp500Percent")?.value) || 0;
  const arbitrado =
    parseFloat(document.getElementById("arbitrado")?.value) || 0;
  const frp0 = parseFloat(document.getElementById("frp0")?.value) || 0;
  const cupomParidade =
    parseFloat(document.getElementById("cupomParidade")?.value) || 0;
  const vixAnual = parseFloat(document.getElementById("vixAnual")?.value) || 0;
  const oc1Fechamento =
    parseFloat(document.getElementById("oc1Fechamento")?.value) || 0;
  const oc1Minima =
    parseFloat(document.getElementById("oc1Minima")?.value) || 0;
  const oc1Media = parseFloat(document.getElementById("oc1Media")?.value) || 0;
  const oc1Maxima =
    parseFloat(document.getElementById("oc1Maxima")?.value) || 0;
  const casado = parseFloat(document.getElementById("casado")?.value) || 0;

  const aberturaMiniIndice = fechamentoMiniIndice * (1 + sp500Percent / 100);
  const aberturaMiniDolar = fechamentoMiniDolar * (1 + dxPercent / 100);
  const justissimo = arbitrado + frp0;
  const cupomSujo = cupomParidade + frp0;
  const referenciaDelta =
    Math.abs(justissimo - aberturaMiniDolar) <
    Math.abs(cupomSujo - aberturaMiniDolar)
      ? justissimo
      : cupomSujo;
  const volatilidadeDiaria = vixAnual / Math.sqrt(252);
  const fatorVolatilidade = 1.8;
  const maximaDolar =
    aberturaMiniDolar + volatilidadeDiaria * fatorVolatilidade;
  const minimaDolar =
    aberturaMiniDolar - volatilidadeDiaria * fatorVolatilidade;
  const primeiraMaximaIndice =
    aberturaMiniIndice * (1 + volatilidadeDiaria / 100);
  const primeiraMinimaIndice =
    aberturaMiniIndice * (1 - volatilidadeDiaria / 100);
  const segundaMaximaIndice =
    aberturaMiniIndice * (1 + (volatilidadeDiaria * fatorVolatilidade) / 100);
  const segundaMinimaIndice =
    aberturaMiniIndice * (1 - (volatilidadeDiaria * fatorVolatilidade) / 100);
  const oc1FechamentoAjustado = oc1Fechamento + casado;
  const oc1MinimaAjustada = oc1Minima + casado;
  const oc1MediaAjustada = oc1Media + casado;
  const oc1MaximaAjustada = oc1Maxima + casado;
  const deltas = [0.36, 0.54, 0.72, 0.9, 1.0, 1.25];

  const elementos = {
    aberturaMiniDolar: document.getElementById("aberturaMiniDolar"),
    aberturaMiniIndice: document.getElementById("aberturaMiniIndice"),
    justissimo: document.getElementById("justissimo"),
    cupomSujo: document.getElementById("cupomSujo"),
    referenciaDelta: document.getElementById("referenciaDelta"),
    volatilidadeDiaria: document.getElementById("volatilidadeDiaria"),
    primeiraMaximaIndice: document.getElementById("primeiraMaximaIndice"),
    primeiraMinimaIndice: document.getElementById("primeiraMinimaIndice"),
    segundaMaximaIndice: document.getElementById("segundaMaximaIndice"),
    segundaMinimaIndice: document.getElementById("segundaMinimaIndice"),
    oc1FechamentoAjustado: document.getElementById("oc1FechamentoAjustado"),
    oc1MinimaAjustada: document.getElementById("oc1MinimaAjustada"),
    oc1MediaAjustada: document.getElementById("oc1MediaAjustada"),
    oc1MaximaAjustada: document.getElementById("oc1MaximaAjustada"),
  };

  if (elementos.aberturaMiniDolar)
    elementos.aberturaMiniDolar.textContent = aberturaMiniDolar.toFixed(2);
  if (elementos.aberturaMiniIndice)
    elementos.aberturaMiniIndice.textContent = aberturaMiniIndice.toFixed(2);
  if (elementos.justissimo)
    elementos.justissimo.textContent = justissimo.toFixed(2);
  if (elementos.cupomSujo)
    elementos.cupomSujo.textContent = cupomSujo.toFixed(2);
  if (elementos.referenciaDelta)
    elementos.referenciaDelta.textContent = referenciaDelta.toFixed(2);
  if (elementos.volatilidadeDiaria)
    elementos.volatilidadeDiaria.textContent = volatilidadeDiaria.toFixed(4);
  if (elementos.primeiraMaximaIndice)
    elementos.primeiraMaximaIndice.textContent =
      primeiraMaximaIndice.toFixed(2);
  if (elementos.primeiraMinimaIndice)
    elementos.primeiraMinimaIndice.textContent =
      primeiraMinimaIndice.toFixed(2);
  if (elementos.segundaMaximaIndice)
    elementos.segundaMaximaIndice.textContent = segundaMaximaIndice.toFixed(2);
  if (elementos.segundaMinimaIndice)
    elementos.segundaMinimaIndice.textContent = segundaMinimaIndice.toFixed(2);
  if (elementos.oc1FechamentoAjustado)
    elementos.oc1FechamentoAjustado.textContent =
      oc1FechamentoAjustado.toFixed(2);
  if (elementos.oc1MinimaAjustada)
    elementos.oc1MinimaAjustada.textContent = oc1MinimaAjustada.toFixed(2);
  if (elementos.oc1MediaAjustada)
    elementos.oc1MediaAjustada.textContent = oc1MediaAjustada.toFixed(2);
  if (elementos.oc1MaximaAjustada)
    elementos.oc1MaximaAjustada.textContent = oc1MaximaAjustada.toFixed(2);

  deltas.forEach((delta, index) => {
    const posElem = document.getElementById(`deltaPositivo${index + 1}`);
    const negElem = document.getElementById(`deltaNegativo${index + 1}`);
    if (posElem)
      posElem.textContent = (referenciaDelta * (1 + delta / 100)).toFixed(2);
    if (negElem)
      negElem.textContent = (referenciaDelta * (1 - delta / 100)).toFixed(2);
  });

  atualizarGrafico(aberturaMiniDolar, justissimo, maximaDolar, minimaDolar);

  const abaCalculos = document.querySelector('[data-tab="calculos"]');
  const conteudoCalculos = document.getElementById("calculos");
  if (abaCalculos && conteudoCalculos) {
    document
      .querySelectorAll(".sub-tab")
      .forEach((t) => t.classList.remove("active"));
    document
      .querySelectorAll(".sub-tab-content")
      .forEach((c) => c.classList.remove("active"));
    abaCalculos.classList.add("active");
    conteudoCalculos.classList.add("active");
  }
}

window.openAllSources = function () {
  const sources = [
    "https://br.investing.com/economic-calendar/",
    "https://tradingeconomics.com/calendar",
    "https://br.investing.com/portfolio/?portfolioID=ODsyZmM1NG03YjoxMGViYQ%3D%3D",
    "https://br.tradingview.com/symbols/USDBRL/",
    "https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/consultas/mercado-de-derivativos/indicadores/indicadores-financeiros/",
    "https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/cambio/retroativo/retroativos/",
    "https://www.google.com/finance/?hl=pt",
    "https://www.cnbc.com/pre-markets/",
    "https://www.financialjuice.com/home",
  ];
  sources.forEach((source) => {
    window.open(source, "_blank");
  });
  alert("Todas as fontes estão sendo abertas em abas paralelas.");
};

async function autoColetarDados() {
  const btn = event.target.closest("button");
  const originalHTML = btn.innerHTML;
  btn.innerHTML = `<i data-feather="loader" class="mr-2 animate-spin"></i> NITA coletando dados...`;
  btn.disabled = true;
  if (typeof feather !== "undefined") feather.replace();

  try {
    const res = await fetch(
      "http://localhost:8000/api/v1/calculos/auto-coletar",
    );
    const data = await res.json();

    if (data.dados_oc1 && data.dados_oc1.fechamento) {
      const oc1 = data.dados_oc1;
      if (document.getElementById("oc1Fechamento"))
        document.getElementById("oc1Fechamento").value =
          oc1.fechamento.toFixed(2);
      if (document.getElementById("oc1Minima"))
        document.getElementById("oc1Minima").value = oc1.minima.toFixed(2);
      if (document.getElementById("oc1Media"))
        document.getElementById("oc1Media").value = oc1.media.toFixed(2);
      if (document.getElementById("oc1Maxima"))
        document.getElementById("oc1Maxima").value = oc1.maxima.toFixed(2);
    }

    if (data.dados_externos) {
      const ext = data.dados_externos;
      if (ext.arbitrado && document.getElementById("arbitrado"))
        document.getElementById("arbitrado").value = parseFloat(
          ext.arbitrado,
        ).toFixed(2);
      if (ext.frp0 && document.getElementById("frp0"))
        document.getElementById("frp0").value = parseFloat(ext.frp0).toFixed(2);
      if (ext.cupom_limpo && document.getElementById("cupomParidade"))
        document.getElementById("cupomParidade").value = parseFloat(
          ext.cupom_limpo,
        ).toFixed(2);
    }

    if (data.erros && data.erros.length > 0) {
      alert("Coleta parcial. Erros:\n" + data.erros.join("\n"));
    } else {
      alert("Dados coletados com sucesso pela NITA (Moondream Vision)!");
    }

    calcularResultados();
  } catch (err) {
    console.error("Erro auto-coleta:", err);
    alert("Erro ao conectar com backend para auto-coleta.");
  } finally {
    btn.innerHTML = originalHTML;
    btn.disabled = false;
    if (typeof feather !== "undefined") feather.replace();
  }
}

async function registrarOperacaoNITA(
  simbolo,
  direcao,
  quantidade,
  precoEntrada,
  precoSaida,
  tipo = "real",
) {
  try {
    const res = await fetch(
      "http://localhost:8000/api/v1/patrimonio/operacao",
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          simbolo,
          direcao,
          quantidade,
          preco_entrada: precoEntrada,
          preco_saida: precoSaida,
          tipo,
          estrategia: "NITA Vision",
        }),
      },
    );
    const data = await res.json();
    if (data.sucesso) {
      console.log(
        `[NITA] Operação registrada: ${simbolo} ${direcao} x${quantidade} -> resultado: ${data.operacao.resultado}`,
      );
    } else {
      console.error("[NITA] Erro ao registrar operação:", data.erro);
    }
    return data;
  } catch (err) {
    console.error("[NITA] Erro ao registrar operação:", err);
    return { sucesso: false, erro: err.message };
  }
}

async function fetchFromBackend(field) {
  const fieldMapping = {
    fechamentoMiniDolar: data.calculos?.fechamento_utilizado,
    fechamentoMiniIndice: data.fechamento_indice_anterior,
    frp0: data.frp0_plataforma,
    cupomParidade: data.cupom_limpo,
    casado: data.ptax_plataforma,
    dxPercent: data.dx,
    sp500Percent: data.sp500_futuro,
    spotMiniDolar: data.usdbrl_spot,
    arbitrado: data.usdbrl_arbitrado,
    vixAnual: data.vix_futuro,
  };
  Object.entries(fieldMapping).forEach(([fieldId, value]) => {
    if (value && value !== "0.0") {
      const element = document.getElementById(fieldId);
      if (element) element.value = parseFloat(value).toFixed(2);
    }
  });
}

async function fetchFromBackend(field) {
  const button = event.target;
  const originalText = button.innerHTML;
  button.innerHTML = `<span class="loading-spinner"></span> Buscando...`;
  button.disabled = true;
  try {
    const response = await fetch(`${BACKEND_URL}/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usar_plataforma: true }),
    });
    const data = await response.json();
    if (data.success) {
      setTimeout(async () => {
        const dataResponse = await fetch(`${BACKEND_URL}/data`);
        const marketData = await dataResponse.json();
        if (marketData.success) {
          fillFormWithBackendData(marketData.data);
          alert("Dados atualizados com sucesso!");
        }
      }, 3000);
    } else {
      alert("Erro ao buscar dados: " + (data.error || "Erro desconhecido"));
    }
  } catch (error) {
    console.error("Erro:", error);
    alert(
      "Erro ao conectar com o servidor. Verifique se o backend está rodando em http://localhost:8000",
    );
  } finally {
    button.innerHTML = originalText;
    button.disabled = false;
  }
}

async function fetchAllFromBackend() {
  const button = event.target;
  const originalText = button.innerHTML;
  button.innerHTML = `<span class="loading-spinner"></span> Buscando...`;
  button.disabled = true;
  try {
    const response = await fetch(`${BACKEND_URL}/collect`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usar_plataforma: true }),
    });
    const data = await response.json();
    if (data.success) {
      setTimeout(async () => {
        const dataResponse = await fetch(`${BACKEND_URL}/data`);
        const marketData = await dataResponse.json();
        if (marketData.success) {
          fillFormWithBackendData(marketData.data);
          alert("Todos os dados atualizados!");
        }
      }, 5000);
    } else {
      alert("Erro na coleta: " + (data.error || "Erro desconhecido"));
    }
  } catch (error) {
    console.error("Erro:", error);
    alert(
      "Erro ao conectar com o servidor. Verifique se o backend está rodando em http://localhost:8000",
    );
  } finally {
    button.innerHTML = originalText;
    button.disabled = false;
  }
}

function getCalculationsHTML() {
  return `
            <div class="calculos-container">
                <div class="container mx-auto px-4 py-8">
                    <header class="bg-gradient-to-r from-blue-800 to-blue-600 text-white rounded-xl p-6 mb-8 shadow-lg header">
                        <div class="flex justify-between items-center">
                            <div><h1 class="text-3xl font-bold">Sistema de Cálculo para Mercado Financeiro</h1><p class="opacity-90 mt-2">Cálculos automáticos com integração de fontes de dados</p></div>
                            <div class="flex gap-4">
                                <button id="themeNormalCalc" class="theme-toggle bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded-md transition"><i data-feather="sun" class="mr-2"></i> Tema Normal</button>
                                <button id="themeToggleCalc" class="theme-toggle bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition"><i data-feather="moon" class="mr-2"></i> Tema Futurista 1</button>
                                <button id="themeToggle2Calc" class="theme-toggle bg-pink-600 hover:bg-pink-700 text-white font-bold py-2 px-4 rounded-md transition"><i data-feather="star" class="mr-2"></i> Tema Futurista 2</button>
                            </div>
                        </div>
                    </header>
                    <div class="flex flex-wrap bg-white rounded-xl shadow-md overflow-hidden mb-8 card">
                        <div class="sub-tab active px-6 py-4 cursor-pointer font-medium text-center flex-1" data-tab="entrada"><i data-feather="edit-3" class="inline mr-2"></i> Entrada de Dados</div>
                        <div class="sub-tab px-6 py-4 cursor-pointer font-medium text-center flex-1" data-tab="calculos"><i data-feather="cpu" class="inline mr-2"></i> Cálculos Automáticos</div>
                        <div class="sub-tab px-6 py-4 cursor-pointer font-medium text-center flex-1" data-tab="resultados"><i data-feather="bar-chart-2" class="inline mr-2"></i> Resultados</div>
                        <div class="sub-tab px-6 py-4 cursor-pointer font-medium text-center flex-1" data-tab="patrimonio"><i data-feather="trending-up" class="inline mr-2"></i> Evolução Patrimonial</div>
                        <div class="sub-tab px-6 py-4 cursor-pointer font-medium text-center flex-1" data-tab="fontes"><i data-feather="link" class="inline mr-2"></i> Fontes de Dados</div>
                    </div>
                    <div class="sub-tab-content active" id="entrada">${getEntradaHTML()}</div>
                    <div class="sub-tab-content" id="calculos">${getCalculosHTML()}</div>
                    <div class="sub-tab-content" id="resultados">${getResultadosHTML()}</div>
                    <div class="sub-tab-content" id="patrimonio">${getPatrimonioHTML()}</div>
                    <div class="sub-tab-content" id="fontes">${getFontesHTML()}</div>
                </div>
            </div>`;
}

function getEntradaHTML() {
  return `<div class="bg-white rounded-xl shadow-md p-6 mb-8 card"><h2 class="text-2xl font-bold text-blue-800 mb-4 flex items-center"><i data-feather="edit-3" class="mr-2"></i> Entrada de Dados Diários</h2><p class="text-gray-600 mb-6">Insira os valores obtidos das fontes para gerar os cálculos automáticos.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"><div class="bg-gray-50 rounded-lg p-5 input-highlight card"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="database" class="mr-2"></i> Dados B3</h3><div class="space-y-4"><div><label for="fechamentoMiniDolar" class="block text-sm font-medium text-gray-700 mb-1">Fechamento Anterior Mini Dólar</label><div class="flex"><input type="number" id="fechamentoMiniDolar" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5432.50" value="5432.50"><button onclick="fetchFromBackend('fechamentoMiniDolar')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="fechamentoMiniIndice" class="block text-sm font-medium text-gray-700 mb-1">Fechamento Anterior Mini Índice</label><div class="flex"><input type="number" id="fechamentoMiniIndice" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 12345.00" value="12345.00"><button onclick="fetchFromBackend('fechamentoMiniIndice')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="frp0" class="block text-sm font-medium text-gray-700 mb-1">FRP0</label><div class="flex"><input type="number" id="frp0" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 15.30" value="15.30"><button onclick="fetchFromBackend('frp0')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="cupomParidade" class="block text-sm font-medium text-gray-700 mb-1">Cupom Limpo / Paridade Global</label><div class="flex"><input type="number" id="cupomParidade" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5.42" value="5.42"><button onclick="fetchFromBackend('cupomParidade')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="casado" class="block text-sm font-medium text-gray-700 mb-1">Casado</label><div class="flex"><input type="number" id="casado" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 12.75" value="12.75"><button onclick="fetchFromBackend('casado')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div></div></div><div class="bg-gray-50 rounded-lg p-5 input-highlight card"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="globe" class="mr-2"></i> Dados Externos</h3><div class="space-y-4"><div><label for="dxPercent" class="block text-sm font-medium text-gray-700 mb-1">DX (%)</label><div class="flex"><input type="number" id="dxPercent" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 0.35" value="0.35"><button onclick="fetchFromBackend('dxPercent')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="sp500Percent" class="block text-sm font-medium text-gray-700 mb-1">S&P 500 Futuro (%)</label><div class="flex"><input type="number" id="sp500Percent" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: -0.25" value="-0.25"><button onclick="fetchFromBackend('sp500Percent')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="spotMiniDolar" class="block text-sm font-medium text-gray-700 mb-1">Spot Mini Dólar</label><div class="flex"><input type="number" id="spotMiniDolar" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5420.00" value="5420.00"><button onclick="fetchFromBackend('spotMiniDolar')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="arbitrado" class="block text-sm font-medium text-gray-700 mb-1">Arbitrado</label><div class="flex"><input type="number" id="arbitrado" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5435.00" value="5435.00"><button onclick="fetchFromBackend('arbitrado')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="vixAnual" class="block text-sm font-medium text-gray-700 mb-1">VIX Anual</label><div class="flex"><input type="number" id="vixAnual" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 18.50" value="18.50"><button onclick="fetchFromBackend('vixAnual')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div></div></div><div class="bg-gray-50 rounded-lg p-5 input-highlight card"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="refresh-cw" class="mr-2"></i> Dados OC1 (Retroativos)</h3><div class="space-y-4"><div><label for="oc1Fechamento" class="block text-sm font-medium text-gray-700 mb-1">OC1 Fechamento</label><div class="flex"><input type="number" id="oc1Fechamento" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5435.00" value="5435.00"><button onclick="fetchFromBackend('oc1Fechamento')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="oc1Minima" class="block text-sm font-medium text-gray-700 mb-1">OC1 Mínima</label><div class="flex"><input type="number" id="oc1Minima" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5410.00" value="5410.00"><button onclick="fetchFromBackend('oc1Minima')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="oc1Media" class="block text-sm font-medium text-gray-700 mb-1">OC1 Média</label><div class="flex"><input type="number" id="oc1Media" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5425.00" value="5425.00"><button onclick="fetchFromBackend('oc1Media')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><div><label for="oc1Maxima" class="block text-sm font-medium text-gray-700 mb-1">OC1 Máxima</label><div class="flex"><input type="number" id="oc1Maxima" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500" placeholder="Ex: 5450.00" value="5450.00"><button onclick="fetchFromBackend('oc1Maxima')" class="ml-2 bg-blue-600 text-white px-3 rounded-md hover:bg-blue-700 transition"><i data-feather="refresh-cw" class="w-4 h-4"></i></button></div></div><button id="calcularBtn" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center pulse"><i data-feather="calculator" class="mr-2"></i> Calcular Resultados</button><button onclick="fetchAllFromBackend()" class="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center"><i data-feather="download" class="mr-2"></i> Buscar Dados do Backend</button><button onclick="autoColetarDados()" class="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-4 rounded-md transition duration-300 flex items-center justify-center"><i data-feather="eye" class="mr-2"></i> NITA Auto-Coletar (Moondream)</button></div></div></div></div>`;
}

function getCalculosHTML() {
  return `<div class="bg-white rounded-xl shadow-md p-6 mb-8 card"><h2 class="text-2xl font-bold text-blue-800 mb-4 flex items-center"><i data-feather="cpu" class="mr-2"></i> Cálculos Automáticos</h2><p class="text-gray-600 mb-6">Estes valores são calculados automaticamente com base nos dados inseridos.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6"><div class="result-card bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="dollar-sign" class="mr-2"></i> Mini Dólar</h3><div class="grid grid-cols-2 gap-3"><div class="bg-blue-50 p-3 rounded-lg"><p class="text-xs text-blue-600">Abertura</p><p class="text-lg font-bold text-blue-800" id="aberturaMiniDolar">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Justíssimo</p><p class="text-lg font-bold text-green-800" id="justissimo">-</p></div><div class="bg-purple-50 p-3 rounded-lg"><p class="text-xs text-purple-600">Cupom Sujo</p><p class="text-lg font-bold text-purple-800" id="cupomSujo">-</p></div></div></div><div class="result-card bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="trending-up" class="mr-2"></i> Mini Índice</h3><div class="grid grid-cols-1 gap-3"><div class="bg-blue-50 p-3 rounded-lg"><p class="text-xs text-blue-600">Abertura</p><p class="text-lg font-bold text-blue-800" id="aberturaMiniIndice">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">1ª Máxima</p><p class="text-lg font-bold text-green-800" id="primeiraMaximaIndice">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">1ª Mínima</p><p class="text-lg font-bold text-red-800" id="primeiraMinimaIndice">-</p></div><div class="bg-yellow-50 p-3 rounded-lg"><p class="text-xs text-yellow-600">2ª Máxima</p><p class="text-lg font-bold text-yellow-800" id="segundaMaximaIndice">-</p></div><div class="bg-purple-50 p-3 rounded-lg"><p class="text-xs text-purple-600">2ª Mínima</p><p class="text-lg font-bold text-purple-800" id="segundaMinimaIndice">-</p></div></div></div><div class="result-card bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="target" class="mr-2"></i> Referência</h3><div class="grid grid-cols-2 gap-3"><div class="bg-purple-50 p-3 rounded-lg"><p class="text-xs text-purple-600">Referência Delta</p><p class="text-lg font-bold text-purple-800" id="referenciaDelta">-</p></div><div class="bg-yellow-50 p-3 rounded-lg"><p class="text-xs text-yellow-600">Volatilidade Diária</p><p class="text-lg font-bold text-yellow-800" id="volatilidadeDiaria">-</p></div></div></div><div class="result-card bg-white border border-gray-200 rounded-lg p-5 shadow-sm hover:shadow-md"><h3 class="font-bold text-blue-700 mb-4 flex items-center"><i data-feather="repeat" class="mr-2"></i> OC1 Ajustado</h3><div class="grid grid-cols-2 gap-3"><div class="bg-blue-50 p-3 rounded-lg"><p class="text-xs text-blue-600">Fechamento Ajustado</p><p class="text-lg font-bold text-blue-800" id="oc1FechamentoAjustado">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Mínima Ajustada</p><p class="text-lg font-bold text-green-800" id="oc1MinimaAjustada">-</p></div><div class="bg-yellow-50 p-3 rounded-lg"><p class="text-xs text-yellow-600">Média Ajustada</p><p class="text-lg font-bold text-yellow-800" id="oc1MediaAjustada">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Máxima Ajustada</p><p class="text-lg font-bold text-red-800" id="oc1MaximaAjustada">-</p></div></div></div></div></div>`;
}

function getResultadosHTML() {
  return `<div class="bg-white rounded-xl shadow-md p-6 mb-8 card"><h2 class="text-2xl font-bold text-blue-800 mb-4 flex items-center"><i data-feather="bar-chart-2" class="mr-2"></i> Resultados e Gráficos</h2><p class="text-gray-600 mb-6">Visualização gráfica dos resultados calculados.</p><div class="grid grid-cols-1 lg:grid-cols-2 gap-8"><div class="bg-white border border-gray-200 rounded-lg p-5 shadow-sm"><h3 class="font-bold text-blue-700 mb-4">Mini Dólar - Níveis de Suporte e Resistência</h3><div class="h-64"><canvas id="graficoMiniDolar"></canvas></div><div class="flex flex-wrap justify-center gap-4 mt-4"><div class="flex items-center"><div class="w-3 h-3 bg-blue-500 rounded-full mr-2"></div><span class="text-xs">Abertura</span></div><div class="flex items-center"><div class="w-3 h-3 bg-green-500 rounded-full mr-2"></div><span class="text-xs">Justíssimo</span></div><div class="flex items-center"><div class="w-3 h-3 bg-red-500 rounded-full mr-2"></div><span class="text-xs">Máxima</span></div><div class="flex items-center"><div class="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div><span class="text-xs">Mínima</span></div></div></div><div class="bg-white border border-gray-200 rounded-lg p-5 shadow-sm"><h3 class="font-bold text-blue-700 mb-4">Deltas Positivos e Negativos</h3><div class="grid grid-cols-2 md:grid-cols-3 gap-3"><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Delta +0.36%</p><p class="text-sm font-bold text-green-800" id="deltaPositivo1">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Delta +0.54%</p><p class="text-sm font-bold text-green-800" id="deltaPositivo2">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Delta +0.72%</p><p class="text-sm font-bold text-green-800" id="deltaPositivo3">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Delta +0.90%</p><p class="text-sm font-bold text-green-800" id="deltaPositivo4">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Delta +1.0%</p><p class="text-lg font-bold text-green-800" id="deltaPositivo5">-</p></div><div class="bg-green-50 p-3 rounded-lg"><p class="text-xs text-green-600">Delta +1.25%</p><p class="text-lg font-bold text-green-800" id="deltaPositivo6">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Delta -0.36%</p><p class="text-sm font-bold text-red-800" id="deltaNegativo1">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Delta -0.54%</p><p class="text-sm font-bold text-red-800" id="deltaNegativo2">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Delta -0.72%</p><p class="text-sm font-bold text-red-800" id="deltaNegativo3">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Delta -0.90%</p><p class="text-sm font-bold text-red-800" id="deltaNegativo4">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Delta -1.0%</p><p class="text-lg font-bold text-red-800" id="deltaNegativo5">-</p></div><div class="bg-red-50 p-3 rounded-lg"><p class="text-xs text-red-600">Delta -1.25%</p><p class="text-lg font-bold text-red-800" id="deltaNegativo6">-</p></div></div></div></div></div>`;
}

function getPatrimonioHTML() {
  return `<div class="bg-white rounded-xl shadow-md p-6 mb-8 card">
    <h2 class="text-2xl font-bold text-blue-800 mb-4 flex items-center">
      <i data-feather="trending-up" class="mr-2"></i> Evolução Patrimonial
    </h2>
    <p class="text-gray-600 mb-6">Acompanhe a evolução do seu patrimônio ao longo do tempo.</p>
    
    <div class="flex border-b border-gray-200 mb-4">
      <button id="patrimonioRealTab" class="px-4 py-2 text-blue-600 border-b-2 border-blue-600 font-medium tab-btn active" data-tipo="real" onclick="switchPatrimonioTab('real')">Conta Real</button>
      <button id="patrimonioSimuladorTab" class="px-4 py-2 text-gray-500 hover:text-blue-600 font-medium tab-btn" data-tipo="simulador" onclick="switchPatrimonioTab('simulador')">Simulador</button>
    </div>
    
    <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
      <div class="bg-gray-50 rounded-lg p-5 input-highlight card">
        <h3 class="font-bold text-blue-700 mb-4">Adicionar Registro Diário</h3>
        <div class="mb-4">
          <label class="block text-sm font-medium text-gray-700 mb-1">Tipo de Conta</label>
          <select id="tipoConta" class="w-full px-3 py-2 border border-gray-300 rounded-md">
            <option value="real">Conta Real</option>
            <option value="simulador">Simulador</option>
          </select>
        </div>
        <form id="formPatrimonio" class="space-y-4">
          <div>
            <label for="dataRegistro" class="block text-sm font-medium text-gray-700 mb-1">Data</label>
            <input type="date" id="dataRegistro" class="w-full px-3 py-2 border border-gray-300 rounded-md" required>
          </div>
          <div>
            <label for="saldo" class="block text-sm font-medium text-gray-700 mb-1">Saldo (R$)</label>
            <input type="number" id="saldo" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Ex: 10000.00" required>
          </div>
          <div>
            <label for="ganhos" class="block text-sm font-medium text-gray-700 mb-1">Ganhos (R$)</label>
            <input type="number" id="ganhos" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Ex: 500.00" required>
          </div>
          <div>
            <label for="perdas" class="block text-sm font-medium text-gray-700 mb-1">Perdas (R$)</label>
            <input type="number" id="perdas" step="0.01" class="w-full px-3 py-2 border border-gray-300 rounded-md" placeholder="Ex: 200.00" required>
          </div>
          <button type="submit" class="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-4 rounded-md transition flex items-center justify-center">
            <i data-feather="plus" class="mr-2"></i> Adicionar Registro
          </button>
        </form>
      </div>
      <div class="lg:col-span-2 bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
        <h3 class="font-bold text-blue-700 mb-4">Evolução do Patrimônio</h3>
        <div class="h-64"><canvas id="graficoPatrimonio"></canvas></div>
      </div>
    </div>
    <div class="mt-8 bg-white border border-gray-200 rounded-lg p-5 shadow-sm">
      <h3 class="font-bold text-blue-700 mb-4">Registros Diários</h3>
      <div class="overflow-x-auto">
        <table class="min-w-full divide-y divide-gray-200">
          <thead>
            <tr>
              <th class="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">Data</th>
              <th class="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">Tipo</th>
              <th class="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">Saldo (R$)</th>
              <th class="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">Ganhos (R$)</th>
              <th class="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">Perdas (R$)</th>
              <th class="px-4 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase">Ações</th>
            </tr>
          </thead>
          <tbody id="tabelaRegistros" class="bg-white divide-y divide-gray-200"></tbody>
        </table>
      </div>
    </div>
  </div>`;
}

window.switchPatrimonioTab = function (tipo) {
  document
    .querySelectorAll("#patrimonioRealTab, #patrimonioSimuladorTab")
    .forEach((btn) => {
      btn.classList.remove("text-blue-600", "border-b-2", "border-blue-600");
      btn.classList.add("text-gray-500");
    });
  const activeBtn = document.getElementById(
    tipo === "real" ? "patrimonioRealTab" : "patrimonioSimuladorTab",
  );
  activeBtn.classList.add("text-blue-600", "border-b-2", "border-blue-600");
  activeBtn.classList.remove("text-gray-");
  window.currentPatrimonioTab = tipo;
  renderizarTabelaPatrimonio();
  atualizarGraficoPatrimonio();
};

window.currentPatrimonioTab = "real";

function getFontesHTML() {
  return `<div class="bg-white rounded-xl shadow-md p-6 mb-8 card"><h2 class="text-2xl font-bold text-blue-800 mb-4 flex items-center"><i data-feather="link" class="mr-2"></i> Fontes de Dados para Análise</h2><p class="text-gray-600 mb-6">Acesse estas fontes para obter os dados necessários para sua análise de mercado.</p><div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-blue-100 p-3 rounded-full mr-4"><i data-feather="calendar" class="text-blue-600"></i></div><h3 class="font-bold text-blue-700">Calendário Econômico</h3></div><p class="text-gray-600 text-sm mb-4">Acompanhe os principais eventos econômicos que impactam o mercado</p><a href="https://br.investing.com/economic-calendar/" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> investing.com/economic-calendar</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-teal-100 p-3 rounded-full mr-4"><i data-feather="calendar" class="text-teal-600"></i></div><h3 class="font-bold text-blue-700">TradingEconomics Calendar</h3></div><p class="text-gray-600 text-sm mb-4">Calendário econômico global com dados de todos os países</p><a href="https://tradingeconomics.com/calendar" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> tradingeconomics.com/calendar</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-green-100 p-3 rounded-full mr-4"><i data-feather="briefcase" class="text-green-600"></i></div><h3 class="font-bold text-blue-700">Portfolio Investing</h3></div><p class="text-gray-600 text-sm mb-4">Acompanhe seu portfolio de investimentos</p><a href="https://br.investing.com/portfolio/?portfolioID=ODsyZmM1NG03YjoxMGViYQ%3D%3D" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> investing.com/portfolio</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-yellow-100 p-3 rounded-full mr-4"><i data-feather="dollar-sign" class="text-yellow-600"></i></div><h3 class="font-bold text-blue-700">USDBRL - TradingView</h3></div><p class="text-gray-600 text-sm mb-4">Cotação do Dólar Americano/Real Brasileiro</p><a href="https://br.tradingview.com/symbols/USDBRL/" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> tradingview.com/symbols/USDBRL</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-red-100 p-3 rounded-full mr-4"><i data-feather="trending-up" class="text-red-600"></i></div><h3 class="font-bold text-blue-700">B3 - Indicadores Financeiros</h3></div><p class="text-gray-600 text-sm mb-4">Indicadores financeiros da B3</p><a href="https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/consultas/mercado-de-derivativos/indicadores/indicadores-financeiros/" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> b3.com.br/indicadores-financeiros</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-purple-100 p-3 rounded-full mr-4"><i data-feather="refresh-cw" class="text-purple-600"></i></div><h3 class="font-bold text-blue-700">B3 - Câmbio Retroativo</h3></div><p class="text-gray-600 text-sm mb-4">Dados retroativos de câmbio da B3 (selecionar por período)</p><a href="https://www.b3.com.br/pt_br/market-data-e-indices/servicos-de-dados/market-data/historico/cambio/retroativo/retroativos/" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> b3.com.br/cambio-retroativo</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-blue-100 p-3 rounded-full mr-4"><i data-feather="bar-chart-2" class="text-blue-600"></i></div><h3 class="font-bold text-blue-700">Google Finance</h3></div><p class="text-gray-600 text-sm mb-4">Notícias e dados financeiros do Google</p><a href="https://www.google.com/finance/?hl=pt" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> google.com/finance</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-green-100 p-3 rounded-full mr-4"><i data-feather="globe" class="text-green-600"></i></div><h3 class="font-bold text-blue-700">CNBC Pre-Markets</h3></div><p class="text-gray-600 text-sm mb-4">Dados de pré-mercado da CNBC</p><a href="https://www.cnbc.com/pre-markets/" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> cnbc.com/pre-markets</a></div><div class="fonte-card bg-white border border-gray-200 rounded-lg p-5 hover:shadow-md transition-shadow"><div class="flex items-center mb-4"><div class="bg-yellow-100 p-3 rounded-full mr-4"><i data-feather="coffee" class="text-yellow-600"></i></div><h3 class="font-bold text-blue-700">Financial Juice</h3></div><p class="text-gray-600 text-sm mb-4">Notícias e análises financeiras em tempo real</p><a href="https://www.financialjuice.com/home" target="_blank" class="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"><i data-feather="external-link" class="mr-2 w-4 h-4"></i> financialjuice.com</a></div></div><div class="mt-8 flex justify-center"><button onclick="openAllSources()" class="bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-md transition duration-300 flex items-center justify-center"><i data-feather="external-link" class="mr-2"></i> Abrir Todas as Fontes em Abas Paralelas</button></div></div>`;
}

function initCalculationsEvents() {
  document.querySelectorAll(".sub-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
      document
        .querySelectorAll(".sub-tab")
        .forEach((t) => t.classList.remove("active"));
      document
        .querySelectorAll(".sub-tab-content")
        .forEach((c) => c.classList.remove("active"));
      tab.classList.add("active");
      document.getElementById(tab.dataset.tab).classList.add("active");
    });
  });

  const themeNormal = document.getElementById("themeNormalCalc");
  const themeToggle = document.getElementById("themeToggleCalc");
  const themeToggle2 = document.getElementById("themeToggle2Calc");
  if (themeNormal)
    themeNormal.addEventListener("click", () => {
      document.body.classList.remove("futurist-theme", "futurist-theme-2");
      document.body.classList.add("normal-theme");
      if (typeof feather !== "undefined") feather.replace();
    });
  if (themeToggle)
    themeToggle.addEventListener("click", () => {
      document.body.classList.remove("futurist-theme-2", "normal-theme");
      document.body.classList.add("futurist-theme");
      if (typeof feather !== "undefined") feather.replace();
    });
  if (themeToggle2)
    themeToggle2.addEventListener("click", () => {
      document.body.classList.remove("futurist-theme", "normal-theme");
      document.body.classList.add("futurist-theme-2");
      if (typeof feather !== "undefined") feather.replace();
    });

  // Comentado para não interferir com o desenvolvimento do terminal (menu de contexto)
  // document.addEventListener('contextmenu', function(e) { e.preventDefault(); });
  // document.addEventListener('keydown', function(e) { if (e.ctrlKey && (e.key === 'u' || e.key === 'U' || e.key === 's' || e.key === 'S')) e.preventDefault(); });
}
