
const packFile = document.getElementById("packFile");
const fileName = document.getElementById("fileName");
const analyzeButton = document.getElementById("analyzeButton");
const status = document.getElementById("status");

let selectedFile = null;

status.style.whiteSpace = "pre-line";

packFile.addEventListener("change", () => {
  selectedFile = packFile.files[0];

  if (!selectedFile) {
    fileName.textContent = "Nenhum arquivo selecionado";
    analyzeButton.disabled = true;
    return;
  }

  fileName.textContent = "Arquivo: " + selectedFile.name;
  analyzeButton.disabled = false;
  status.textContent = "Arquivo pronto para análise.";
});

function loadJSZip() {
  return new Promise((resolve, reject) => {
    if (window.JSZip) {
      resolve();
      return;
    }

    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";

    script.onload = resolve;
    script.onerror = () =>
      reject(new Error("Não foi possível carregar JSZip."));

    document.head.appendChild(script);
  });
}

analyzeButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  analyzeButton.disabled = true;
  status.textContent = "Analisando e mapeando arquivos...";

  try {
    await loadJSZip();

    if (!window.PackAnalyzer) {
      throw new Error("Analisador não encontrado.");
    }

    if (!window.PackMapper) {
      throw new Error("Módulo de mapeamento não encontrado.");
    }

    const analysis =
      await window.PackAnalyzer.analyze(selectedFile);

    const mapping =
      window.PackMapper.mapFiles(analysis.files);

    let report =
    
  "ANÁLISE E MAPEAMENTO CONCLUÍDOS!\n\n" +
  "Arquivo: " + analysis.packName + "\n" +
  "Total de arquivos: " + analysis.totalFiles + "\n\n" +

  "RESULTADO DO MAPEAMENTO:\n" +
  "Caminhos candidatos: " + mapping.mapped.length + "\n" +
  "Arquivos renomeados: " + mapping.renamed.length + "\n" +
  "Arquivos removidos: " + mapping.removed.length + "\n" +
  "Precisam de revisão: " + mapping.review.length + "\n\n" +

  "CATEGORIAS:\n";

for (const [category, total] of
  Object.entries(analysis.categories)) {
  report += category + ": " + total + "\n";
}

report += "\nEXEMPLOS DE ARQUIVOS RENOMEADOS:\n";

mapping.renamed.slice(0, 8).forEach(item => {
  report += item.source + "\n";
  report += "→ " + item.destination + "\n\n";
});

report += "EXEMPLOS DE ARQUIVOS REMOVIDOS:\n";

mapping.removed.slice(0, 8).forEach(item => {
  report += item.source + "\n";
});

report += "\nEXEMPLOS PARA REVISÃO:\n";

mapping.review.slice(0, 8).forEach(item => {
  report += item.source + "\n";
});

report += "\nEXEMPLOS DE CAMINHOS CANDIDATOS:\n";

mapping.mapped.slice(0, 8).forEach(item => {
  report += item.source + "\n";
  report += "→ " + item.destination + "\n\n";
});

    if (analysis.manifestError) {
      report += "\nAviso: " + analysis.manifestError;
    }

    status.textContent = report;

  } catch (error) {
    console.error(error);
    status.textContent = "Erro: " + error.message;

  } finally {
    analyzeButton.disabled = !selectedFile;
  }
});
