import re

def update_index():
    index_path = r"C:\WS_ANALISTA\ws_analista\frontend\index.html"
    log_file = r"C:\Users\ACER\.gemini\antigravity\brain\59b507fc-3bd8-40ef-812d-e1054257e4f3\.system_generated\logs\overview.txt"
    
    with open(log_file, "r", encoding="utf-8") as f:
        log_text = f.read()
        
    v2_idx = log_text.rfind("versão 2: <!DOCTYPE html>")
    if v2_idx == -1:
        print("versao 2 not found!")
        return
        
    v2_content = log_text[v2_idx:]
    
    css_match = re.search(r"/\* Estilos do sistema de cálculo integrado \*/.*?</style>", v2_content, re.DOTALL)
    if css_match:
        css = css_match.group(0).replace("</style>", "")
    else:
        print("CSS not found")
        return
        
    funcs_match = re.search(r"// ========== VARIÁVEIS GLOBAIS DO SISTEMA DE CÁLCULO ==========.*?// ========== GERENCIADOR DE PÁGINAS ==========", v2_content, re.DOTALL)
    if funcs_match:
        funcs = funcs_match.group(0).replace("// ========== GERENCIADOR DE PÁGINAS ==========", "")
    else:
        print("funcs not found")
        return
        
    pagemg_match = re.search(r"getCalculationsHTML\(\) \{.*?\n            initCalculationsEvents\(\) \{.*?\n            \},", v2_content, re.DOTALL)
    if pagemg_match:
        pagemg = pagemg_match.group(0)
    else:
        print("pagemg not found")
        return
        
    with open(index_path, "r", encoding="utf-8") as f:
        content = f.read()
        
    # 1. Add scripts to header
    scripts = """    <link href="https://unpkg.com/aos@2.3.1/dist/aos.css" rel="stylesheet">
    <script src="https://unpkg.com/aos@2.3.1/dist/aos.js"></script>
    <script src="https://cdn.jsdelivr.net/npm/feather-icons/dist/feather.min.js"></script>
</head>"""
    if "aos.css" not in content:
        content = content.replace("</head>", scripts)
        
    # 2. Add CSS
    if "Estilos do sistema de cálculo integrado" not in content:
        content = content.replace("    </style>", css + "    </style>")
        
    # 3. Add Globals & funcs before pageManager
    if "VARIÁVEIS GLOBAIS DO SISTEMA DE CÁLCULO" not in content:
        content = content.replace("        // ========== GERENCIADOR DE PÁGINAS ==========", funcs + "        // ========== GERENCIADOR DE PÁGINAS ==========")
        
    # 4. Replace loadCalculations
    if "getCalculationsHTML" not in content:
        old_calc = "            async loadCalculations() {\n                document.getElementById('mainContent').innerHTML = `<div class=\"bg-white rounded-lg shadow p-6\"><h2 class=\"text-2xl font-bold mb-4\">Cálculos</h2><p class=\"text-gray-600\">Módulo em desenvolvimento.</p></div>`;\n            },"
        content = content.replace(old_calc, pagemg)
        
    # 5. Fix menu name
    content = content.replace("<span>Cálculos</span>", "<span>Sistema de Cálculo</span>")

    with open("index_updated.html", "w", encoding="utf-8") as f:
        f.write(content)
        
    print("Done")

update_index()
