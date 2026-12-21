const packFile = document.getElementById("packFile");
const fileName = document.getElementById("fileName");
const analyzeButton = document.getElementById("analyzeButton");
const status = document.getElementById("status");

let selectedFile = null;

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
    script.onerror = () => reject(
      new Error("Não foi possível carregar JSZip.")
    );

    document.head.appendChild(script);
  });
}

analyzeButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  analyzeButton.disabled = true;
  status.textContent = "Analisando resource pack...";

  try {
    await loadJSZip();

    if (!window.PackAnalyzer) {
      throw new Error("Analisador não encontrado.");
    }

    const result = await window.PackAnalyzer.analyze(selectedFile);

    let report =
      "ANÁLISE CONCLUÍDA!\n\n" +
      "Arquivo: " + result.packName + "\n" +
      "Total de arquivos: " + result.totalFiles + "\n\n" +
      "CATEGORIAS:\n";

    for (const [category, total] of Object.entries(result.categories)) {
      report += category + ": " + total + "\n";
    }

    if (result.manifestError) {
      report += "\nAviso: " + result.manifestError;
    }

    status.textContent = report;

  } catch (error) {
    console.error(error);
    status.textContent = "Erro: " + error.message;
  } finally {
    analyzeButton.disabled = !selectedFile;
  }
});
