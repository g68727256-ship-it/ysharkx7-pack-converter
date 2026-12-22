
/*
 * YSHARKX7 PACK CONVERTER
 * Mapeamento Bedrock -> Java 1.8.9
 * Sistema genérico para diferentes resource packs.
 */

window.PackMapper = (() => {

  const TEXTURE_RULES = [
    {
      from: /^textures\/blocks\/(.+\.png)$/i,
      to: "assets/minecraft/textures/blocks/"
    },
    {
      from: /^textures\/items\/(.+\.png)$/i,
      to: "assets/minecraft/textures/items/"
    },
    {
      from: /^textures\/entity\/(.+\.png)$/i,
      to: "assets/minecraft/textures/entity/"
    },
    {
      from: /^textures\/environment\/(.+\.png)$/i,
      to: "assets/minecraft/textures/environment/"
    },
    {
      from: /^textures\/particle\/(.+\.png)$/i,
      to: "assets/minecraft/textures/particle/"
    },
    {
      from: /^textures\/models\/armor\/(.+\.png)$/i,
      to: "assets/minecraft/textures/models/armor/"
    },
    {
      from: /^textures\/gui\/(.+\.png)$/i,
      to: "assets/minecraft/textures/gui/"
    }
  ];

  function normalize(path) {
    return String(path || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "")
      .replace(/\/+/g, "/");
  }

  function result(source, destination, status, reason, category) {
    return {
      source,
      destination,
      status,
      reason,
      category: category || "Não classificado"
    };
  }

  function mapFile(file) {
    const path = normalize(file.relativePath);
    const name = path.split("/").pop().toLowerCase();

    // Arquivos obrigatórios ou específicos do Bedrock
    if (name === "manifest.json") {
      return result(
        path, null, "removed",
        "Manifesto Bedrock: o Java terá seu próprio pack.mcmeta.",
        file.category
      );
    }

    // Ícone do resource pack
    if (name === "pack_icon.png") {
      return result(
        path, "pack.png", "renamed",
        "Ícone adaptado para o formato Java.",
        "Ícone"
      );
    }

    // Procurar caminhos conhecidos
    for (const rule of TEXTURE_RULES) {
      const match = path.match(rule.from);

      if (match) {
        return result(
          path,
          rule.to + match[1],
          "candidate",
          "Caminho candidato. Nome e compatibilidade precisam ser validados.",
          file.category
        );
      }
    }

    // Não apagar recursos desconhecidos.
    return result(
      path,
      null,
      "review",
      "Recurso preservado para análise manual.",
      file.category
    );
  }

  function mapFiles(files) {
    const results = files.map(mapFile);

    return {
      total: results.length,

      mapped: results.filter(item =>
        item.status === "candidate"
      ),

      renamed: results.filter(item =>
        item.status === "renamed"
      ),

      removed: results.filter(item =>
        item.status === "removed"
      ),

      review: results.filter(item =>
        item.status === "review"
      ),

      manual: results.filter(item =>
        item.status === "review"
      ),

      results
    };
  }

  return {
    mapFile,
    mapFiles
  };

})();
