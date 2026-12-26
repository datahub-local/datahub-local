(function () {
        "use strict";

        var root = document.querySelector(".query-story");
        if (!root) return;
        var reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
        var supportsAnimate =
          typeof Element !== "undefined" && typeof Element.prototype.animate === "function";

        var STEPS = [
          {
            name: "Superset",
            role: "Query origin",
            desc: "A dashboard or SQL Lab sends a query.",
            input: "Query from a dashboard or SQL Lab",
            output: "SQL to Trino",
            rails: ["sql"]
          },
          {
            name: "Trino",
            role: "Query engine",
            desc: "Trino parses the SQL and plans the federated read.",
            input: "SQL from Superset",
            output: "Table lookup to Polaris; read plan to Iceberg",
            rails: ["lookup"]
          },
          {
            name: "Polaris",
            role: "Iceberg catalog",
            desc: "The catalog resolves the Iceberg table and its current metadata snapshot.",
            input: "Table lookup from Trino",
            output: "Snapshot pointer back to Trino",
            rails: ["lookup", "read"]
          },
          {
            name: "Iceberg",
            role: "Table layer",
            desc: "Trino reads the selected snapshot and data files.",
            input: "Snapshot read plan from Trino",
            output: "Parquet file reads on Garage",
            rails: ["read", "store"]
          },
          {
            name: "Garage",
            role: "Object storage",
            desc: "Object storage serves the Parquet data files over S3.",
            input: "Parquet read requests from Iceberg",
            output: "Parquet data to Trino, then results to Superset",
            rails: ["store", "return"]
          }
        ];

        var COPY = {
          ready: "Motion study ready. Select a stop or run the auto tour.",
          intro: "Tracing the full query path: Superset to Trino to Polaris to Iceberg to Garage and back.",
          introDone: "Intro complete. Stop 1 of 5: Superset. Auto tour plays all five stops once.",
          reducedReady: "Reduced motion is on. The full diagram is shown; steps change explanations without pulse motion.",
          reducedReset: "Reduced motion is on. Step 1 of 5: Superset.",
          unsupported: "Motion is unavailable in this browser. The full diagram is shown; step controls still work.",
          autoDone: "Auto tour complete. Stop 5 of 5: Garage. Auto tour runs once.",
          autoPaused: "Auto tour paused at ",
          autoRunning: "Auto tour. Stop "
        };

        var EASE = {
          arrival: "cubic-bezier(0.16, 1, 0.3, 1)",
          settle: "cubic-bezier(0.22, 0.8, 0.2, 1)"
        };

        var pulse = document.getElementById("pulse");
        var frameMarks = document.querySelector(".frame-marks");
        var stageHead = document.querySelector(".stage-panel__head");
        var hud = document.querySelector(".hud");

        var prevBtn = document.getElementById("prev");
        var nextBtn = document.getElementById("next");
        var autoBtn = document.getElementById("auto-tour");
        var replayBtn = document.getElementById("replay");
        var specToggle = document.getElementById("spec-toggle");
        var specPanel = document.getElementById("spec-panel");
        var status = document.getElementById("motion-status");

        var hudCounter = document.getElementById("hud-counter");
        var hudRole = document.getElementById("hud-role");
        var hudTitle = document.getElementById("hud-title");
        var hudDesc = document.getElementById("hud-desc");
        var hudIn = document.getElementById("hud-in");
        var hudOut = document.getElementById("hud-out");

        var nodeButtons = Array.prototype.slice.call(document.querySelectorAll(".node, .m-step"));
        var desktopNodes = Array.prototype.slice.call(document.querySelectorAll(".node"));
        var mobileSteps = Array.prototype.slice.call(document.querySelectorAll(".m-step"));
        var haloEls = Array.prototype.slice.call(document.querySelectorAll(".node-halo"));
        var railGroups = Array.prototype.slice.call(document.querySelectorAll(".rail-group"));
        var mobileConnectors = Array.prototype.slice.call(document.querySelectorAll(".m-connector"));
        var mobileReturn = document.querySelector(".m-return");

        var currentStep = 1;
        var autoActive = false;
        var autoTimer = null;
        var introTimer = null;
        var introToken = 0;
        var introAnimations = [];
        var introPlayed = false;
        var pulseRaf = null;
        var pulseToken = 0;
        var mobilePulseTimer = null;

        function pad2(value) {
          return value < 10 ? "0" + value : String(value);
        }

        function setStatus(text) {
          if (status) status.textContent = text;
        }

        function easeInOutCubic(t) {
          return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
        }

        function pulseDurationForStep(stepNumber) {
          var path = document.getElementById("route-step-" + stepNumber);
          if (!path || typeof path.getTotalLength !== "function") return 700;
          var length = path.getTotalLength();
          return Math.max(460, Math.min(760, 360 + length * 1.2));
        }

        function cancelPulse() {
          pulseToken += 1;
          if (pulseRaf !== null) {
            window.cancelAnimationFrame(pulseRaf);
            pulseRaf = null;
          }
          if (pulse) pulse.setAttribute("opacity", "0");
        }

        function playPulse(pathId, duration, delay) {
          cancelPulse();
          if (reduceQuery.matches || !supportsAnimate || !pulse) return;

          var path = document.getElementById(pathId);
          if (
            !path ||
            typeof path.getTotalLength !== "function" ||
            typeof path.getPointAtLength !== "function"
          ) {
            return;
          }

          var total = path.getTotalLength();
          if (!total) return;

          var token = pulseToken;
          var startTime = null;
          var wait = delay || 0;
          var runDuration = Math.max(1, duration || 700);

          pulse.setAttribute("opacity", "0");

          function frame(now) {
            if (token !== pulseToken) return;

            if (startTime === null) startTime = now + wait;
            var elapsed = now - startTime;

            if (elapsed < 0) {
              pulseRaf = window.requestAnimationFrame(frame);
              return;
            }

            var t = Math.min(1, elapsed / runDuration);
            var eased = easeInOutCubic(t);
            var point = path.getPointAtLength(total * eased);

            pulse.setAttribute(
              "transform",
              "translate(" + point.x.toFixed(2) + " " + point.y.toFixed(2) + ")"
            );

            var fadeIn = Math.min(1, t / 0.08);
            var fadeOut = Math.min(1, (1 - t) / 0.12);
            pulse.setAttribute("opacity", String(Math.max(0, Math.min(fadeIn, fadeOut))));

            if (t >= 1) {
              pulse.setAttribute("opacity", "0");
              pulseRaf = null;
              return;
            }

            pulseRaf = window.requestAnimationFrame(frame);
          }

          pulseRaf = window.requestAnimationFrame(frame);
        }

        function clearMobilePulse() {
          if (mobilePulseTimer) {
            window.clearTimeout(mobilePulseTimer);
            mobilePulseTimer = null;
          }
          mobileConnectors.forEach(function (connector) {
            connector.classList.remove("is-firing");
          });
        }

        function fireMobileConnector(stepNumber) {
          clearMobilePulse();
          if (reduceQuery.matches) return;

          var connector = document.querySelector(
            '.m-connector[data-after-step="' + stepNumber + '"]'
          );
          if (!connector) return;

          void connector.offsetWidth;
          connector.classList.add("is-firing");
          mobilePulseTimer = window.setTimeout(function () {
            connector.classList.remove("is-firing");
            mobilePulseTimer = null;
          }, 760);
        }

        function selectStep(stepNumber, options) {
          options = options || {};

          var n = Math.max(1, Math.min(STEPS.length, stepNumber));
          var step = STEPS[n - 1];
          currentStep = n;

          nodeButtons.forEach(function (button) {
            var active = Number(button.getAttribute("data-step")) === n;
            button.classList.toggle("is-active", active);
            if (active) {
              button.setAttribute("aria-current", "step");
            } else {
              button.removeAttribute("aria-current");
            }
          });

          haloEls.forEach(function (halo) {
            halo.classList.toggle("is-active", Number(halo.getAttribute("data-step")) === n);
          });

          railGroups.forEach(function (group) {
            var id = group.getAttribute("data-rail");
            group.classList.toggle("is-active", step.rails.indexOf(id) !== -1);
          });

          mobileConnectors.forEach(function (connector) {
            var active =
              Number(connector.getAttribute("data-after-step")) === n && n < STEPS.length;
            connector.classList.toggle("is-active", active);
          });

          if (mobileReturn) mobileReturn.classList.toggle("is-active", n === STEPS.length);

          hudCounter.textContent = "Stop " + pad2(n) + " / " + pad2(STEPS.length);
          hudRole.textContent = step.role;
          hudTitle.textContent = step.name;
          hudDesc.textContent = step.desc;
          hudIn.textContent = step.input;
          hudOut.textContent = step.output;

          prevBtn.disabled = n === 1;
          nextBtn.disabled = n === STEPS.length;

          if (options.status) setStatus(options.status);

          clearMobilePulse();

          if (options.pulse !== false && !reduceQuery.matches) {
            playPulse("route-step-" + n, pulseDurationForStep(n), 0);
            fireMobileConnector(n);
          } else {
            cancelPulse();
          }
        }

        function updateAutoButton() {
          autoBtn.textContent = autoActive ? "Pause" : "Auto tour";
          autoBtn.setAttribute("aria-label", autoActive ? "Pause auto tour" : "Start auto tour");
        }

        function stopAuto(manual) {
          var wasActive = autoActive;
          if (autoTimer) {
            window.clearTimeout(autoTimer);
            autoTimer = null;
          }
          autoActive = false;
          updateAutoButton();

          if (manual && wasActive) {
            cancelPulse();
            clearMobilePulse();
            setStatus(
              COPY.autoPaused +
                "Stop " +
                pad2(currentStep) +
                " of " +
                STEPS.length +
                ": " +
                STEPS[currentStep - 1].name +
                "."
            );
          }
        }

        function autoMessage(n) {
          return COPY.autoRunning + pad2(n) + " of " + STEPS.length + ": " + STEPS[n - 1].name + ".";
        }

        function scheduleAuto() {
          if (autoTimer) window.clearTimeout(autoTimer);
          autoTimer = window.setTimeout(function () {
            if (!autoActive) return;

            if (currentStep < STEPS.length) {
              var next = currentStep + 1;
              selectStep(next, { pulse: true, status: autoMessage(next) });
              scheduleAuto();
            } else {
              autoTimer = null;
              autoActive = false;
              updateAutoButton();
              setStatus(COPY.autoDone);
            }
          }, 1050);
        }

        function startAuto() {
          cancelIntro();
          stopAuto(false);
          cancelPulse();
          clearMobilePulse();

          var start = currentStep === STEPS.length ? 1 : currentStep;
          selectStep(start, { pulse: true, status: autoMessage(start) });

          autoActive = true;
          updateAutoButton();
          scheduleAuto();
        }

        function toggleAuto() {
          introPlayed = true;
          if (autoActive) {
            stopAuto(true);
          } else {
            startAuto();
          }
        }

        function manualStep(target) {
          introPlayed = true;
          cancelIntro();
          stopAuto(true);
          clearMobilePulse();

          var n = Math.max(1, Math.min(STEPS.length, target));
          var step = STEPS[n - 1];
          selectStep(n, {
            pulse: true,
            status: "Stop " + pad2(n) + " of " + STEPS.length + ": " + step.name + ". " + step.desc
          });
        }

        function pushIntroAnimation(element, keyframes, options) {
          if (!element || !supportsAnimate) return null;
          var animation = element.animate(keyframes, options);
          introAnimations.push(animation);
          return animation;
        }

        function cancelIntro() {
          introToken += 1;
          if (introTimer) {
            window.clearTimeout(introTimer);
            introTimer = null;
          }
          introAnimations.forEach(function (animation) {
            try {
              animation.cancel();
            } catch (error) {}
          });
          introAnimations = [];
          root.classList.remove("is-introing");
          cancelPulse();
          clearMobilePulse();
        }

        function finishIntro(token) {
          if (token !== introToken) return;

          if (introTimer) {
            window.clearTimeout(introTimer);
            introTimer = null;
          }
          introAnimations.forEach(function (animation) {
            try {
              animation.cancel();
            } catch (error) {}
          });
          introAnimations = [];
          root.classList.remove("is-introing");
          selectStep(1, { pulse: false, status: COPY.introDone });
        }

        function playIntro() {
          introPlayed = true;
          stopAuto(false);
          cancelIntro();

          if (reduceQuery.matches) {
            selectStep(1, { pulse: false, status: COPY.reducedReset });
            return;
          }

          if (!supportsAnimate) {
            selectStep(1, { pulse: false, status: COPY.unsupported });
            return;
          }

          var token = introToken;
          root.classList.add("is-introing");
          selectStep(1, { pulse: false, status: COPY.intro });

          pushIntroAnimation(
            frameMarks,
            [{ opacity: 0 }, { opacity: 1 }],
            { duration: 360, delay: 80, easing: EASE.settle, fill: "both" }
          );

          pushIntroAnimation(
            stageHead,
            [
              { opacity: 0, transform: "translateY(6px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 300, delay: 60, easing: EASE.arrival, fill: "both" }
          );

          pushIntroAnimation(
            hud,
            [
              { opacity: 0, transform: "translateY(10px)" },
              { opacity: 1, transform: "translateY(0)" }
            ],
            { duration: 360, delay: 100, easing: EASE.arrival, fill: "both" }
          );

          var railDelays = { sql: 220, lookup: 400, read: 560, store: 720, return: 860 };
          railGroups.forEach(function (group) {
            var id = group.getAttribute("data-rail");
            pushIntroAnimation(
              group,
              [{ opacity: 0 }, { opacity: 0.46 }],
              { duration: 300, delay: railDelays[id] || 200, easing: EASE.settle, fill: "both" }
            );
          });

          var nodeDelays = [220, 360, 500, 640, 780];
          desktopNodes.forEach(function (node, index) {
            pushIntroAnimation(
              node,
              [
                {
                  opacity: 0,
                  transform: "translate(-50%, calc(-50% + 12px)) scale(0.94)"
                },
                { opacity: 1, transform: "translate(-50%, -50%) scale(1)" }
              ],
              {
                duration: 380,
                delay: nodeDelays[index] || 220,
                easing: EASE.arrival,
                fill: "both"
              }
            );
          });

          mobileSteps.forEach(function (step, index) {
            pushIntroAnimation(
              step,
              [
                { opacity: 0, transform: "translateY(10px)" },
                { opacity: 1, transform: "translateY(0)" }
              ],
              {
                duration: 320,
                delay: 200 + index * 130,
                easing: EASE.arrival,
                fill: "both"
              }
            );
          });

          mobileConnectors.forEach(function (connector, index) {
            pushIntroAnimation(
              connector,
              [{ opacity: 0 }, { opacity: 1 }],
              { duration: 240, delay: 380 + index * 140, easing: EASE.settle, fill: "both" }
            );
          });

          introTimer = window.setTimeout(function () {
            if (token !== introToken) return;

            playPulse("route-intro", 760, 0);
            introTimer = window.setTimeout(function () {
              if (token !== introToken) return;
              finishIntro(token);
            }, 840);
          }, 1080);
        }

        function startIntroWhenVisible() {
          if (reduceQuery.matches || !supportsAnimate || introPlayed) return;
          if (!("IntersectionObserver" in window)) {
            beginIntroWhenReady();
            return;
          }
          var observer = new IntersectionObserver(function (entries) {
            if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
            observer.disconnect();
            beginIntroWhenReady();
          }, { rootMargin: "120px 0px", threshold: 0.15 });
          observer.observe(root);
        }

        function beginIntroWhenReady() {
          if (reduceQuery.matches || !supportsAnimate || introPlayed) return;

          var fontsReady =
            document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
          var fallback = new Promise(function (resolve) {
            window.setTimeout(resolve, 700);
          });

          Promise.race([fontsReady, fallback]).then(function () {
            if (!reduceQuery.matches && supportsAnimate && !introPlayed) {
              playIntro();
            }
          });
        }

        function applyReducedPreference() {
          if (reduceQuery.matches) {
            cancelIntro();
            stopAuto(true);
            root.classList.add("is-reduced");
            selectStep(currentStep, { pulse: false, status: COPY.reducedReady });
            return;
          }

          root.classList.remove("is-reduced");

          if (!supportsAnimate) {
            setStatus(COPY.unsupported);
            return;
          }

          setStatus(COPY.ready);
          if (!introPlayed) startIntroWhenVisible();
        }

        function handleNodeKeydown(event, button) {
          if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;

          event.preventDefault();
          var current = Number(button.getAttribute("data-step"));
          var target = event.key === "ArrowRight" ? current + 1 : current - 1;
          if (target < 1 || target > STEPS.length) return;

          manualStep(target);

          var group = button.classList.contains("node") ? ".node" : ".m-step";
          var nextButton = document.querySelector(group + '[data-step="' + target + '"]');
          if (nextButton) nextButton.focus();
        }

        prevBtn.disabled = true;
        nextBtn.disabled = false;
        autoBtn.disabled = false;
        replayBtn.disabled = false;
        specToggle.disabled = false;
        updateAutoButton();

        prevBtn.addEventListener("click", function () {
          if (currentStep > 1) manualStep(currentStep - 1);
        });

        nextBtn.addEventListener("click", function () {
          if (currentStep < STEPS.length) manualStep(currentStep + 1);
        });

        autoBtn.addEventListener("click", toggleAuto);

        replayBtn.addEventListener("click", function () {
          playIntro();
        });

        nodeButtons.forEach(function (button) {
          button.addEventListener("click", function () {
            manualStep(Number(button.getAttribute("data-step")));
          });
          button.addEventListener("keydown", function (event) {
            handleNodeKeydown(event, button);
          });
        });

        specToggle.addEventListener("click", function () {
          if (autoActive) stopAuto(true);

          var expanded = specToggle.getAttribute("aria-expanded") === "true";
          specToggle.setAttribute("aria-expanded", String(!expanded));
          specPanel.hidden = expanded;
          specToggle.textContent = expanded ? "Motion spec" : "Hide motion spec";
        });

        if (typeof reduceQuery.addEventListener === "function") {
          reduceQuery.addEventListener("change", applyReducedPreference);
        } else if (typeof reduceQuery.addListener === "function") {
          reduceQuery.addListener(applyReducedPreference);
        }

        if (reduceQuery.matches) {
          root.classList.add("is-reduced");
          selectStep(1, { pulse: false, status: COPY.reducedReady });
        } else if (!supportsAnimate) {
          selectStep(1, { pulse: false, status: COPY.unsupported });
        } else {
          root.classList.remove("is-reduced");
          selectStep(1, { pulse: false, status: COPY.ready });
          startIntroWhenVisible();
        }
      })();

(function () {
  "use strict";

  var root = document.getElementById("cluster-map-widget");
  if (!root) return;

  var NODES = {
    hsw: {
      name: "HORACO switch",
      role: "Cluster network fabric",
      desc: "The managed switch carries cluster traffic between every node and the router. Port isolation protects NAS throughput and VLANs keep cluster traffic away from the home LAN.",
      specs: [
        ["Role", "Cluster network fabric"],
        ["Ports", "8 × 2.5GbE, 1 × 10G SFP+"],
        ["Switching", "60 Gbps, port isolation, VLANs"],
        ["Uplink", "Home router and Tailscale path"],
        ["Power", "12 V DC from the GaN supply path"]
      ]
    },
    orpi4: {
      name: "OrangePi 4 LTS",
      role: "K3s control plane",
      desc: "The small ARM board runs the K3s control plane. It keeps the scheduler and API server off the worker-heavy compute machines.",
      specs: [
        ["Role", "K3s control plane"],
        ["SoC", "Rockchip RK3399"],
        ["CPU", "6 cores: 2× Cortex-A72, 4× Cortex-A53"],
        ["RAM", "4 GB LPDDR4"],
        ["Network", "1× 1 GbE"],
        ["Boot", "microSD, optional eMMC"]
      ]
    },
    "orpi5b-1": {
      name: "OrangePi 5B #1",
      role: "ARM64 worker",
      desc: "The first OrangePi 5B worker. It handles lightweight services, multi-arch workloads, and part of the Longhorn and Garage footprint.",
      specs: [
        ["Role", "ARM64 worker"],
        ["SoC", "Rockchip RK3588S"],
        ["CPU", "8 cores: 4× Cortex-A76, 4× Cortex-A55"],
        ["RAM", "16 GB LPDDR4/4X"],
        ["Network", "1× 1 GbE"],
        ["Storage", "Onboard eMMC and microSD"]
      ]
    },
    "orpi5b-2": {
      name: "OrangePi 5B #2",
      role: "ARM64 worker",
      desc: "The second OrangePi 5B worker. It shares lightweight services and replicated storage workloads with the other ARM boards.",
      specs: [
        ["Role", "ARM64 worker"],
        ["SoC", "Rockchip RK3588S"],
        ["CPU", "8 cores: 4× Cortex-A76, 4× Cortex-A55"],
        ["RAM", "16 GB LPDDR4/4X"],
        ["Network", "1× 1 GbE"],
        ["Storage", "Onboard eMMC and microSD"]
      ]
    },
    "orpi5b-3": {
      name: "OrangePi 5B #3",
      role: "ARM64 worker",
      desc: "The third OrangePi 5B worker. It completes the original ARM64 tier and still carries lightweight cluster services.",
      specs: [
        ["Role", "ARM64 worker"],
        ["SoC", "Rockchip RK3588S"],
        ["CPU", "8 cores: 4× Cortex-A76, 4× Cortex-A55"],
        ["RAM", "16 GB LPDDR4/4X"],
        ["Network", "1× 1 GbE"],
        ["Storage", "Onboard eMMC and microSD"]
      ]
    },
    chuwiaubox: {
      name: "CHUWI AuBox",
      role: "Heavy AMD64 worker",
      desc: "The compute workhorse. It runs Spark and Trino work that would overwhelm the ARM boards, and it connects at 2.5 GbE.",
      specs: [
        ["Role", "Heavy AMD64 worker"],
        ["CPU", "Ryzen 7 8745HS, 8 cores / 16 threads"],
        ["GPU", "Radeon 780M"],
        ["RAM", "48 GB DDR5"],
        ["Network", "2× 2.5 GbE"],
        ["Workloads", "Spark and Trino"]
      ]
    },
    cwwk: {
      name: "CWWK NAS",
      role: "NAS and AMD64 worker",
      desc: "The NAS runs the NFS file server and Garage object storage while joining the cluster as an AMD64 worker.",
      specs: [
        ["Role", "NAS and AMD64 worker"],
        ["CPU", "Intel N305, 8 cores"],
        ["RAM", "16 GB"],
        ["Storage", "128 GB NVMe boot, 3 × 1 TB SSD RAID"],
        ["Network", "2× 2.5 GbE"],
        ["Services", "NFS and Garage S3"]
      ]
    },
    legion: {
      name: "Lenovo Legion",
      role: "GPU worker",
      desc: "The laptop sits beside the rack as the GPU node. It runs Ollama for local inference consumed by the platform agents.",
      specs: [
        ["Role", "GPU worker and local inference"],
        ["CPU", "Ryzen 5 5600H, 6 cores / 12 threads"],
        ["GPU", "RTX 3060M, 6 GB"],
        ["RAM", "24 GB"],
        ["Network", "1× 1 GbE"],
        ["Service", "Ollama with qwen3.5:4b"]
      ]
    },
    ups: {
      name: "CyberPower UPS",
      role: "Power protection",
      desc: "The 1500 VA line-interactive UPS protects the rack. A USB link to the NAS reports power state and triggers a coordinated shutdown when mains power is lost.",
      specs: [
        ["Role", "Power protection"],
        ["Model", "CyberPower CP1500EPFCLCD"],
        ["Capacity", "1500 VA / 900 W"],
        ["Outlets", "6× Schuko"],
        ["Monitoring", "USB NUT link to the NAS"],
        ["Battery", "RBP0016 replaceable cartridge"]
      ]
    }
  };

  var ORDER = ["hsw", "orpi4", "orpi5b-1", "orpi5b-2", "orpi5b-3", "chuwiaubox", "cwwk", "legion", "ups"];
  var buttons = Array.prototype.slice.call(root.querySelectorAll(".cluster-node"));
  var links = Array.prototype.slice.call(root.querySelectorAll(".cluster-link"));
  var hud = root.querySelector(".cluster-hud");
  var counter = document.getElementById("cluster-hud-counter");
  var roleEl = document.getElementById("cluster-hud-role");
  var titleEl = document.getElementById("cluster-hud-title");
  var descEl = document.getElementById("cluster-hud-desc");
  var specsEl = document.getElementById("cluster-hud-specs");
  var statusEl = document.getElementById("cluster-status");
  var prevBtn = document.getElementById("cluster-prev");
  var nextBtn = document.getElementById("cluster-next");
  var current = "hsw";

  function pad2(value) {
    return value < 10 ? "0" + value : String(value);
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, function (character) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[character];
    });
  }

  function specsHtml(specs) {
    return specs.map(function (row) {
      return "<div><dt>" + escapeHtml(row[0]) + "</dt><dd>" + escapeHtml(row[1]) + "</dd></div>";
    }).join("");
  }

  function selectNode(id, options) {
    options = options || {};
    var node = NODES[id];
    if (!node) return;
    current = id;
    var index = ORDER.indexOf(id);

    buttons.forEach(function (button) {
      var active = button.getAttribute("data-node") === id;
      button.classList.toggle("is-active", active);
      button.setAttribute("aria-pressed", String(active));
    });

    links.forEach(function (link) {
      var active =
        (id === "hsw" && !link.classList.contains("cluster-link--power")) ||
        (id === "ups" && link.classList.contains("cluster-link--power")) ||
        link.getAttribute("data-node") === id;
      link.classList.toggle("is-active", active);
    });

    counter.textContent = "Map " + pad2(index + 1) + " / " + pad2(ORDER.length);
    roleEl.textContent = node.role;
    titleEl.textContent = node.name;
    descEl.textContent = node.desc;
    specsEl.innerHTML = specsHtml(node.specs);
    statusEl.textContent = options.status || ("Selected " + node.name + ".");
    prevBtn.disabled = index === 0;
    nextBtn.disabled = index === ORDER.length - 1;

    if (options.animate !== false && hud) {
      hud.classList.remove("is-refreshing");
      void hud.offsetWidth;
      hud.classList.add("is-refreshing");
    }
  }

  function step(delta, moveFocus) {
    var index = ORDER.indexOf(current);
    var next = Math.max(0, Math.min(ORDER.length - 1, index + delta));
    if (next === index) return;
    selectNode(ORDER[next]);
    if (moveFocus) buttons[next].focus();
  }

  buttons.forEach(function (button, index) {
    button.addEventListener("click", function () {
      selectNode(button.getAttribute("data-node"));
    });
    button.addEventListener("keydown", function (event) {
      var key = event.key;
      if (key === "ArrowRight" || key === "ArrowDown") {
        event.preventDefault();
        step(1, true);
      } else if (key === "ArrowLeft" || key === "ArrowUp") {
        event.preventDefault();
        step(-1, true);
      } else if (key === "Home") {
        event.preventDefault();
        selectNode(ORDER[0]);
        buttons[0].focus();
      } else if (key === "End") {
        event.preventDefault();
        selectNode(ORDER[ORDER.length - 1]);
        buttons[ORDER.length - 1].focus();
      }
    });
  });

  prevBtn.addEventListener("click", function () { step(-1, false); });
  nextBtn.addEventListener("click", function () { step(1, false); });

  selectNode("hsw", { animate: false });

  if ("IntersectionObserver" in window) {
    var observer = new IntersectionObserver(function (entries) {
      if (!entries.some(function (entry) { return entry.isIntersecting; })) return;
      observer.disconnect();
      root.classList.add("is-entered");
    }, { rootMargin: "120px 0px", threshold: 0.15 });
    observer.observe(root);
  } else {
    root.classList.add("is-entered");
  }
})();

