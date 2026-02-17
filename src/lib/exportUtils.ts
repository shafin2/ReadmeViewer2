import { Document, Paragraph, TextRun, HeadingLevel, AlignmentType, Packer, Table, TableCell, TableRow, WidthType } from "docx";
import { saveAs } from "file-saver";

/**
 * Export the rendered HTML content as PDF.
 * Uses html2canvas-pro (supports modern CSS colors like lab/oklch)
 * to capture the exact preview appearance, then paginates into a PDF.
 */
export async function exportToPDF(element: HTMLElement, filename: string = "document.pdf") {
  try {
    // Dynamic imports for client-side only
    const html2canvas = (await import("html2canvas-pro")).default;
    const { jsPDF } = await import("jspdf");

    // Capture the actual preview element — html2canvas-pro handles lab()/oklch() colors
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      logging: false,
      backgroundColor: "#ffffff",
    });

    const imgData = canvas.toDataURL("image/png");

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const pageWidth = pdf.internal.pageSize.getWidth();
    const pageHeight = pdf.internal.pageSize.getHeight();
    const margin = 10; // mm
    const usableWidth = pageWidth - margin * 2;
    const usableHeight = pageHeight - margin * 2;

    // Scale image to fit page width
    const imgWidthPx = canvas.width;
    const imgHeightPx = canvas.height;
    const ratio = usableWidth / imgWidthPx;
    const scaledHeight = imgHeightPx * ratio;

    // If content fits on one page
    if (scaledHeight <= usableHeight) {
      pdf.addImage(imgData, "PNG", margin, margin, usableWidth, scaledHeight);
    } else {
      // Multi-page: slice the canvas into page-sized chunks
      const pageHeightPx = usableHeight / ratio; // height in source pixels per page

      let yOffset = 0;
      let pageNum = 0;

      while (yOffset < imgHeightPx) {
        if (pageNum > 0) pdf.addPage();

        const sliceHeight = Math.min(pageHeightPx, imgHeightPx - yOffset);

        // Create a canvas slice for this page
        const pageCanvas = document.createElement("canvas");
        pageCanvas.width = imgWidthPx;
        pageCanvas.height = sliceHeight;
        const ctx = pageCanvas.getContext("2d");

        if (ctx) {
          ctx.drawImage(
            canvas,
            0, yOffset,           // source x, y
            imgWidthPx, sliceHeight, // source w, h
            0, 0,                 // dest x, y
            imgWidthPx, sliceHeight  // dest w, h
          );

          const sliceData = pageCanvas.toDataURL("image/png");
          const sliceScaledH = sliceHeight * ratio;
          pdf.addImage(sliceData, "PNG", margin, margin, usableWidth, sliceScaledH);
        }

        yOffset += sliceHeight;
        pageNum++;
      }
    }

    pdf.save(filename);
    return true;
  } catch (error) {
    console.error("Error exporting to PDF:", error);
    throw new Error("Failed to export PDF");
  }
}

/**
 * Export the rendered HTML content as Word document
 */
