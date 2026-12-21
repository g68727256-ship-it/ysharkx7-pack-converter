
/*
 * YSHARKX7 PACK CONVERTER
 * Módulo: Analisador de Resource Packs
 * Alvo: Minecraft Bedrock -> Java 1.8.9
 */

window.PackAnalyzer = (() => {
  const CATEGORIES = {
    blocks: "Blocos",
    items: "Itens",
    entity: "Entidades",
    entities: "Entidades",
    gui: "Interface e inventário",
    ui: "HUD e interface Bedrock",
    environment: "Ambiente e céu",
    particle: "Partículas",
    particles: "Partículas",
    models: "Modelos",
    font: "Fontes",
    sounds: "Sons",
    animations: "Animações",
    animated_textures: "Texturas animadas",
    animated_ui: "Interface animada",
    misc: "Outros recursos"
  };

  function getCategory(path) {
    const parts = path.toLowerCase().split("/");
    const textureIndex = parts.indexOf("textures");
    const folder = textureIndex >= 0
      ? parts[textureIndex + 1]
      : parts[0];

    return CATEGORIES[folder] || "Não classificado";
  }

  function getExtension(path) {
    const match = path.match(/\.([^.\/]+)$/);
    return match ? match[1].toLowerCase() : "sem extensão";
  }

  function findPackRoot(files) {
    const paths = Object.keys(files).filter(
      path => !files[path].dir
    );

    const manifest = paths.find(path =>
      /(^|\/)manifest\.json$/i.test(path)
    );

    if (manifest) {
      return manifest.substring(
        0,
        manifest.lastIndexOf("/") + 1
      );
    }

    const textures = paths.find(path =>
      /(^|\/)textures\//i.test(path)
    );

    if (textures) {
      return textures.substring(
        0,
        textures.toLowerCase().indexOf("textures/")
      );
    }

    return "";
  }

  async function analyze(file) {
    if (!window.JSZip) {
      throw new Error("Biblioteca JSZip não carregada.");
    }

    const zip = await JSZip.loadAsync(file);
    const root = findPackRoot(zip.files);

    const files = Object.keys(zip.files)
      .filter(path => {
        const entry = zip.files[path];
        return !entry.dir && path.startsWith(root);
      })
      .map(path => ({
        path,
        relativePath: path.slice(root.length),
        extension: getExtension(path),
        category: getCategory(path)
      }));

    const categories = {};
    const extensions = {};

    for (const item of files) {
      categories[item.category] =
        (categories[item.category] || 0) + 1;

      extensions[item.extension] =
        (extensions[item.extension] || 0) + 1;
    }

    const manifestFile = files.find(item =>
      item.relativePath.toLowerCase() === "manifest.json"
    );

    let manifest = null;
    let manifestError = null;

    if (manifestFile) {
      try {
        manifest = JSON.parse(
          await zip.file(root + manifestFile.relativePath).async("string")
        );
      } catch (error) {
        manifestError = "manifest.json inválido.";
      }
    }

    return {
      packName: file.name,
      root,
      totalFiles: files.length,
      categories,
      extensions,
      hasManifest: Boolean(manifestFile),
      manifest,
      manifestError,
      files
    };
  }

  return { analyze };
})();