(function () {
  "use strict";

  var roots = Array.prototype.slice.call(document.querySelectorAll("[data-flow-diagram]"));
  if (!roots.length) return;

  var narrowQuery = window.matchMedia("(max-width: 760px)");

  roots.forEach(function (root) {
    var steps = Array.prototype.slice.call(root.querySelectorAll("[data-flow-step]"));
    if (!steps.length) return;
    var prevBtn = root.querySelector("[data-flow-prev]");
    var nextBtn = root.querySelector("[data-flow-next]");
    var autoBtn = root.querySelector("[data-flow-auto]");
    var counter = root.querySelector(".flow-diagram__counter");
    var titleEl = root.querySelector(".flow-diagram__title");
    var descEl = root.querySelector(".flow-diagram__desc");
    var rail = root.querySelector(".flow-diagram__rail");
    var fill = root.querySelector(".flow-diagram__rail-fill");
    var pulse = root.querySelector(".flow-diagram__pulse");
    var stage = root.querySelector(".flow-diagram__stage");
    var current = 0;
    var autoActive = false;
    var autoTimer = null;

    function pad2(value) {
      return value < 10 ? "0" + value : String(value);
    }

    function stepName(step) {
      var name = step.querySelector(".flow-step__name");
      return name ? name.textContent.trim() : "";
    }

    function updateRail() {
      if (!rail || !fill || !pulse || !stage) return;
      if (narrowQuery.matches) {
        rail.style.left = "";
        rail.style.width = "";
        fill.style.transform = "scaleX(0)";
        pulse.style.left = "0px";
        return;
      }
      var stageRect = stage.getBoundingClientRect();
      if (!stageRect.width) return;
      var centers = steps.map(function (step) {
        var rect = step.getBoundingClientRect();
        return rect.left + rect.width / 2 - stageRect.left;
      });
      var start = centers[0];
      var end = centers[centers.length - 1];
      var currentCenter = centers[current];
      var span = end - start;
      rail.style.left = start + "px";
      rail.style.width = Math.max(0, span) + "px";
      var ratio = span > 0 ? (currentCenter - start) / span : 0;
      fill.style.transform = "scaleX(" + Math.max(0, Math.min(1, ratio)) + ")";
      pulse.style.left = (currentCenter - start) + "px";
    }

    function updateAutoButton() {
      if (!autoBtn) return;
      autoBtn.textContent = autoActive ? "Pause" : "Auto tour";
      autoBtn.setAttribute("aria-pressed", String(autoActive));
      autoBtn.setAttribute(
        "aria-label",
        autoActive ? "Pause auto tour" : "Start auto tour",
      );
    }

    function stopAuto() {
      if (autoTimer) {
        window.clearTimeout(autoTimer);
        autoTimer = null;
      }
      if (!autoActive) return;
      autoActive = false;
      updateAutoButton();
    }

    function selectStep(index, options) {
      options = options || {};
      var next = Math.max(0, Math.min(steps.length - 1, index));
      current = next;
      steps.forEach(function (step, stepIndex) {
        var active = stepIndex === next;
        step.classList.toggle("is-active", active);
        if (active) step.setAttribute("aria-current", "step");
        else step.removeAttribute("aria-current");
      });
      if (counter) counter.textContent = "Step " + pad2(next + 1) + " / " + pad2(steps.length);
      if (titleEl) titleEl.textContent = stepName(steps[next]);
      if (descEl) descEl.textContent = steps[next].getAttribute("data-desc") || "";
      if (prevBtn) prevBtn.disabled = next === 0;
      if (nextBtn) nextBtn.disabled = next === steps.length - 1;
      if (options.focus) steps[next].focus();
      updateRail();
    }

    function scheduleAuto() {
      if (autoTimer) window.clearTimeout(autoTimer);
      autoTimer = window.setTimeout(function () {
        if (!autoActive) return;
        if (current < steps.length - 1) {
          selectStep(current + 1);
          scheduleAuto();
        } else {
          autoTimer = null;
          stopAuto();
        }
      }, 1450);
    }

    function startAuto() {
      stopAuto();
      autoActive = true;
      updateAutoButton();
      if (current === steps.length - 1) selectStep(0);
      scheduleAuto();
    }

    function moveStep(delta, moveFocus) {
      stopAuto();
      var next = Math.max(0, Math.min(steps.length - 1, current + delta));
      if (next === current) return;
      selectStep(next, { focus: moveFocus });
    }

    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        stopAuto();
        moveStep(-1, false);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        stopAuto();
        moveStep(1, false);
      });
    }
    if (autoBtn) {
      autoBtn.addEventListener("click", function () {
        if (autoActive) stopAuto();
        else startAuto();
      });
    }

    steps.forEach(function (step) {
      step.addEventListener("click", function () {
        stopAuto();
        selectStep(steps.indexOf(step));
      });
      step.addEventListener("keydown", function (event) {
        var index = steps.indexOf(step);
        if (event.key === "ArrowRight" || event.key === "ArrowDown") {
          event.preventDefault();
          stopAuto();
          var next = Math.min(steps.length - 1, index + 1);
          selectStep(next, { focus: true });
        } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
          event.preventDefault();
          stopAuto();
          var prev = Math.max(0, index - 1);
          selectStep(prev, { focus: true });
        } else if (event.key === "Home") {
          event.preventDefault();
          stopAuto();
          selectStep(0, { focus: true });
        } else if (event.key === "End") {
          event.preventDefault();
          stopAuto();
          selectStep(steps.length - 1, { focus: true });
        }
      });
    });

    root.classList.add("is-ready");
    selectStep(0);
    updateAutoButton();
    window.requestAnimationFrame(updateRail);
    window.addEventListener("resize", updateRail);
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(updateRail);
    }
  });
})();
