import React, { useState, useEffect } from 'react';
import { Sun, Moon, Upload, Download } from 'lucide-react';
import PDFViewer from './components/PDFViewer';
import Controls from './components/Controls';
import GradientASCII from './components/GradientASCII';
import './index.css';
import { exportFilteredPDF } from './utils/pdfExport';

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  
  // Filter states
  const defaultFilters = {
    hue: 0,
    saturation: 100,
    contrast: 100,
    brightness: 100,
    exposure: 0,
    temperature: 0,
    tint: 0,
    shadows: 0,
    highlights: 0,
    blacks: 0,
    whites: 0,
    sharpness: 0,
    blur: 0,
    opacity: 100,
    presetInvert: false,
    presetGrayscale: false,
    presetSepia: false,
    presetWarm: false,
    presetCool: false
  };

  const [filters, setFilters] = useState(defaultFilters);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState({ current: 0, total: 0 });

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'application/pdf') {
      setPdfFile(file);
    } else {
      alert('Please upload a valid PDF file.');
    }
  };

  const handleExport = async () => {
    if (!pdfFile || isExporting) return;
    setIsExporting(true);
    setExportProgress({ current: 0, total: 0 });
    try {
      await exportFilteredPDF(pdfFile, filters, (current, total) => {
        setExportProgress({ current, total });
      });
    } catch (error) {
      console.error("Export failed:", error);
      alert("Export failed. See console for details.");
    } finally {
      setIsExporting(false);
      setExportProgress({ current: 0, total: 0 });
    }
  };

  const handleReset = () => {
    setFilters(defaultFilters);
  };

  return (
    <div className="app-container" style={{ position: 'relative' }}>
      <div style={{ position: 'fixed', inset: 0, zIndex: 0, pointerEvents: 'none', opacity: pdfFile ? 0.35 : 0.9 }}>
        <GradientASCII
          colors={['#1f1d28', '#3a3448', '#6b627f', '#2a2634']}
          shape="horizon"
          characters=" .·•●"
          cellSize={15}
          density={0.8}
          glow={0.3}
          depthOfField={0.4}
          flicker={0.3}
          scale={1.2}
          speed={0.6}
          gradientOpacity={0.8}
          variation={6}
        />
      </div>
      <main className="main-content" style={{ position: 'relative', zIndex: 1, justifyContent: pdfFile ? 'flex-start' : 'center', alignItems: pdfFile ? 'stretch' : 'center', paddingTop: pdfFile ? '0' : '0' }}>
        {pdfFile ? (
          <>
            <aside className="sidebar">
              <Controls 
                filters={filters} 
                setFilters={setFilters} 
                onReset={handleReset} 
                onExport={handleExport}
                onUpload={() => document.getElementById('file-upload').click()}
                isExporting={isExporting}
                exportProgress={exportProgress}
              />
              {/* Hidden file input used by Controls and Welcome screen */}
              <input 
                id="file-upload" 
                type="file" 
                accept="application/pdf" 
                style={{ display: 'none' }} 
                onChange={handleFileUpload} 
              />
            </aside>
            <section className="preview-area">
              <PDFViewer file={pdfFile} filters={filters} />
            </section>
          </>
        ) : (
          <div className="brutal-card" style={{ textAlign: 'center', maxWidth: '460px', padding: '44px 36px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <span className="kicker" style={{ marginBottom: '12px' }}>// local pdf tool</span>
            <h2 style={{ marginBottom: '12px', fontSize: '2rem', fontWeight: '700', letterSpacing: '-0.02em' }}>PDFilter</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '28px', lineHeight: '1.6', fontSize: '1rem' }}>
              Apply filters to a PDF without uploading it anywhere.
            </p>
            <button className="brutal-btn primary" onClick={() => document.getElementById('file-upload-main').click()} style={{ fontSize: '0.95rem', padding: '12px 28px' }}>
              <Upload size={16} /> Select a PDF
            </button>
            <input 
              id="file-upload-main" 
              type="file" 
              accept="application/pdf" 
              style={{ display: 'none' }} 
              onChange={handleFileUpload} 
            />
          </div>
        )}
      </main>
      <footer style={{
        padding: '14px 24px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        flexWrap: 'wrap',
        gap: '8px',
        borderTop: '1px solid var(--border-color)',
        backgroundColor: 'var(--bg-color)',
        color: 'var(--text-muted)',
        fontSize: '0.8rem',
        zIndex: 10
      }}>
        <div>
          PDFilter · <a href="https://github.com/SunTzv" target="_blank" rel="noopener noreferrer" style={{ color: 'var(--text-color)', textDecoration: 'none' }}>SunTzv</a>
        </div>
        <div className="kicker" style={{ fontSize: '0.75rem' }}>
          // runs locally in your browser
        </div>
      </footer>
    </div>
  );
}

export default App;
