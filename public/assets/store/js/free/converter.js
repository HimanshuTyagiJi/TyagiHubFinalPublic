// SVG to File Formats Converter

// Helper to trigger file download
function forceDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

// 1. Download SVG (Direct)
async function downloadSVG(svgUrl, fileNameId) {
  try {
    const response = await fetch(svgUrl);
    const svgText = await response.text();
    const blob = new Blob([svgText], { type: 'image/svg+xml' });
    forceDownload(blob, `${fileNameId}.svg`);
  } catch (error) {
    console.error('Error downloading SVG:', error);
    alert('Failed to download SVG.');
  }
}

// 2. Convert SVG to PNG (Full HD, Transparent)
async function downloadPNG(svgUrl, fileNameId) {
  try {
    const response = await fetch(svgUrl);
    let svgText = await response.text();
    
    // Ensure SVG has proper XML namespace if missing
    if (!svgText.includes('xmlns="http://www.w3.org/2000/svg"')) {
      svgText = svgText.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
    }

    // Force width/height on the SVG string so the browser renders it at high resolution
    svgText = svgText.replace('<svg', '<svg width="1920" height="1920"');

    const blob = new Blob([svgText], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const img = new Image();
    img.crossOrigin = "Anonymous";
    img.onload = function () {
      const canvas = document.createElement('canvas');
      canvas.width = 1920; 
      canvas.height = 1920; 
      const ctx = canvas.getContext('2d');
      
      // Transparent background by default, just draw the image scaled
      ctx.drawImage(img, 0, 0, 1920, 1920);
      
      canvas.toBlob((pngBlob) => {
        forceDownload(pngBlob, `${fileNameId}-HD.png`);
        URL.revokeObjectURL(url);
      }, 'image/png');
    };
    img.src = url;
  } catch (error) {
    console.error('Error converting SVG to PNG:', error);
    alert('Failed to convert to PNG.');
  }
}

// 3. Convert SVG to Android Vector Drawable XML (Best-Effort)
async function downloadXML(svgUrl, fileNameId) {
  try {
    const response = await fetch(svgUrl);
    const svgText = await response.text();
    
    // Parse SVG
    const parser = new DOMParser();
    const doc = parser.parseFromString(svgText, "image/svg+xml");
    const svgEl = doc.querySelector('svg');
    
    // Extract Paths
    const paths = doc.querySelectorAll('path');
    let xmlPaths = '';
    
    paths.forEach(p => {
      const d = p.getAttribute('d');
      const fill = p.getAttribute('fill') || '#000000';
      
      // Skip URL fills (gradients) as they are too complex for simple Android XML conversion
      // We will map them to a default solid color or ignore the fill
      let androidFill = fill;
      if (fill.includes('url(')) {
        androidFill = '#888888'; // Fallback for complex gradients
      }
      
      if (d) {
        xmlPaths += `\n    <path\n        android:fillColor="${androidFill}"\n        android:pathData="${d}" />`;
      }
    });

    // Create Android Vector XML Wrapper
    const xmlContent = `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="800"
    android:viewportHeight="800">
${xmlPaths}
</vector>`;

    const blob = new Blob([xmlContent], { type: 'text/xml' });
    forceDownload(blob, `${fileNameId}.xml`);
    
  } catch (error) {
    console.error('Error converting SVG to XML:', error);
    alert('Failed to convert to XML.');
  }
}
