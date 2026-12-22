
/*
 * YSHARKX7 PACK CONVERTER
 * Conversor Bedrock -> Java 1.8.9
 */

window.PackConverter = (() => {

  async function convert(file) {
    const analysis = await PackAnalyzer.analyze(file);
    const mapping = PackMapper.mapFiles(analysis.files);

    const sourceZip = await JSZip.loadAsync(file);
    const outputFiles = [];
    const errors = [];

    for (const item of mapping.results) {
      if (!item.destination) continue;

      try {
        const source = sourceZip.file(
          analysis.root + item.source
        );

        if (!source) continue;

        let data = await source.async("blob");

        if (item.source.toLowerCase().endsWith(".tga")) {
          data = await ImageConverter.tgaToPng(data);
        }

        outputFiles.push({
          destination: item.destination,
          data
        });

      } catch (error) {
        errors.push(item.source + ": " + error.message);
      }
    }

    const blob = await ZipGenerator.generate(outputFiles);

    return {
      blob,
      total: analysis.totalFiles,
      converted: outputFiles.length,
      review: mapping.review.length,
      errors
    };
  }

  return { convert };

})();
