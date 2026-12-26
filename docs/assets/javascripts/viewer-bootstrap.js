(function () {
  "use strict";

  var script = document.currentScript;
  if (!script) {
    script = Array.prototype.find.call(document.scripts, function (item) {
      return item.src.indexOf("viewer-bootstrap.js") !== -1;
    });
  }
  if (!script) {
    return;
  }

  function mountViewer(root) {
    if (root.dataset.viewerMounted === "true") {
      return;
    }
    var modulePath = root.dataset.viewer;
    if (!modulePath) {
      return;
    }
    root.dataset.viewerMounted = "true";
    import(new URL(modulePath, script.src).href)
      .then(function (module) {
        module.mount(root);
      })
      .catch(function (error) {
        console.error("3D viewer failed to load", error);
        var fallback = document.createElement("p");
        fallback.className = "hw3d-fallback";
        fallback.textContent = root.dataset.fallback || "The 3D scene could not load.";
        root.replaceChildren(fallback);
      });
  }

  var roots = Array.prototype.slice.call(document.querySelectorAll("[data-viewer]"));
  if (roots.length === 0) {
    return;
  }

  if (!("IntersectionObserver" in window)) {
    roots.forEach(mountViewer);
    return;
  }

  // Defer the Three.js download until the viewer is close to the viewport.
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) {
        return;
      }
      observer.unobserve(entry.target);
      mountViewer(entry.target);
    });
  }, { rootMargin: "400px 0px" });

  roots.forEach(function (root) {
    observer.observe(root);
  });
})();
