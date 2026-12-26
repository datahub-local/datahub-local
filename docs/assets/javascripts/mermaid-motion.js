(function () {
  "use strict";

  var blocks = Array.prototype.slice.call(document.querySelectorAll("pre.mermaid-source"));
  if (blocks.length === 0) return;

  var MERMAID_URL = "https://unpkg.com/mermaid@11/dist/mermaid.min.js";
  var reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  var supportsAnimate =
    typeof Element !== "undefined" && typeof Element.prototype.animate === "function";
  var sequence = 0;

  function loadMermaid() {
    if (window.mermaid && typeof window.mermaid.render === "function") {
      return Promise.resolve(window.mermaid);
    }
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[data-mermaid-motion="true"]');
      if (existing) {
        existing.addEventListener("load", function () { resolve(window.mermaid); });
        existing.addEventListener("error", function () { reject(new Error("Mermaid failed to load")); });
        return;
      }
      var script = document.createElement("script");
      script.src = MERMAID_URL;
      script.async = true;
      script.dataset.mermaidMotion = "true";
      script.addEventListener("load", function () { resolve(window.mermaid); });
      script.addEventListener("error", function () { reject(new Error("Mermaid failed to load")); });
      document.head.appendChild(script);
    });
  }

  function renderFallback(item) {
    var pre = document.createElement("pre");
    pre.className = "mermaid-source mermaid-motion__fallback";
    var code = document.createElement("code");
    code.textContent = item.source;
    pre.appendChild(code);
    item.stage.replaceChildren(pre);
    item.replay.disabled = true;
    item.replay.textContent = "Unavailable";
  }

  var COLOR_PROPS = [
    "fill",
    "stroke",
    "stroke-width",
    "stroke-dasharray",
    "color",
    "background-color",
  ];

  function normalizeSvg(svg) {
    svg.querySelectorAll(".node").forEach(function (node) {
      var shape = Array.prototype.slice.call(node.children).find(function (child) {
        return !child.classList.contains("label");
      });

      node.querySelectorAll("[style]").forEach(function (element) {
        COLOR_PROPS.forEach(function (prop) {
          element.style.removeProperty(prop);
        });
        if (!element.getAttribute("style")) element.removeAttribute("style");
      });

      if (shape) {
        shape.style.setProperty("fill", "var(--mermaid-node-fill)", "important");
        shape.style.setProperty("stroke", "var(--mermaid-node-stroke)", "important");
        shape.style.setProperty("stroke-width", "1.2px", "important");
        if (shape.tagName.toLowerCase() === "rect") {
          shape.setAttribute("rx", "14");
          shape.setAttribute("ry", "14");
        }
      }

      node
        .querySelectorAll(".label, .label div, .nodeLabel, .nodeLabel p")
        .forEach(function (element) {
          element.style.setProperty("color", "var(--mermaid-node-text)", "important");
          element.style.setProperty("fill", "var(--mermaid-node-text)", "important");
        });
    });

    svg.querySelectorAll(".cluster > rect").forEach(function (rect) {
      rect.setAttribute("rx", "18");
      rect.setAttribute("ry", "18");
    });
    svg.querySelectorAll(".edgeLabel rect").forEach(function (rect) {
      rect.setAttribute("rx", "4");
      rect.setAttribute("ry", "4");
    });

    var svgRect = svg.getBoundingClientRect();
    var svgScale = svgRect.width && svg.viewBox.baseVal.width
      ? svg.viewBox.baseVal.width / svgRect.width
      : 1;
    svg.querySelectorAll(".cluster-label").forEach(function (label) {
      var fo = label.querySelector("foreignObject");
      var content = fo && (fo.querySelector(".nodeLabel") || fo.querySelector("p") || fo.firstElementChild);
      if (!fo || !content) return;
      var measured = Math.ceil(content.getBoundingClientRect().width * svgScale) + 2;
      var oldWidth = parseFloat(fo.getAttribute("width")) || 0;
      if (measured <= oldWidth + 1) return;
      fo.setAttribute("width", String(measured));
      var match = /translate\(([-\d.]+)[,\s]+([-\d.]+)\)/.exec(label.getAttribute("transform") || "");
      if (match) {
        var nextX = parseFloat(match[1]) - (measured - oldWidth) / 2;
        label.setAttribute("transform", "translate(" + nextX + ", " + match[2] + ")");
      }
    });
  }

  function collectAnimations(svg) {
    var edges = [];
    svg.querySelectorAll(
      ".edgePaths path, .flowchart-link, .edgePath path, path.transition, path.relation, path.relationshipLine",
    ).forEach(function (path) {
      if (edges.indexOf(path) === -1) edges.push(path);
    });
    var nodes = Array.prototype.slice.call(svg.querySelectorAll(".node"));
    var clusters = Array.prototype.slice.call(svg.querySelectorAll(".cluster"));
    return { edges: edges, nodes: nodes, clusters: clusters };
  }

  function cancelAnimations(item) {
    item.animations.forEach(function (animation) {
      try { animation.cancel(); } catch (error) {}
    });
    item.animations = [];
  }

  function playMotion(item) {
    cancelAnimations(item);
    if (reducedQuery.matches || !supportsAnimate || !item.svg) return;
    var ease = "cubic-bezier(0.16, 1, 0.3, 1)";
    item.clusters.forEach(function (cluster, index) {
      var animation = cluster.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 260, delay: 40 + index * 35, easing: ease, fill: "backwards" },
      );
      if (animation) item.animations.push(animation);
    });
    item.nodes.forEach(function (node, index) {
      var animation = node.animate(
        [{ opacity: 0 }, { opacity: 1 }],
        { duration: 300, delay: 80 + Math.min(index * 36, 540), easing: ease, fill: "backwards" },
      );
      if (animation) item.animations.push(animation);
    });
    item.edges.forEach(function (edge, index) {
      var length = 0;
      try { length = edge.getTotalLength ? edge.getTotalLength() : 0; } catch (error) { length = 0; }
      if (!length) return;
      var dash = length + " " + length;
      var animation = edge.animate(
        [
          { strokeDasharray: dash, strokeDashoffset: String(length) },
          { strokeDasharray: dash, strokeDashoffset: "0" },
        ],
        { duration: 520, delay: 150 + Math.min(index * 22, 360), easing: ease, fill: "backwards" },
      );
      if (animation) item.animations.push(animation);
    });
  }

  var DIAGRAM_SCALE = 0.8;

  function sizeSvg(item) {
    if (!item.svg || !item.svg.viewBox || !item.svg.viewBox.baseVal) return;
    var width = item.svg.viewBox.baseVal.width;
    if (!width) return;
    var target = Math.max(1, Math.round(width * DIAGRAM_SCALE));
    item.svg.style.maxWidth = "none";
    item.svg.style.width = target + "px";
    item.svg.style.height = "auto";
    item.svg.setAttribute("width", String(target));
  }

  function updateScrollable(items) {
    items.forEach(function (item) {
      item.wrapper.classList.toggle(
        "is-scrollable",
        item.stage.scrollWidth > item.stage.clientWidth + 2,
      );
    });
  }

  function syncReplayLabels(items) {
    items.forEach(function (item) {
      if (!item.svg) {
        item.replay.disabled = true;
        item.replay.textContent = "Unavailable";
        return;
      }
      if (reducedQuery.matches) {
        item.replay.disabled = true;
        item.replay.textContent = "Reduced motion";
        item.replay.setAttribute("aria-label", "Motion is disabled because reduced motion is enabled");
      } else {
        item.replay.disabled = false;
        item.replay.textContent = "Replay motion";
        item.replay.setAttribute("aria-label", "Replay diagram motion");
      }
    });
  }

  var items = blocks.map(function (pre) {
    var source = pre.textContent.trim();
    var wrapper = document.createElement("div");
    wrapper.className = "mermaid-motion";
    wrapper.dataset.mermaidMotion = "pending";

    var head = document.createElement("div");
    head.className = "mermaid-motion__head";
    var meta = document.createElement("div");
    meta.className = "mermaid-motion__meta";
    var eyebrow = document.createElement("p");
    eyebrow.className = "mermaid-motion__eyebrow";
    eyebrow.textContent = "Diagram";
    var hint = document.createElement("span");
    hint.className = "mermaid-motion__hint";
    hint.textContent = "Scroll to pan";
    meta.append(eyebrow, hint);
    var replay = document.createElement("button");
    replay.type = "button";
    replay.className = "mermaid-motion__replay";
    replay.textContent = "Replay motion";
    replay.disabled = true;
    head.append(meta, replay);

    var stage = document.createElement("div");
    stage.className = "mermaid-motion__stage";
    stage.tabIndex = 0;
    var loading = document.createElement("p");
    loading.className = "mermaid-motion__loading";
    loading.textContent = "Rendering diagram";
    stage.appendChild(loading);

    wrapper.append(head, stage);
    pre.parentNode.insertBefore(wrapper, pre);
    pre.remove();

    var item = {
      source: source,
      wrapper: wrapper,
      stage: stage,
      replay: replay,
      svg: null,
      edges: [],
      nodes: [],
      clusters: [],
      animations: [],
      observer: null,
      played: false,
    };

    replay.addEventListener("click", function () {
      if (item.svg) playMotion(item);
    });

    return item;
  });

  function activateOnView(item) {
    if (item.played) return;
    item.played = true;
    if ("IntersectionObserver" in window) {
      item.observer = new IntersectionObserver(function (entries) {
        if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
        item.observer.disconnect();
        item.observer = null;
        playMotion(item);
      }, { rootMargin: "120px 0px", threshold: 0.12 });
      item.observer.observe(item.wrapper);
    } else {
      playMotion(item);
    }
  }

  function handleReducedChange() {
    syncReplayLabels(items);
    if (reducedQuery.matches) {
      items.forEach(cancelAnimations);
    }
  }

  if (typeof window.ResizeObserver === "function") {
    var resizeObserver = new ResizeObserver(function () {
      updateScrollable(items);
    });
    items.forEach(function (item) {
      resizeObserver.observe(item.stage);
    });
  } else {
    window.addEventListener("resize", function () {
      updateScrollable(items);
    });
  }

  if (typeof reducedQuery.addEventListener === "function") {
    reducedQuery.addEventListener("change", handleReducedChange);
  } else if (typeof reducedQuery.addListener === "function") {
    reducedQuery.addListener(handleReducedChange);
  }

  loadMermaid().then(function (mermaid) {
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: "loose",
      theme: "base",
      fontFamily: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
      flowchart: {
        htmlLabels: true,
        curve: "basis",
        nodeSpacing: 28,
        rankSpacing: 32,
        padding: 6,
        diagramPadding: 8,
        wrappingWidth: 210,
        subGraphTitleMargin: { top: 10, bottom: 10 },
      },
      themeVariables: {
        fontFamily: "'Space Grotesk', ui-sans-serif, system-ui, sans-serif",
        fontSize: "16px",
      },
    });

    return items.reduce(function (chain, item) {
      return chain.then(function () {
        var id = "mermaid-motion-" + (sequence++);
        return mermaid.render(id, item.source).then(function (result) {
          item.stage.innerHTML = result.svg;
          item.svg = item.stage.querySelector("svg");
          if (typeof result.bindFunctions === "function") result.bindFunctions(item.stage);
          if (!item.svg) {
            renderFallback(item);
            return;
          }
          normalizeSvg(item.svg);
          var collected = collectAnimations(item.svg);
          item.edges = collected.edges;
          item.nodes = collected.nodes;
          item.clusters = collected.clusters;
          sizeSvg(item);
          updateScrollable([item]);
          item.wrapper.dataset.mermaidMotion = "ready";
          item.replay.disabled = false;
          syncReplayLabels([item]);
          activateOnView(item);
        }).catch(function (error) {
          console.error("Mermaid diagram failed to render", error);
          renderFallback(item);
        });
      });
    }, Promise.resolve());
  }).catch(function (error) {
    console.error("Mermaid failed to load", error);
    items.forEach(renderFallback);
    syncReplayLabels(items);
  });
})();
