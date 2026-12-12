/* ========================================
   PORTFOLIO V3.0 — NEURAL-NETWORK.JS
   Canvas AI Neural Network Visualization
   ======================================== */

const NeuralNetwork = (() => {
  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let nodes = [];
  let rafId = null;
  let isRunning = false;
  let isTabHidden = false;
  let resizeTimeout = null;
  let mouseX = null;
  let mouseY = null;
  let canvasRect = null;
  let reducedMotion = false;

  const config = {
    nodeCount: 25,
    connectionDistance: 150,
    nodeSpeed: 0.5,
    lineColor: "",
    nodeColor: "",
    lineWidth: 1
  };

  const refreshColors = () => {
    const styles = getComputedStyle(document.documentElement);
    const accent1 = styles.getPropertyValue("--accent-1-rgb").trim() || "59, 130, 246";
    const accent2 = styles.getPropertyValue("--accent-2-rgb").trim() || accent1;
    config.lineColor = `rgba(${accent1}, 0.28)`;
    config.nodeColor = `rgba(${accent2}, 0.85)`;
    if (reducedMotion && ctx && canvas) draw(false);
  };

  const init = (canvasElement) => {
    canvas = canvasElement;
    if (!canvas) return;

    ctx = canvas.getContext("2d");
    if (!ctx) return;

    const parent = canvas.parentElement;
    refreshColors();
    reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const isMobile = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);

    config.nodeCount = reducedMotion || isMobile ? 12 : 25;

    window.addEventListener("resize", onResize);
    window.addEventListener("mousemove", onMouseMove);
    document.addEventListener("visibilitychange", onVisibilityChange);

    resize();
    if (!reducedMotion) start();
  };

  const onMouseMove = (e) => {
    if (!canvasRect) return;
    mouseX = e.clientX - canvasRect.left;
    mouseY = e.clientY - canvasRect.top;
  };

  const resize = () => {
    if (!canvas || !canvas.parentElement) return;
    width = canvas.parentElement.clientWidth || 420;
    height = canvas.parentElement.clientHeight || 420;
    canvasRect = canvas.getBoundingClientRect();

    // Handle device pixel ratio for crisp rendering
    const dpr = window.devicePixelRatio || 1;
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.scale(dpr, dpr);

    initNodes();
    if (reducedMotion) draw(false);
  };

  const initNodes = () => {
    nodes = [];
    for (let i = 0; i < config.nodeCount; i++) {
      nodes.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * config.nodeSpeed,
        vy: (Math.random() - 0.5) * config.nodeSpeed,
        radius: Math.random() * 2 + 1
      });
    }
  };

  const start = () => {
    if (isRunning || reducedMotion) return;
    isRunning = true;
    draw();
  };

  const stop = () => {
    isRunning = false;
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  };

  const destroy = () => {
    stop();
    window.removeEventListener("resize", onResize);
    window.removeEventListener("mousemove", onMouseMove);
    document.removeEventListener("visibilitychange", onVisibilityChange);
    mouseX = null;
    mouseY = null;
    if (ctx) {
      ctx.clearRect(0, 0, width, height);
    }
  };

  const draw = (animate = true) => {
    if ((animate && !isRunning) || isTabHidden || !ctx || !canvas) return;

    ctx.clearRect(0, 0, width, height);

    // Draw connections
    ctx.strokeStyle = config.lineColor;
    ctx.lineWidth = config.lineWidth;

    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i].x - nodes[j].x;
        const dy = nodes[i].y - nodes[j].y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < config.connectionDistance) {
          ctx.beginPath();
          ctx.moveTo(nodes[i].x, nodes[i].y);
          ctx.lineTo(nodes[j].x, nodes[j].y);
          ctx.globalAlpha = 1 - dist / config.connectionDistance;
          ctx.stroke();
        }
      }
    }

    ctx.globalAlpha = 1;

    // Draw nodes
    for (const node of nodes) {
      if (animate) {
        node.x += node.vx;
        node.y += node.vy;
      }

      // Fareye tepki: düğümleri imleçten hafif kaçırt
      if (animate && mouseX != null && mouseY != null) {
        const dx = node.x - mouseX;
        const dy = node.y - mouseY;
        const dist = Math.hypot(dx, dy);
        if (dist > 0 && dist < 150) {
          const force = (150 - dist) / 150 * 1.6;
          node.x += (dx / dist) * force;
          node.y += (dy / dist) * force;
        }
      }

      if (node.x < 0 || node.x > width) node.vx *= -1;
      if (node.y < 0 || node.y > height) node.vy *= -1;

      ctx.beginPath();
      ctx.arc(node.x, node.y, node.radius, 0, Math.PI * 2);
      ctx.fillStyle = config.nodeColor;
      ctx.fill();
    }

    ctx.globalAlpha = 1;
    if (animate) rafId = requestAnimationFrame(draw);
  };

  const onResize = () => {
    if (resizeTimeout) clearTimeout(resizeTimeout);
    resizeTimeout = setTimeout(resize, 150);
  };

  const onVisibilityChange = () => {
    isTabHidden = document.hidden;
    if (!isTabHidden) {
      start(); // Always attempt to restart when tab becomes visible
    }
  };

  return {
    init,
    start,
    stop,
    destroy,
    refreshColors
  };
})();

window.NeuralNetwork = NeuralNetwork;

