import React, { useState, useEffect } from 'react';
import RubberSegment from './RubberSegment';
import { Upload, Download, RotateCcw, ChevronDown, ChevronRight, Loader2, X } from 'lucide-react';

const useIsMobile = () => {
  const [isMobile, setIsMobile] = useState(false);
  useEffect(() => {
    const checkIsMobile = () => setIsMobile(window.innerWidth <= 768);
    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);
    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);
  return isMobile;
};

const Slider = ({ label, value, onChange, min = 0, max = 200, step = 1, unit = '%' }) => (
  <div className="brutal-slider-container">
    <div className="brutal-slider-header">
      <span>{label}</span>
      <span>{value}{unit}</span>
    </div>
    <input
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      onChange={(e) => onChange(Number(e.target.value))}
    />
  </div>
);

const PresetToggle = ({ label, active, onClick }) => (
  <button 
    className={`brutal-btn ${active ? 'highlight' : ''}`} 
    onClick={onClick}
    style={{ flex: '1 1 45%', fontSize: '0.8rem', padding: '8px', justifyContent: 'center', marginBottom: '8px' }}
  >
    {label}
  </button>
);

const ControlGroup = ({ title, children, defaultOpen = false }) => {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="brutal-panel" style={{ marginBottom: '12px' }}>
      <h3 
        onClick={() => setIsOpen(!isOpen)}
        style={{ 
          marginBottom: isOpen ? '14px' : '0', fontSize: '0.9rem', fontWeight: '600',
          borderBottom: isOpen ? '1px solid var(--border-color)' : 'none', 
          paddingBottom: isOpen ? '10px' : '0', cursor: 'pointer',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center', userSelect: 'none'
        }}
      >
        {title}
        {isOpen ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
      </h3>
      {isOpen && children}
    </div>
  );
};

// Render Helpers to keep code DRY
const RenderPresets = ({ filters, togglePreset }) => (
  <div className="presets-container" style={{ gap: '8px' }}>
    <PresetToggle label="Invert" active={filters.presetInvert} onClick={() => togglePreset('presetInvert')} />
    <PresetToggle label="Grayscale" active={filters.presetGrayscale} onClick={() => togglePreset('presetGrayscale')} />
    <PresetToggle label="Sepia" active={filters.presetSepia} onClick={() => togglePreset('presetSepia')} />
    <PresetToggle label="Warm" active={filters.presetWarm} onClick={() => togglePreset('presetWarm')} />
    <PresetToggle label="Cool" active={filters.presetCool} onClick={() => togglePreset('presetCool')} />
  </div>
);

const RenderBasic = ({ filters, handleChange }) => (
  <>
    <Slider label="Brightness" value={filters.brightness} onChange={(v) => handleChange('brightness', v)} />
    <Slider label="Contrast" value={filters.contrast} onChange={(v) => handleChange('contrast', v)} />
    <Slider label="Exposure" value={filters.exposure} min={-100} max={100} onChange={(v) => handleChange('exposure', v)} unit="" />
    <Slider label="Opacity" value={filters.opacity} onChange={(v) => handleChange('opacity', v)} />
  </>
);

const RenderColor = ({ filters, handleChange }) => (
  <>
    <Slider label="Saturation" value={filters.saturation} min={0} max={200} onChange={(v) => handleChange('saturation', v)} />
    <Slider label="Hue" value={filters.hue} min={-180} max={180} unit="°" onChange={(v) => handleChange('hue', v)} />
    <Slider label="Temperature" value={filters.temperature} min={-100} max={100} unit="" onChange={(v) => handleChange('temperature', v)} />
    <Slider label="Tint" value={filters.tint} min={-100} max={100} unit="" onChange={(v) => handleChange('tint', v)} />
  </>
);

const RenderLight = ({ filters, handleChange }) => (
  <>
    <Slider label="Highlights" value={filters.highlights} min={-100} max={100} unit="" onChange={(v) => handleChange('highlights', v)} />
    <Slider label="Shadows" value={filters.shadows} min={-100} max={100} unit="" onChange={(v) => handleChange('shadows', v)} />
    <Slider label="Whites" value={filters.whites} min={-100} max={100} unit="" onChange={(v) => handleChange('whites', v)} />
    <Slider label="Blacks" value={filters.blacks} min={-100} max={100} unit="" onChange={(v) => handleChange('blacks', v)} />
  </>
);

const RenderDetail = ({ filters, handleChange }) => (
  <>
    <Slider label="Sharpness" value={filters.sharpness} min={0} max={100} unit="" onChange={(v) => handleChange('sharpness', v)} />
    <Slider label="Blur" value={filters.blur} min={0} max={20} unit="px" onChange={(v) => handleChange('blur', v)} />
  </>
);


