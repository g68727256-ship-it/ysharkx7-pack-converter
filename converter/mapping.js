
/*
 * YSHARKX7 PACK CONVERTER
 * Módulo: Mapeamento de arquivos
 * Origem: Minecraft Bedrock
 * Destino: Minecraft Java 1.8.9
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

  function mapFile(file) {
    const path = file.relativePath.replace(/\\/g, "/");

    for (const rule of RULES) {
      const match = path.match(rule.from);

      if (match) {
        return {
          source: path,
          destination: rule.to + match[1],
          status: "mapped",
          category: file.category
        };
      }
    }

    return {
      source: path,
      destination: null,
      status: "manual",
      category: file.category,
      reason: "Precisa de adaptação ou verificação."
    };
  }

  function mapFiles(files) {
    const results = files.map(mapFile);

    return {
      total: results.length,
      mapped: results.filter(item =>
        item.status === "mapped"
      ),
      manual: results.filter(item =>
        item.status === "manual"
      )
    };
  }

  return {
    mapFile,
    mapFiles
  };

})();
