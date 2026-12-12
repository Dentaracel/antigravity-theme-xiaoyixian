/* Minimalist Custom Theme (100% Local Renderer-Only, No Network, No OS/main.js Access) */
;(() => {
  'use strict';

  const STORAGE_KEY = 'ag_custom_theme_state_v1';
  const PRESETS = window.__AG_THEME_PRESETS__ || {
    defaultPreset: 'midnight-violet',
    presets: {
      'midnight-violet': {
        name: 'Midnight Violet',
        bgGradient: 'linear-gradient(155deg, #090512 0%, #120924 48%, #1a0d33 100%)',
        glowPrimary: 'rgba(168, 85, 247, 0.28)',
        glowSecondary: 'rgba(124, 58, 237, 0.20)',
        starColor: '216, 180, 254',
        panelBg: 'rgba(18, 10, 34, 0.68)',
        panelBorder: 'rgba(167, 139, 250, 0.18)',
        accentColor: '#a855f7'
      }
    }
  };

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
      return {
        enabled: saved.enabled !== false,
        preset: PRESETS.presets[saved.preset] ? saved.preset : PRESETS.defaultPreset
      };
    } catch {
      return { enabled: true, preset: PRESETS.defaultPreset };
    }
  }

  function saveState(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
  }

  let state = loadState();
  let animFrame = null;
  let stars = [];

  function ensureElements() {
    if (document.getElementById('ag-custom-theme-style')) return;

    const style = document.createElement('style');
    style.id = 'ag-custom-theme-style';
    document.head.appendChild(style);

    const layer = document.createElement('div');
    layer.id = 'ag-custom-theme-layer';
    const glow = document.createElement('div');
    glow.id = 'ag-theme-glow';
    const canvas = document.createElement('canvas');
    canvas.id = 'ag-theme-stars';
    layer.appendChild(glow);
    layer.appendChild(canvas);
    document.body.prepend(layer);
  }

  function applyTheme() {
    ensureElements();
    const style = document.getElementById('ag-custom-theme-style');
    const layer = document.getElementById('ag-custom-theme-layer');
    const p = PRESETS.presets[state.preset] || Object.values(PRESETS.presets)[0];

    if (!state.enabled) {
      layer.style.display = 'none';
      style.textContent = '';
      if (animFrame) {
        cancelAnimationFrame(animFrame);
        animFrame = null;
      }
      return;
    }

    layer.style.display = 'block';
    style.textContent = `
      #ag-custom-theme-layer {
        position: fixed;
        inset: 0;
        z-index: 0;
        pointer-events: none;
        background: ${p.bgGradient};
        overflow: hidden;
      }
      #ag-theme-glow {
        position: absolute;
        inset: -5%;
        background:
          radial-gradient(circle at 75% 22%, ${p.glowPrimary} 0%, transparent 48%),
          radial-gradient(circle at 22% 78%, ${p.glowSecondary} 0%, transparent 52%);
        animation: agNebulaShift 16s ease-in-out infinite;
      }
      #ag-theme-stars {
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
      }
      @keyframes agNebulaShift {
        0%, 100% { transform: translate(0, 0) scale(1); }
        50% { transform: translate(-2%, 2%) scale(1.04); }
      }
      body, #root, .monaco-workbench,
      .monaco-workbench .part.editor,
      .monaco-workbench .part.editor > .content,
      .monaco-workbench .editor-container,
      .monaco-workbench .monaco-editor,
      .monaco-workbench .monaco-editor-background,
      .monaco-workbench .monaco-editor .margin,
      .monaco-workbench .part.editor .title.tabs,
      .monaco-workbench .part.editor .tabs-and-actions-container,
      .monaco-workbench .part.editor .tabs-container,
      .monaco-workbench .part.editor .tab,
      .monaco-workbench .part.editor .breadcrumbs-control,
      .monaco-workbench .part.editor .breadcrumbs-below-tabs,
      .monaco-workbench .part.editor .monaco-breadcrumbs,
      .monaco-workbench .monaco-editor .sticky-line-content,
      .monaco-workbench .monaco-editor .minimap,
      .monaco-workbench .monaco-editor .minimap-shadow-visible,
      .monaco-workbench .part.auxiliarybar,
      .monaco-workbench .part.titlebar,
      .monaco-workbench .part.titlebar .titlebar-right,
      .monaco-workbench .part.titlebar .window-controls-container,
      .monaco-workbench .part.statusbar {
        background-color: transparent !important;
      }
      .monaco-workbench {
        position: relative;
        z-index: 1;
      }
      .monaco-workbench .part.editor .tab.active,
      .monaco-workbench .monaco-editor .sticky-widget,
      .monaco-menu-container,
      .monaco-menu,
      .quick-input-widget {
        background-color: ${p.panelBg} !important;
        backdrop-filter: blur(12px);
        border-color: ${p.panelBorder} !important;
      }
      .quick-input-widget .monaco-list-rows {
        background-color: transparent !important;
      }
      .monaco-menu .monaco-action-bar.vertical .action-menu-item:hover,
      .monaco-menu .monaco-action-bar.vertical .action-item.focused .action-menu-item,
      .quick-input-widget .monaco-list-row.focused {
        background-color: ${p.glowPrimary} !important;
      }
      .monaco-workbench .part.sidebar,
      .monaco-workbench .part.panel,
      .monaco-workbench .part.auxiliarybar,
      .monaco-workbench .part.activitybar {
        background-color: ${p.panelBg} !important;
        backdrop-filter: blur(12px);
        border-color: ${p.panelBorder} !important;
      }
      .monaco-workbench .part.sidebar .monaco-list,
      .monaco-workbench .part.sidebar .monaco-list-rows,
      .monaco-workbench .part.sidebar .monaco-pane-view,
      .monaco-workbench .part.sidebar .pane-body,
      .monaco-workbench .part.sidebar .pane-header,
      .monaco-workbench .part.sidebar > .title,
      .monaco-workbench .part.sidebar .explorer-folders-view,
      .monaco-workbench .part.auxiliarybar > .title,
      .monaco-workbench .part.auxiliarybar > .content,
      .monaco-workbench .part.auxiliarybar .composite.viewlet {
        background-color: transparent !important;
      }
      .monaco-workbench .part.auxiliarybar webview,
      .monaco-workbench .part.auxiliarybar iframe {
        opacity: 0.85 !important;
      }
      :root, .monaco-workbench {
        --vscode-sideBar-background: transparent !important;
        --vscode-editor-background: transparent !important;
        --vscode-panel-background: transparent !important;
        --vscode-editorGroupHeader-tabsBackground: transparent !important;
        --vscode-breadcrumb-background: transparent !important;
        --vscode-editorStickyScroll-background: transparent !important;
        --vscode-minimap-background: transparent !important;
        --vscode-menu-background: ${p.panelBg} !important;
        --vscode-menu-border: ${p.panelBorder} !important;
        --vscode-menu-selectionBackground: ${p.glowPrimary} !important;
        --vscode-quickInput-background: ${p.panelBg} !important;
        --vscode-quickInputList-focusBackground: ${p.glowPrimary} !important;
        --vscode-focusBorder: ${p.accentColor} !important;
        --vscode-list-hoverBackground: ${p.glowSecondary} !important;
        --vscode-list-activeSelectionBackground: ${p.glowPrimary} !important;
        --vscode-list-inactiveSelectionBackground: ${p.glowSecondary} !important;
        --vscode-list-focusOutline: ${p.accentColor} !important;
      }
      /* Wavy curved lavender ribbon divider */
      .monaco-workbench .monaco-sash.vertical {
        width: 18px !important;
        margin-left: -8px !important;
        background-color: transparent !important;
        background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='18' height='120' viewBox='0 0 18 120'%3E%3Cpath d='M9 0 C 16 20, 2 40, 9 60 C 16 80, 2 100, 9 120' fill='none' stroke='rgba(196,155,255,0.45)' stroke-width='1.3'/%3E%3Cpath d='M9 0 C 2 20, 16 40, 9 60 C 2 80, 16 100, 9 120' fill='none' stroke='rgba(167,139,250,0.28)' stroke-width='1'/%3E%3Ccircle cx='9' cy='30' r='1.3' fill='rgba(233,213,255,0.8)'/%3E%3Ccircle cx='9' cy='90' r='1.1' fill='rgba(216,180,254,0.7)'/%3E%3C/svg%3E") !important;
        background-repeat: repeat-y !important;
        background-position: center !important;
        filter: drop-shadow(0 0 6px ${p.glowPrimary});
      }
      .monaco-workbench .monaco-sash.horizontal {
        background: linear-gradient(90deg, transparent, ${p.panelBorder}, ${p.glowPrimary}, ${p.panelBorder}, transparent) !important;
        height: 2px !important;
      }
      .monaco-workbench .part.editor .tab.active,
      .monaco-workbench .monaco-editor .sticky-widget,
      .monaco-menu-container,
      .monaco-menu,
      .quick-input-widget {
        background-color: ${p.panelBg} !important;
        backdrop-filter: blur(12px);
        border-color: ${p.panelBorder} !important;
      }
      .quick-input-widget .monaco-list-rows {
        background-color: transparent !important;
      }
      .monaco-menu .monaco-action-bar.vertical .action-menu-item:hover,
      .monaco-menu .monaco-action-bar.vertical .action-item.focused .action-menu-item,
      .quick-input-widget .monaco-list-row.focused {
        background-color: ${p.glowPrimary} !important;
      }
      .monaco-workbench .part.sidebar,
      .monaco-workbench .part.auxiliarybar {
        border-left: 1px solid ${p.panelBorder} !important;
        border-right: 1px solid ${p.panelBorder} !important;
      }
      .monaco-workbench .part.sidebar {
        position: relative;
        overflow: hidden;
      }
      .monaco-workbench .part.sidebar::before {
        content: '';
        position: absolute;
        inset: 0;
        background-image: url('./ag-custom-character.png');
        background-position: bottom center;
        background-size: auto 58%;
        background-repeat: no-repeat;
        opacity: 0.45;
        pointer-events: none;
        z-index: 0;
      }
      .monaco-workbench .part.sidebar > * {
        position: relative;
        z-index: 1;
      }
    `;

    startStars(p.starColor);
  }

  function startStars(starRgb) {
    const canvas = document.getElementById('ag-theme-stars');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    function resize() {
      canvas.width = window.innerWidth * devicePixelRatio;
      canvas.height = window.innerHeight * devicePixelRatio;
      ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
      stars = Array.from({ length: 36 }, () => ({
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        r: Math.random() * 1.4 + 0.4,
        vx: (Math.random() - 0.5) * 0.22,
        vy: -Math.random() * 0.22 - 0.05,
        a: Math.random() * 0.55 + 0.2,
        phase: Math.random() * Math.PI * 2
      }));
    }

    if (stars.length === 0) resize();
    window.removeEventListener('resize', resize);
    window.addEventListener('resize', resize);

    if (animFrame) cancelAnimationFrame(animFrame);
    function draw() {
      if (!state.enabled) return;
      const w = window.innerWidth;
      const h = window.innerHeight;
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.x += s.vx;
        s.y += s.vy;
        s.phase += 0.02;
        if (s.y < -4) { s.y = h + 4; s.x = Math.random() * w; }
        if (s.x < -4) s.x = w + 4;
        if (s.x > w + 4) s.x = -4;

        const alpha = s.a * (0.65 + 0.35 * Math.sin(s.phase));
        ctx.fillStyle = `rgba(${starRgb}, ${alpha.toFixed(2)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
      animFrame = requestAnimationFrame(draw);
    }
    draw();
  }

  // Shortcut: Alt+Shift+T to toggle theme ON/OFF
  window.addEventListener('keydown', (e) => {
    if (e.altKey && e.shiftKey && e.code === 'KeyT') {
      e.preventDefault();
      state.enabled = !state.enabled;
      saveState(state);
      applyTheme();
    }
  });

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', applyTheme);
  } else {
    applyTheme();
  }
})();