// DESKTOP CONTROLS (Accordion Style)
const DesktopControls = ({ filters, handleChange, togglePreset, onReset, onExport, onUpload, isExporting, exportProgress }) => {
  const exportLabel = isExporting
    ? (exportProgress.total > 0 ? `Exporting ${exportProgress.current}/${exportProgress.total}...` : 'Exporting...')
    : 'Export';

  return (
    <div style={{ paddingBottom: '24px' }}>
      <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
        <h2 style={{ fontSize: '1.35rem', fontWeight: '700', letterSpacing: '-0.02em', color: 'var(--text-color)' }}>PDFilter</h2>
      </div>

      <div style={{ display: 'flex', gap: '8px', marginBottom: '20px' }}>
        <button className="brutal-btn" style={{ flex: 1 }} onClick={onUpload} disabled={isExporting}>
          <Upload size={15} /> New File
        </button>
        <button className="brutal-btn primary" style={{ flex: 1 }} onClick={onExport} disabled={isExporting}>
          {isExporting ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={15} />}
          {exportLabel}
        </button>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
        <span className="kicker">// filters</span>
        <button className="brutal-btn" onClick={onReset} style={{ fontSize: '0.78rem', padding: '5px 10px' }}>
          <RotateCcw size={13} /> Reset All
        </button>
      </div>

      <ControlGroup title="Presets" defaultOpen={true}>
        <RenderPresets filters={filters} togglePreset={togglePreset} />
      </ControlGroup>
      <ControlGroup title="Basic Adjustments">
        <RenderBasic filters={filters} handleChange={handleChange} />
      </ControlGroup>
      <ControlGroup title="Color & Tone">
        <RenderColor filters={filters} handleChange={handleChange} />
      </ControlGroup>
      <ControlGroup title="Highlights & Shadows">
        <RenderLight filters={filters} handleChange={handleChange} />
      </ControlGroup>
      <ControlGroup title="Detail">
        <RenderDetail filters={filters} handleChange={handleChange} />
      </ControlGroup>
    </div>
  );
};


// MOBILE CONTROLS (Top Action Bar + Bottom RubberSegment)
const MobileControls = ({ filters, handleChange, togglePreset, onReset, onExport, onUpload, isExporting, exportProgress }) => {
  const [activeTab, setActiveTab] = useState(null);
  const exportLabel = isExporting
    ? (exportProgress.total > 0 ? `${exportProgress.current}/${exportProgress.total}...` : '...')
    : 'Export';

  const tabItems = [
    { id: 'presets', label: 'Presets' },
    { id: 'basic', label: 'Basic' },
    { id: 'color', label: 'Color' },
    { id: 'light', label: 'Light' },
    { id: 'detail', label: 'Detail' },
  ];

  const handleSegmentChange = (label) => {
    const found = tabItems.find((t) => t.label === label);
    if (!found) return;
    setActiveTab((prev) => (prev === found.id ? null : found.id));
  };

  const activeLabel = activeTab ? tabItems.find((t) => t.id === activeTab)?.label : undefined;

  return (
    <div className="mobile-controls">
      {/* Slim fixed top bar combining brand + actions */}
      <div className="mobile-action-bar">
        <div className="mobile-brand">
          <span>PDFilter</span>
          <a href="https://github.com/SunTzv" target="_blank" rel="noopener noreferrer">SunTzv</a>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            className="brutal-btn"
            style={{ width: '34px', height: '34px', padding: 0 }}
            onClick={onUpload}
            disabled={isExporting}
            aria-label="New PDF"
          >
            <Upload size={15} />
          </button>
          <button
            className="brutal-btn"
            style={{ width: '34px', height: '34px', padding: 0 }}
            onClick={onReset}
            aria-label="Reset filters"
          >
            <RotateCcw size={15} />
          </button>
          <button
            className="brutal-btn primary"
            style={{ height: '34px', padding: '0 14px', fontSize: '0.8rem' }}
            onClick={onExport}
            disabled={isExporting}
          >
            {isExporting ? <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} /> : <Download size={14} />}
            {exportLabel}
          </button>
        </div>
      </div>

      {/* ACTIVE TAB CONTENT OVERLAY */}
      {activeTab && (
        <div className="mobile-overlay-panel brutal-panel">
          <div className="mobile-panel-header">
            <h3 className="mobile-panel-title">
              {activeTab === 'presets' && 'Presets'}
              {activeTab === 'basic' && 'Basic Adjustments'}
              {activeTab === 'color' && 'Color & Tone'}
              {activeTab === 'light' && 'Highlights & Shadows'}
              {activeTab === 'detail' && 'Detail'}
            </h3>
            <button
              type="button"
              className="mobile-panel-close"
              onClick={() => setActiveTab(null)}
              aria-label="Close panel"
            >
              <X size={16} />
            </button>
          </div>
          {activeTab === 'presets' && <RenderPresets filters={filters} togglePreset={togglePreset} />}
          {activeTab === 'basic' && <RenderBasic filters={filters} handleChange={handleChange} />}
          {activeTab === 'color' && <RenderColor filters={filters} handleChange={handleChange} />}
          {activeTab === 'light' && <RenderLight filters={filters} handleChange={handleChange} />}
          {activeTab === 'detail' && <RenderDetail filters={filters} handleChange={handleChange} />}
        </div>
      )}

      {/* RUBBER SEGMENT BOTTOM BAR */}
      <div className="bottom-nav-bar">
        <RubberSegment
          items={tabItems.map((t) => t.label)}
          value={activeLabel}
          onChange={handleSegmentChange}
          trackColor="#1c1c1e"
          thumbColor="#fafafa"
          textColor="#fafafa"
          activeTextColor="#18181b"
          size="md"
          radius={13}
          inset={4}
          equalSlots
          stretch={100}
          squash={3}
          speed={1}
          glide={75}
          draggable
        />
      </div>
    </div>
  );
};


const Controls = ({ filters, setFilters, onReset, onExport, onUpload, isExporting = false, exportProgress = { current: 0, total: 0 } }) => {
  const isMobile = useIsMobile();

  const handleChange = (key, value) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };
  
  const togglePreset = (key) => {
    setFilters(prev => {
      const newState = { ...prev, [key]: !prev[key] };
      if (key === 'presetWarm' && newState.presetWarm) newState.presetCool = false;
      if (key === 'presetCool' && newState.presetCool) newState.presetWarm = false;
      return newState;
    });
  };

  const props = { filters, handleChange, togglePreset, onReset, onExport, onUpload, isExporting, exportProgress };

  return isMobile ? <MobileControls {...props} /> : <DesktopControls {...props} />;
};

export default Controls;
