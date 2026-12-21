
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
      new Error("Não foi possível carregar o analisador ZIP.")
    );

    document.head.appendChild(script);
  });
}

analyzeButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  analyzeButton.disabled = true;
  status.textContent = "Analisando arquivo...";

  try {
    await loadJSZip();

    const zip = await JSZip.loadAsync(selectedFile);
    const files = Object.values(zip.files).filter(
      file => !file.dir
    );

    const images = files.filter(file =>
      /\.(png|jpg|jpeg|tga)$/i.test(file.name)
    );

    const json = files.filter(file =>
      /\.json$/i.test(file.name)
    );

    const mcmeta = files.filter(file =>
      /(^|\/)pack\.mcmeta$/i.test(file.name)
    );

    status.textContent =
      "Análise concluída! " +
      files.length + " arquivos encontrados. " +
      images.length + " imagens, " +
      json.length + " arquivos JSON e " +
      mcmeta.length + " arquivos pack.mcmeta.";

  } catch (error) {
    status.textContent =
      "Erro ao analisar. Verifique se o arquivo é um ZIP ou MCPACK válido.";
    console.error(error);
  } finally {
    analyzeButton.disabled = !selectedFile;
  }
});
