
/*
 * YSHARKX7 PACK CONVERTER
 * Gerador de Resource Pack Java 1.8.9
 */

window.ZipGenerator = (() => {

  async function generate(files) {
    if (!window.JSZip) {
      throw new Error("JSZip não carregado.");
    }

    const zip = new JSZip();

    zip.file("pack.mcmeta", JSON.stringify({
      pack: {
        pack_format: 1,
        description: "YSHARKX7 - Bedrock para Java 1.8.9"
      }
    }, null, 2));

    for (const file of files) {
      if (!file.destination || !file.data) continue;

      zip.file(file.destination, file.data);
    }

    return await zip.generateAsync({
      type: "blob",
      mimeType: "application/zip",
      compression: "DEFLATE",
      compressionOptions: { level: 6 }
    });
  }

  return { generate };

})();
