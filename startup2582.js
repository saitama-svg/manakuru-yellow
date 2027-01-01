
// v99：大小・軌道・タイミングの異なる光の粒と、サイト表示を同期させる。
(function finishStartupSplash(){
  const splash = document.getElementById('startupSplash');
  if (!splash) return;
  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) { splash.remove(); return; }

  const particleLayer = document.getElementById('startupSplashParticles');
  if (particleLayer) {
    const isSmallScreen = window.matchMedia && window.matchMedia('(max-width: 620px)').matches;
    const count = isSmallScreen ? 32 : 50;
    const minDimension = Math.min(window.innerWidth || 390, window.innerHeight || 800);
    const colors = ['gold','gold','gold','white','white','mint','amber'];
    for (let i = 0; i < count; i++) {
      // 角度に加えて接線方向のゆらぎを加え、直線的・整列した印象を避ける。
      const angle = Math.random() * Math.PI * 2;
      const distance = Math.round(minDimension * (0.14 + Math.random() * 0.31));
      const curve = Math.round((Math.random() - 0.5) * minDimension * 0.13);
      const tangentX = -Math.sin(angle) * curve;
      const tangentY = Math.cos(angle) * curve;
      const dx = Math.round(Math.cos(angle) * distance + tangentX * 0.28);
      const dy = Math.round(Math.sin(angle) * distance + tangentY * 0.28);
      const midX = Math.round(dx * (0.29 + Math.random() * 0.10));
      const midY = Math.round(dy * (0.29 + Math.random() * 0.10));
      const bendX = Math.round(tangentX * (0.25 + Math.random() * 0.35));
      const bendY = Math.round(tangentY * (0.25 + Math.random() * 0.35));
      const farX = Math.round(dx * (0.76 + Math.random() * 0.06) - bendX * 0.20);
      const farY = Math.round(dy * (0.76 + Math.random() * 0.06) - bendY * 0.20);
      const isGlow = i % 8 === 0;
      const isDust = !isGlow && i % 3 === 0;
      const size = isGlow ? 4.0 + Math.random() * 2.0 : isDust ? 1.4 + Math.random() * 1.3 : 2.0 + Math.random() * 2.2;
      const delay = (Math.random() * 0.24).toFixed(3);
      const duration = (1.02 + Math.random() * 0.28).toFixed(3);
      const particle = document.createElement('span');
      particle.className = 'startup-splash-particle startup-splash-particle--' + colors[Math.floor(Math.random() * colors.length)];
      if (isGlow) particle.classList.add('is-glow');
      if (isDust) particle.classList.add('is-dust');
      if (i % 6 === 0) particle.classList.add('is-soft');
      particle.style.setProperty('--dx', dx + 'px');
      particle.style.setProperty('--dy', dy + 'px');
      particle.style.setProperty('--mid-x', midX + 'px');
      particle.style.setProperty('--mid-y', midY + 'px');
      particle.style.setProperty('--bend-x', bendX + 'px');
      particle.style.setProperty('--bend-y', bendY + 'px');
      particle.style.setProperty('--far-x', farX + 'px');
      particle.style.setProperty('--far-y', farY + 'px');
      particle.style.setProperty('--size', size.toFixed(1) + 'px');
      particle.style.setProperty('--delay', delay + 's');
      particle.style.setProperty('--duration', duration + 's');
      particle.style.setProperty('--spin', Math.round((Math.random() - 0.5) * 150) + 'deg');
      particle.style.setProperty('--mid-spin', Math.round((Math.random() - 0.5) * 28) + 'deg');
      particle.style.setProperty('--peak-opacity', (0.48 + Math.random() * 0.38).toFixed(2));
      particleLayer.appendChild(particle);
    }
  }

  // ロゴが見える時間を確保してから退出演出を開始。背景のフェード、粒の余韻、アプリ表示を同期。
  window.setTimeout(() => {
    splash.classList.add('is-leaving');
    // 最も遅い粒のアニメーションが終わるまでスプラッシュを残す。
    window.setTimeout(() => splash.remove(), 1580);
  }, 2020);
})();
