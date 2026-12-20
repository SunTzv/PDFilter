import * as pdfjsLib from 'pdfjs-dist';
import { jsPDF } from 'jspdf';

// 3x3 sharpening convolution kernel
const applySharpen = (ctx, width, height, amount) => {
  if (amount <= 0) return;
  const strength = (amount / 100) * 1.2;
  const imageData = ctx.getImageData(0, 0, width, height);
  const src = imageData.data;
  const out = new Uint8ClampedArray(src.length);

  const center = 1 + 4 * strength;
  const side = -strength;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const idx = (y * width + x) * 4;
      if (y === 0 || y === height - 1 || x === 0 || x === width - 1) {
        out[idx] = src[idx];
        out[idx + 1] = src[idx + 1];
        out[idx + 2] = src[idx + 2];
        out[idx + 3] = src[idx + 3];
        continue;
      }

      const up = idx - width * 4;
      const down = idx + width * 4;
      const left = idx - 4;
      const right = idx + 4;

      for (let c = 0; c < 3; c++) {
        out[idx + c] =
          src[idx + c] * center +
          (src[up + c] + src[down + c] + src[left + c] + src[right + c]) * side;
      }
      out[idx + 3] = src[idx + 3];
    }
  }

  imageData.data.set(out);
  ctx.putImageData(imageData, 0, 0);
};

// Export logic for the PDF
export const exportFilteredPDF = async (file, filters, onProgress) => {
  const fileReader = new FileReader();
  
  return new Promise((resolve, reject) => {
    fileReader.onload = async function() {
      try {
        const typedarray = new Uint8Array(this.result);
        const loadingTask = pdfjsLib.getDocument({ data: typedarray });
        const pdf = await loadingTask.promise;
        const totalPages = pdf.numPages;
        
        // We initialize jsPDF later when we know the dimensions of the first page
        let doc = null;

        for (let pageNum = 1; pageNum <= totalPages; pageNum++) {
          if (onProgress) onProgress(pageNum, totalPages);
          const page = await pdf.getPage(pageNum);
          
          // Optimize resolution: Cap the max dimension to 3000px for export
          const unscaledViewport = page.getViewport({ scale: 1.0 });
          const maxDimension = 3000;
          const largestDimension = Math.max(unscaledViewport.width, unscaledViewport.height);
          
          const baseScale = 2.0;
          const targetScale = (largestDimension * baseScale > maxDimension) 
            ? (maxDimension / largestDimension) 
            : baseScale;
            
          const viewport = page.getViewport({ scale: targetScale });
          
          const canvas = document.createElement('canvas');
          const context = canvas.getContext('2d');
          canvas.height = viewport.height;
          canvas.width = viewport.width;
          
          const renderContext = {
            canvasContext: context,
            viewport: viewport
          };
          
          await page.render(renderContext).promise;
          
          // Now we have the rendered PDF page on a canvas.
          // Let's create a new canvas to apply the CSS filters.
          const filterCanvas = document.createElement('canvas');
          filterCanvas.width = canvas.width;
          filterCanvas.height = canvas.height;
          const filterCtx = filterCanvas.getContext('2d');
          
          // Construct the CSS filter string
          const presetInvert = filters.presetInvert ? 'invert(100%) ' : '';
          const presetGrayscale = filters.presetGrayscale ? 'grayscale(100%) ' : '';
          const presetSepia = filters.presetSepia ? 'sepia(100%) ' : '';
          const presetWarm = filters.presetWarm ? 'sepia(40%) saturate(140%) hue-rotate(-10deg) ' : '';
          const presetCool = filters.presetCool ? 'sepia(30%) saturate(120%) hue-rotate(170deg) ' : '';
          const presetsStr = presetInvert + presetGrayscale + presetSepia + presetWarm + presetCool;

          const cssFilter = `
            ${presetsStr}
            brightness(${filters.brightness + (filters.exposure * 0.5)}%) 
            contrast(${filters.contrast}%) 
            saturate(${filters.saturation}%) 
            hue-rotate(${filters.hue}deg) 
            blur(${filters.blur}px) 
            opacity(${filters.opacity}%)
          `;
          
          filterCtx.filter = cssFilter;
          filterCtx.drawImage(canvas, 0, 0);

          if (filters.sharpness > 0) {
            filterCtx.filter = 'none';
            applySharpen(filterCtx, filterCanvas.width, filterCanvas.height, filters.sharpness);
          }
          
          const imgData = filterCanvas.toDataURL('image/jpeg', 0.95);
          
          // Initialize jsPDF doc on first page
          if (pageNum === 1) {
            const orientation = viewport.width > viewport.height ? 'landscape' : 'portrait';
            // Use pts for dimensions as jsPDF uses them
            doc = new jsPDF({
              orientation: orientation,
              unit: 'px',
              format: [viewport.width, viewport.height]
            });
          } else {
            doc.addPage([viewport.width, viewport.height], viewport.width > viewport.height ? 'landscape' : 'portrait');
          }
          
          doc.addImage(imgData, 'JPEG', 0, 0, viewport.width, viewport.height);
        }
        
        // Save the PDF
        doc.save(`filtered_${file.name}`);
        resolve();
      } catch (error) {
        reject(error);
      }
    };
    
    fileReader.readAsArrayBuffer(file);
  });
};
