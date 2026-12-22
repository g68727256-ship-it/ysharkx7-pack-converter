/*
 * YSHARKX7 PACK CONVERTER
 * Conversor de imagens TGA para PNG
 */

window.ImageConverter = (() => {

  async function tgaToPng(blob) {
    const buffer = await blob.arrayBuffer();
    const data = new Uint8Array(buffer);
    const view = new DataView(buffer);

    const idLength = data[0];
    const colorMapType = data[1];
    const imageType = data[2];
    const width = view.getUint16(12, true);
    const height = view.getUint16(14, true);
    const bits = data[16];
    const bytesPerPixel = bits / 8;

    if (colorMapType !== 0) {
      throw new Error("TGA com mapa de cores não suportado.");
    }

    if (![2, 10].includes(imageType) ||
        ![24, 32].includes(bits)) {
      throw new Error("Formato TGA não suportado.");
    }

    if (!width || !height) {
      throw new Error("Dimensões TGA inválidas.");
    }

    const pixelCount = width * height;
    const rgba = new Uint8ClampedArray(pixelCount * 4);

    let offset = 18 + idLength;
    let pixel = 0;

    function readPixel() {
      if (offset + bytesPerPixel > data.length) {
        throw new Error("Arquivo TGA incompleto.");
      }

      const b = data[offset++];
      const g = data[offset++];
      const r = data[offset++];
      const a = bytesPerPixel === 4 ? data[offset++] : 255;

      return [r, g, b, a];
    }

    function writePixel(color) {
      const x = pixel % width;
      const y = Math.floor(pixel / width);

      const topOrigin = (data[17] & 0x20) !== 0;
      const rightOrigin = (data[17] & 0x10) !== 0;

      const finalX = rightOrigin ? width - 1 - x : x;
      const finalY = topOrigin ? y : height - 1 - y;

      const index = (finalY * width + finalX) * 4;

      rgba.set(color, index);
      pixel++;
    }

    if (imageType === 2) {
      while (pixel < pixelCount) {
        writePixel(readPixel());
      }
    } else {
      while (pixel < pixelCount) {
        const packet = data[offset++];
        const count = (packet & 0x7F) + 1;

        if (packet & 0x80) {
          const color = readPixel();

          for (let i = 0; i < count; i++) {
            writePixel(color);
          }
        } else {
          for (let i = 0; i < count; i++) {
            writePixel(readPixel());
          }
        }
      }
    }

    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;

    const context = canvas.getContext("2d");
    const imageData = new ImageData(rgba, width, height);

    context.putImageData(imageData, 0, 0);

    return new Promise((resolve, reject) => {
      canvas.toBlob(result => {
        if (result) resolve(result);
        else reject(new Error("Falha ao gerar PNG."));
      }, "image/png");
    });
  }

  return { tgaToPng };

})();
