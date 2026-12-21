
/*
 * YSHARKX7 PACK CONVERTER
 * Mapeamento Bedrock -> Java 1.8.9
 */

window.PackMapper = (() => {

  const RULES = [
    {
      from: /^textures\/blocks\/(.+)$/i,
      to: "assets/minecraft/textures/blocks/"
    },
    {
      from: /^textures\/items\/(.+)$/i,
      to: "assets/minecraft/textures/items/"
    },
    {
      from: /^textures\/entity\/(.+)$/i,
      to: "assets/minecraft/textures/entity/"
    },
    {
      from: /^textures\/environment\/(.+)$/i,
      to: "assets/minecraft/textures/environment/"
    },
    {
      from: /^textures\/particle\/(.+)$/i,
      to: "assets/minecraft/textures/particle/"
    },
    {
      from: /^textures\/models\/armor\/(.+)$/i,
      to: "assets/minecraft/textures/models/armor/"
    },
    {
      from: /^textures\/gui\/(.+)$/i,
      to: "assets/minecraft/textures/gui/"
    },
    {
      from: /^sounds\/(.+)$/i,
      to: "assets/minecraft/sounds/"
    }
  ];

  const REMOVE_RULES = [
    /^manifest\.json$/i,
    /^textures\/ui\//i,
    /^textures\/animated_ui\//i,
    /^ui\//i,
    /^animations\//i,
    /^animation_controllers\//i,
    /^render_controllers\//i,
    /^texts\//i
  ];

  function normalize(path) {
    return String(path || "")
      .replace(/\\/g, "/")
      .replace(/^\/+/, "");
  }

  function mapFile(file) {
    const path = normalize(file.relativePath);
    const name = path.split("/").pop().toLowerCase();

    // Renomear ícone do Bedrock
    if (name === "pack_icon.png") {
      return {
        source: path,
        destination: "pack.png",
        status: "renamed",
        category: "Ícone"
      };
    }

    // Remover arquivos exclusivos do Bedrock
    if (REMOVE_RULES.some(rule => rule.test(path))) {
      return {
        source: path,
        destination: null,
        status: "removed",
        reason: "Formato exclusivo do Bedrock.",
        category: file.category
      };
    }

    // Procurar caminhos candidatos para Java
    for (const rule of RULES) {
      const match = path.match(rule.from);

      if (match) {
        return {
          source: path,
          destination: rule.to + match[1],
          status: "mapped",
          category: file.category,
          reason: "Caminho candidato; compatibilidade ainda precisa ser verificada."
        };
      }
    }

    // Arquivos que precisam de análise
    return {
      source: path,
      destination: null,
      status: "review",
      reason: "Compatibilidade não identificada.",
      category: file.category
    };
  }

  function mapFiles(files) {
    const results = files.map(mapFile);

    return {
      total: results.length,

      mapped: results.filter(item =>
        item.status === "mapped"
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

      // Compatibilidade com o relatório anterior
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