export async function exportToWord(element: HTMLElement, filename: string = "document.docx") {
  try {
    const sections: any[] = [];
    
    // Parse HTML and convert to Word document structure
    const parseNode = (node: Node): any[] => {
      const elements: any[] = [];
      
      if (node.nodeType === Node.TEXT_NODE) {
        const text = node.textContent?.trim();
        if (text) {
          return [new TextRun(text)];
        }
        return [];
      }
      
      if (node.nodeType === Node.ELEMENT_NODE) {
        const el = node as HTMLElement;
        const tagName = el.tagName.toLowerCase();
        
        // Headings
        if (tagName === 'h1') {
          const text = el.textContent || '';
          elements.push(new Paragraph({
            text: text,
            heading: HeadingLevel.HEADING_1,
            spacing: { before: 240, after: 120 }
          }));
        }
        else if (tagName === 'h2') {
          const text = el.textContent || '';
          elements.push(new Paragraph({
            text: text,
            heading: HeadingLevel.HEADING_2,
            spacing: { before: 200, after: 100 }
          }));
        }
        else if (tagName === 'h3') {
          const text = el.textContent || '';
          elements.push(new Paragraph({
            text: text,
            heading: HeadingLevel.HEADING_3,
            spacing: { before: 160, after: 80 }
          }));
        }
        else if (tagName === 'h4') {
          const text = el.textContent || '';
          elements.push(new Paragraph({
            text: text,
            heading: HeadingLevel.HEADING_4,
            spacing: { before: 120, after: 60 }
          }));
        }
        // Paragraphs
        else if (tagName === 'p') {
          const children: TextRun[] = [];
          el.childNodes.forEach(child => {
            if (child.nodeType === Node.TEXT_NODE) {
              const text = child.textContent || '';
              if (text.trim()) {
                children.push(new TextRun(text));
              }
            } else if (child.nodeType === Node.ELEMENT_NODE) {
              const childEl = child as HTMLElement;
              const childTag = childEl.tagName.toLowerCase();
              const text = childEl.textContent || '';
              
              if (childTag === 'strong' || childTag === 'b') {
                children.push(new TextRun({ text, bold: true }));
              } else if (childTag === 'em' || childTag === 'i') {
                children.push(new TextRun({ text, italics: true }));
              } else if (childTag === 'code') {
                children.push(new TextRun({ text, font: 'Courier New' }));
              } else {
                children.push(new TextRun(text));
              }
            }
          });
          
          if (children.length > 0) {
            elements.push(new Paragraph({
              children: children,
              spacing: { after: 120 }
            }));
          }
        }
        // Code blocks
        else if (tagName === 'pre') {
          const codeText = el.textContent || '';
          elements.push(new Paragraph({
            children: [new TextRun({ text: codeText, font: 'Courier New', size: 20 })],
            spacing: { before: 120, after: 120 },
            shading: { fill: 'F5F5F5' }
          }));
        }
        // Blockquotes
        else if (tagName === 'blockquote') {
          const text = el.textContent || '';
          elements.push(new Paragraph({
            children: [new TextRun({ text, italics: true })],
            spacing: { before: 120, after: 120 },
            indent: { left: 720 }
          }));
        }
        // Lists
        else if (tagName === 'ul' || tagName === 'ol') {
          const items = el.querySelectorAll('li');
          items.forEach((li, index) => {
            elements.push(new Paragraph({
              text: li.textContent || '',
              bullet: tagName === 'ul' ? { level: 0 } : undefined,
              numbering: tagName === 'ol' ? { reference: 'default-numbering', level: 0 } : undefined,
              spacing: { after: 60 }
            }));
          });
        }
        // Tables
        else if (tagName === 'table') {
          const rows: TableRow[] = [];
          const tableRows = el.querySelectorAll('tr');
          
          tableRows.forEach(tr => {
            const cells: TableCell[] = [];
            const tableCells = tr.querySelectorAll('th, td');
            
            tableCells.forEach(cell => {
              const isHeader = cell.tagName.toLowerCase() === 'th';
              cells.push(new TableCell({
                children: [new Paragraph({
                  children: [new TextRun({
                    text: cell.textContent || '',
                    bold: isHeader
                  })]
                })],
                shading: isHeader ? { fill: 'E0E0E0' } : undefined
              }));
            });
            
            if (cells.length > 0) {
              rows.push(new TableRow({ children: cells }));
            }
          });
          
          if (rows.length > 0) {
            elements.push(new Table({
              rows: rows,
              width: { size: 100, type: WidthType.PERCENTAGE }
            }));
          }
        }
        // Horizontal rule
        else if (tagName === 'hr') {
          elements.push(new Paragraph({
            text: '',
            border: {
              bottom: {
                color: 'CCCCCC',
                space: 1,
                style: 'single',
                size: 6
              }
            },
            spacing: { before: 120, after: 120 }
          }));
        }
        // Process children for divs and other containers
        else if (tagName === 'div' || !['script', 'style', 'svg'].includes(tagName)) {
          el.childNodes.forEach(child => {
            elements.push(...parseNode(child));
          });
        }
      }
      
      return elements;
    };
    
    // Parse all content
    element.childNodes.forEach(node => {
      sections.push(...parseNode(node));
    });
    
    // Create document
    const doc = new Document({
      sections: [{
        properties: {},
        children: sections.length > 0 ? sections : [new Paragraph('No content')]
      }],
      numbering: {
        config: [{
          reference: 'default-numbering',
          levels: [{
            level: 0,
            format: 'decimal',
            text: '%1.',
            alignment: AlignmentType.LEFT
          }]
        }]
      }
    });
    
    // Generate and save
    const blob = await Packer.toBlob(doc);
    saveAs(blob, filename);
    
    return true;
  } catch (error) {
    console.error("Error exporting to Word:", error);
    throw new Error("Failed to export Word document");
  }
}
