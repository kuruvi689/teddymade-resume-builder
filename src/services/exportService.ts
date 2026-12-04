import html2pdf from 'html2pdf.js';
import { ResumeData } from '../types';

export const exportToPDF = async (elementId: string, fileName: string) => {
  const element = document.getElementById(elementId);
  if (!element) throw new Error('Element not found');

  const opt = {
    margin: 0,
    filename: fileName,
    image: { type: 'jpeg' as const, quality: 0.98 },
    html2canvas: { scale: 2, useCORS: true },
    jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
  };

  return html2pdf().from(element).set(opt).save();
};

/**
 * Exports resume data to a .doc (Word HTML) file.
 * This is the most reliable way to preserve complex CSS layouts in Word.
 */
export const exportToDOCX = async (data: ResumeData, fileName: string) => {
  const element = document.getElementById('resume-preview');
  if (!element) throw new Error('Element not found');

  const header = `
    <html xmlns:o='urn:schemas-microsoft-com:office:office' 
          xmlns:w='urn:schemas-microsoft-com:office:word' 
          xmlns='http://www.w3.org/TR/REC-html40'>
    <head>
      <meta charset='utf-8'>
      <title>${data.name || 'Resume'}</title>
      <style>
        @page {
          size: A4;
          margin: 1in;
        }
        body {
          font-family: 'Calibri', 'Arial', sans-serif;
        }
        /* Inline styles are best for Word HTML */
        ${Array.from(document.styleSheets)
          .map(sheet => {
            try {
              return Array.from(sheet.cssRules).map(rule => rule.cssText).join('');
            } catch (e) {
              return '';
            }
          })
          .join('')}
      </style>
    </head>
    <body>
  `;

  const footer = "</body></html>";
  const sourceHTML = header + element.innerHTML + footer;
  
  const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
  const fileLink = document.createElement("a");
  document.body.appendChild(fileLink);
  fileLink.href = source;
  fileLink.download = fileName.replace('.docx', '.doc'); // Word HTML is technically .doc
  fileLink.click();
  document.body.removeChild(fileLink);
};
