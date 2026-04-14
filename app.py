import streamlit as st

st.set_page_config(page_title="WS TRADER + NITA", layout="wide")

API_URL_BASE = "http://localhost:8000"

st.title("🚀 WS TRADER + NITA")
st.markdown("Sistema completo de análise, voz, raciocínio e automação financeira com NITA.")

# Menu lateral
menu = st.sidebar.selectbox("📌 Navegação", [
    "🏠 Início",
    "📊 Análises & Simulações",
    "📖 Dicionário Financeiro",
    "🎙️ Voz & Áudio",
    "🤖 NITA Assistente",
    "🧠 Raciocínio Econômico",
    "⚙️ Robô & Automação"
])

if menu == "🏠 Início":
    st.write("Bem-vindo ao WS TRADER com NITA integrada!")
    
    # Mostrar status da NITA
    try:
        import requests
        response = requests.get(f"{API_URL_BASE}/api/v1/nita/status", timeout=2)
        if response.status_code == 200:
            data = response.json()
            st.success(f"✅ NITA está rodando em modo {data.get('mode', 'analyst')}")
            st.info(f"📊 Sinais ativos: {data.get('signals_count', 0)}")
    except:
        st.warning("⚠️ NITA não está disponível. Verifique se o backend está rodando.")

elif menu == "🤖 NITA Assistente":
    st.subheader("🤖 Assistente NITA")
    
    pergunta = st.text_input("Digite sua pergunta:")
    if pergunta:
        try:
            import requests
            response = requests.post(
                f"{API_URL_BASE}/api/v1/nita/perguntar",
                json={"pergunta": pergunta},
                timeout=10
            )
            if response.status_code == 200:
                data = response.json()
                st.write("**Resposta:**")
                st.info(data.get("resposta", "Sem resposta"))
            else:
                st.error("Erro ao consultar NITA")
        except Exception as e:
            st.error(f"Erro: {e}")
    
    # Botões de controle
    col1, col2, col3 = st.columns(3)
    with col1:
        if st.button("🔍 Modo Analista"):
            try:
                requests.post(f"{API_URL_BASE}/api/v1/nita/mode", json={"mode": "analyst"})
                st.success("Modo Analista ativado")
            except:
                st.error("Erro")
    with col2:
        if st.button("⚡ Modo Automático"):
            try:
                requests.post(f"{API_URL_BASE}/api/v1/nita/mode", json={"mode": "automated"})
                st.success("Modo Automático ativado")
            except:
                st.error("Erro")
    with col3:
        if st.button("▶️ Iniciar NITA"):
            try:
                requests.post(f"{API_URL_BASE}/api/v1/nita/start")
                st.success("NITA iniciada")
            except:
                st.error("Erro")

else:
    st.write(f"📌 {menu} - Módulo em desenvolvimento")

# Sidebar com informações
st.sidebar.markdown("---")
st.sidebar.markdown("### 💰 Configuração de Margem")
capital = st.sidebar.number_input("Capital (R$)", value=100000, step=1000)
margem = st.sidebar.number_input("Margem por Contrato (R$)", value=5000, step=100)
st.sidebar.markdown(f"**Máximo de contratos:** {int(capital/margem)}")