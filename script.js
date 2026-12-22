
const packFile = document.getElementById("packFile");
const fileName = document.getElementById("fileName");
const analyzeButton = document.getElementById("analyzeButton");
const status = document.getElementById("status");

let selectedFile = null;

status.style.whiteSpace = "pre-line";

packFile.addEventListener("change", () => {
  selectedFile = packFile.files[0];

  fileName.textContent = selectedFile
    ? "Arquivo: " + selectedFile.name
    : "Nenhum arquivo selecionado";

  analyzeButton.disabled = !selectedFile;
  status.textContent = selectedFile
    ? "Arquivo pronto para conversão."
    : "Aguardando arquivo...";
});

function loadJSZip() {
  return new Promise((resolve, reject) => {
    if (window.JSZip) return resolve();

    const script = document.createElement("script");
    script.src =
      "https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js";

    script.onload = resolve;
    script.onerror = () =>
      reject(new Error("Falha ao carregar JSZip."));

    document.head.appendChild(script);
  });
}

analyzeButton.addEventListener("click", async () => {
  if (!selectedFile) return;

  analyzeButton.disabled = true;
  status.textContent = "Convertendo resource pack...";

  try {
    await loadJSZip();

    if (!window.PackConverter) {
      throw new Error("Conversor não encontrado.");
    }

    const result = await window.PackConverter.convert(selectedFile);

    const url = URL.createObjectURL(result.blob);
    const link = document.createElement("a");

    link.href = url;
    link.download =
      selectedFile.name.replace(/\.(mcpack|zip)$/i, "") +
      "_Java_1.8.9.zip";

    document.body.appendChild(link);
    link.click();
    link.remove();

    setTimeout(() => URL.revokeObjectURL(url), 60000);

    status.textContent =
      "CONVERSÃO CONCLUÍDA!\n\n" +
      "Arquivos analisados: " + result.total + "\n" +
      "Arquivos incluídos: " + result.converted + "\n" +
      "Precisam de revisão: " + result.review + "\n" +
      "Erros: " + result.errors.length + "\n\n" +
      "O ZIP Java 1.8.9 foi gerado.";

  } catch (error) {
    console.error(error);
    status.textContent = "ERRO: " + error.message;

  } finally {
    analyzeButton.disabled = !selectedFile;
  }
});
