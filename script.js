document.documentElement.classList.add("js-ready");

const navItems = [
  { label: "ABOUT", href: "about.html" },
  { label: "INFO", href: "info.html" },
  { label: "SHOP", href: "shop.html" },
  { label: "TICKETS", href: "tickets.html" },
  { label: "LOCATION", href: "location.html" },
  { label: "CONTACT", href: "contact.html" }
];

const getCurrentPage = () => {
  const page = window.location.pathname.split("/").pop();
  return page || "index.html";
};

const getVisibleNavItems = (currentPage) => {
  return navItems.map((item) => ({
    ...item,
    active: currentPage !== "index.html" && currentPage === item.href
  }));
};

document.querySelectorAll("[data-site-header]").forEach((header) => {
  const currentPage = getCurrentPage();
  const visibleNavItems = getVisibleNavItems(currentPage);
  const navMarkup = visibleNavItems
    .map((item) => {
      const isActive = item.active ?? currentPage === item.href;
      const activeClass = isActive ? ' class="active"' : "";
      const ariaCurrent = isActive ? ' aria-current="page"' : "";

      return `<a${activeClass} href="${item.href}"${ariaCurrent}>${item.label}</a>`;
    })
    .join("");

  header.className = [
    "site-header",
    currentPage === "index.html" ? "home-header" : "",
    currentPage === "info.html" ? "info-header" : "",
    currentPage === "contact.html" ? "contact-header" : ""
  ]
    .filter(Boolean)
    .join(" ");
  header.setAttribute("aria-label", "Primary navigation");
  header.innerHTML = `
    <a class="logo" href="index.html" aria-label="SYNC home">SYNC</a>
    <nav class="main-nav">
      ${navMarkup}
    </nav>
  `;
});

document.querySelectorAll(".accordion-section").forEach((section) => {
  const trigger = section.querySelector(".accordion-trigger");
  const panel = section.querySelector(".accordion-panel");

  if (!trigger || !panel) {
    return;
  }

  trigger.addEventListener("click", () => {
    const isOpen = trigger.getAttribute("aria-expanded") === "true";

    trigger.setAttribute("aria-expanded", String(!isOpen));
    panel.setAttribute("aria-hidden", String(isOpen));

    if (isOpen) {
      panel.style.height = `${panel.scrollHeight}px`;
      requestAnimationFrame(() => {
        panel.style.height = "0px";
      });
      return;
    }

    panel.style.height = `${panel.scrollHeight}px`;
    panel.addEventListener(
      "transitionend",
      () => {
        if (trigger.getAttribute("aria-expanded") === "true") {
          panel.style.height = "auto";
        }
      },
      { once: true }
    );
  });
});

document.querySelectorAll("[data-contact-accordion]").forEach((accordion) => {
  const sections = Array.from(
    accordion.querySelectorAll(
      ".contact-accordion-section:not(.contact-category-section):not(.always-open)"
    )
  );
  const cards = Array.from(accordion.querySelectorAll(".contact-card"));

  const setPanel = (item, open) => {
    const trigger = item.querySelector(
      ".contact-accordion-trigger, .contact-card-trigger"
    );
    const panel = item.querySelector(".contact-accordion-panel");
    const state = item.querySelector(".contact-state");

    if (!trigger || !panel) {
      return;
    }

    trigger.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));

    if (state) {
      state.textContent = open ? "-" : "+";
    }

    if (open) {
      panel.style.height = `${panel.scrollHeight}px`;
      panel.addEventListener(
        "transitionend",
        () => {
          if (trigger.getAttribute("aria-expanded") === "true") {
            panel.style.height = "auto";
          }
        },
        { once: true }
      );
      return;
    }

    if (panel.style.height === "auto") {
      panel.style.height = `${panel.scrollHeight}px`;
    }

    requestAnimationFrame(() => {
      panel.style.height = "0px";
    });
  };

  sections.forEach((item) => {
    const trigger = item.querySelector(
      ".contact-accordion-trigger, .contact-card-trigger"
    );

    if (!trigger) {
      return;
    }

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      sections.forEach((candidate) => {
        setPanel(candidate, candidate === item ? !isOpen : false);
      });
    });
  });

  cards.forEach((card) => {
    const trigger = card.querySelector(".contact-card-trigger");

    if (!trigger) {
      return;
    }

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";
      setPanel(card, !isOpen);
    });
  });
});

document.querySelectorAll("[data-info-accordion]").forEach((accordion) => {
  const cards = Array.from(accordion.querySelectorAll(".info-artist-card"));

  const setInfoCard = (card, open) => {
    const trigger = card.querySelector(".info-artist-trigger");
    const panel = card.querySelector(".info-artist-panel");

    if (!trigger || !panel) {
      return;
    }

    trigger.setAttribute("aria-expanded", String(open));
    panel.setAttribute("aria-hidden", String(!open));
    card.classList.toggle("is-open", open);

    if (open) {
      panel.style.height = `${panel.scrollHeight}px`;
      panel.addEventListener(
        "transitionend",
        () => {
          if (trigger.getAttribute("aria-expanded") === "true") {
            panel.style.height = "auto";
          }
        },
        { once: true }
      );
      return;
    }

    if (panel.style.height === "auto") {
      panel.style.height = `${panel.scrollHeight}px`;
    }

    requestAnimationFrame(() => {
      panel.style.height = "0px";
    });
  };

  cards.forEach((card) => {
    const trigger = card.querySelector(".info-artist-trigger");

    if (!trigger) {
      return;
    }

    trigger.addEventListener("click", () => {
      const isOpen = trigger.getAttribute("aria-expanded") === "true";

      cards.forEach((candidate) => {
        setInfoCard(candidate, candidate === card ? !isOpen : false);
      });
    });
  });
});

const contactP5Container = document.getElementById("contact-p5-container");

if (contactP5Container && window.p5) {
  new p5((p) => {
    let img;
    let source;
    let personLayer;

    const imageName = "assets/contact.png";
    const imageOffsetY = 120;
    const imageScale = 0.92;
    const lineGap = 13;
    const xStep = 9;
    const baseStroke = 4;
    const maxStroke = 7;
    const waveAmp = 26;
    const noiseAmount = 80;
    const mouseRadius = 800;
    const cutoutThreshold = 235;

    let mousePower = 3;

    const getContainerSize = () => {
      const rect = contactP5Container.getBoundingClientRect();
      return {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height))
      };
    };

    const buildSource = () => {
      source = p.createGraphics(p.width, p.height);
      source.pixelDensity(1);
      source.background(255);
      source.imageMode(p.CENTER);

      const scaleFactor = Math.max(p.width / img.width, p.height / img.height) * imageScale;
      const newW = img.width * scaleFactor;
      const newH = img.height * scaleFactor;

      source.image(img, p.width / 2, p.height / 2 + imageOffsetY, newW, newH);
      source.filter(p.GRAY);

      createPersonLayer();
    };

    const createPersonLayer = () => {
      personLayer = p.createGraphics(p.width, p.height);
      personLayer.pixelDensity(1);
      personLayer.clear();

      source.loadPixels();
      personLayer.loadPixels();

      for (let y = 0; y < p.height; y += 1) {
        for (let x = 0; x < p.width; x += 1) {
          const index = (x + y * p.width) * 4;
          const r = source.pixels[index];
          const g = source.pixels[index + 1];
          const b = source.pixels[index + 2];
          const bright = (r + g + b) / 3;

          if (bright < cutoutThreshold) {
            let alpha = p.map(bright, cutoutThreshold, 0, 0, 255);
            alpha = p.constrain(alpha * 1.4, 0, 255);

            personLayer.pixels[index] = r;
            personLayer.pixels[index + 1] = g;
            personLayer.pixels[index + 2] = b;
            personLayer.pixels[index + 3] = alpha;
          } else {
            personLayer.pixels[index + 3] = 0;
          }
        }
      }

      personLayer.updatePixels();
    };

    const getStripePoint = (x, y) => {
      const wave1 = p.sin(x * 0.018 + y * 0.015 + p.frameCount * 0.025) * waveAmp;
      const wave2 = p.sin(x * 0.007 - p.frameCount * 0.018) * waveAmp * 0.7;
      const n = p.noise(x * 0.009, y * 0.009, p.frameCount * 0.012);
      const organicNoise = p.map(n, 0, 1, -noiseAmount, noiseAmount);

      let newY = y + wave1 + wave2 + organicNoise;
      let newX = x;

      const dx = x - p.mouseX;
      const dy = y - p.mouseY;
      const d = p.sqrt(dx * dx + dy * dy);

      let influence = p.constrain(1 - d / mouseRadius, 0, 1);
      influence *= influence;

      const mouseSpeed = p.dist(p.mouseX, p.mouseY, p.pmouseX, p.pmouseY);
      mousePower = p.lerp(mousePower, p.constrain(mouseSpeed * 2.5, 0, 90), 0.12);

      const mouseWave = p.sin(d * 0.06 - p.frameCount * 0.13) * mousePower * influence;

      newY += mouseWave;
      newY += (p.mouseY - p.pmouseY) * influence * 1.5;
      newX += (p.mouseX - p.pmouseX) * influence * 0.8;

      return { x: newX, y: newY };
    };

    const drawMovingStripes = () => {
      for (let y = -60; y < p.height + 60; y += lineGap) {
        p.beginShape();

        for (let x = -60; x < p.width + 60; x += xStep) {
          const point = getStripePoint(x, y);
          const sx = p.constrain(Math.round(x), 0, p.width - 1);
          const sy = p.constrain(Math.round(y), 0, p.height - 1);
          const colorSample = source.get(sx, sy);
          const bright = (colorSample[0] + colorSample[1] + colorSample[2]) / 3;
          const darkness = 1 - bright / 255;
          const alphaVal = p.map(darkness, 0, 1, 85, 185);
          const weightVal = p.map(darkness, 0, 1, baseStroke, maxStroke);

          p.stroke(0, alphaVal);
          p.strokeWeight(weightVal);
          p.curveVertex(point.x, point.y);
        }

        p.endShape();
      }
    };

    p.preload = () => {
      img = p.loadImage(imageName);
    };

    p.setup = () => {
      const size = getContainerSize();
      const canvas = p.createCanvas(size.width, size.height);
      canvas.parent(contactP5Container);
      p.pixelDensity(1);
      p.noFill();
      buildSource();
    };

    p.draw = () => {
      p.background(255);
      drawMovingStripes();
      p.image(personLayer, 0, 0);
    };

    p.windowResized = () => {
      const size = getContainerSize();
      p.resizeCanvas(size.width, size.height);
      buildSource();
    };
  });
}

const infoP5Container = document.getElementById("info-p5-container");

if (infoP5Container && window.p5) {
  new p5((p) => {
    let bgLayer;
    let maskLayer;
    const mainWord = "SYNC";
    const insideParticles = [];
    const outsideParticles = [];
    const fragments = [
      "SYNC",
      "SYN",
      "YNC",
      "S Y N C",
      "SY/NC",
      "SYNC.",
      "NOISE",
      "SIGNAL",
      "HOC",
      "DATA"
    ];
    const insideCount = 1300;
    const outsideCount = 180;

    const getContainerSize = () => {
      const rect = infoP5Container.getBoundingClientRect();
      return {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height))
      };
    };

    const drawSoftRay = (cx, cy, angle, len, thick) => {
      bgLayer.noStroke();

      for (let i = 0; i < 28000; i += 1) {
        const t = p.random(1);
        const spread = p.randomGaussian() * p.map(t, 0, 1, 8, thick);
        const px = cx + p.cos(angle) * len * t + p.cos(angle + p.HALF_PI) * spread;
        const py = cy + p.sin(angle) * len * t + p.sin(angle + p.HALF_PI) * spread;
        const alpha = p.map(t, 0, 1, 40, 3);
        const size = p.random(0.6, 1.8);

        bgLayer.fill(255, alpha);
        bgLayer.circle(px, py, size);
      }
    };

    const buildStarNoiseBackground = () => {
      bgLayer = p.createGraphics(p.width, p.height);
      bgLayer.pixelDensity(1);
      bgLayer.background(0);
      bgLayer.noStroke();

      const cx = p.width * 0.5;
      const cy = p.height * 0.45;

      for (let x = 0; x < p.width; x += 2) {
        bgLayer.stroke(255, p.random(4, 14));
        bgLayer.line(x, 0, x, p.height);
      }

      [
        -p.PI / 2,
        -p.PI / 2.7,
        -p.PI / 5.5,
        p.PI / 12,
        p.PI / 4,
        p.PI / 2.2,
        p.PI * 0.72,
        p.PI * 0.9
      ].forEach((angle) => {
        drawSoftRay(cx, cy, angle, p.random(520, 820), p.random(20, 48));
      });

      for (let i = 0; i < 95000; i += 1) {
        const angle = p.random(p.TWO_PI);
        const radius = Math.abs(p.randomGaussian()) * p.random(20, 135);
        const x = cx + p.cos(angle) * radius * p.random(0.75, 1.6);
        const y = cy + p.sin(angle) * radius * p.random(0.55, 1.25);

        bgLayer.fill(255, p.random(6, 28));
        bgLayer.circle(x, y, p.random(0.7, 1.9));
      }

      for (let i = 0; i < 45000; i += 1) {
        const angle = p.random(p.TWO_PI);
        const radius = p.random(55, 280);
        const x = cx + p.cos(angle) * radius * 1.18;
        const y = cy + p.sin(angle) * radius * 0.9;

        bgLayer.fill(255, p.map(radius, 55, 280, 20, 1));
        bgLayer.circle(x, y, p.random(0.6, 1.4));
      }

      for (let i = 0; i < 30000; i += 1) {
        bgLayer.fill(255, p.random(12, 48));
        bgLayer.circle(p.randomGaussian(cx, 70), p.randomGaussian(cy, 58), p.random(0.8, 2.4));
      }

      for (let i = 0; i < 28000; i += 1) {
        bgLayer.fill(255, p.random(2, 13));
        bgLayer.rect(p.random(p.width), p.random(p.height), 1, 1);
      }
    };

    const buildMask = () => {
      maskLayer = p.createGraphics(p.width, p.height);
      maskLayer.pixelDensity(1);
      maskLayer.background(0);
      maskLayer.fill(255);
      maskLayer.noStroke();
      maskLayer.textAlign(p.CENTER, p.CENTER);
      maskLayer.textStyle(p.BOLD);
      maskLayer.textFont("Helvetica");
      maskLayer.textSize(Math.min(p.width * 0.35, p.height * 0.2));
      maskLayer.text(mainWord, p.width / 2, p.height * 0.48);
      maskLayer.loadPixels();
    };

    const isInsideMask = (x, y) => {
      const maskX = Math.floor(x);
      const maskY = Math.floor(y);

      if (maskX < 0 || maskX >= p.width || maskY < 0 || maskY >= p.height) {
        return false;
      }

      return maskLayer.pixels[4 * (maskX + maskY * p.width)] > 10;
    };

    const respawnInsideParticle = (particle, fromBottom = true) => {
      let found = false;

      for (let tries = 0; tries < 500; tries += 1) {
        const x = p.random(25, p.width - 25);
        const y = fromBottom ? p.random(p.height * 0.55, p.height * 0.78) : p.random(80, p.height - 140);

        if (isInsideMask(x, y)) {
          particle.x = x;
          particle.y = y;
          particle.speed = p.random(0.45, 1.7);
          particle.size = p.random(7, 14);
          particle.alpha = p.random(170, 255);
          particle.rot = p.random(-0.22, 0.22);
          particle.rotSpeed = p.random(-0.008, 0.008);
          particle.frag = p.random(fragments);
          particle.noiseOffset = p.random(1000);
          found = true;
          break;
        }
      }

      if (!found) {
        particle.x = p.width / 2;
        particle.y = p.height / 2;
        particle.speed = 1;
        particle.size = 10;
        particle.alpha = 220;
        particle.rot = 0;
        particle.rotSpeed = 0;
        particle.frag = "SYNC";
        particle.noiseOffset = p.random(1000);
      }
    };

    const createInsideParticles = () => {
      insideParticles.length = 0;

      for (let i = 0; i < insideCount; i += 1) {
        const particle = {};
        respawnInsideParticle(particle, false);
        insideParticles.push(particle);
      }
    };

    const respawnOutsideParticle = (particle, fromBottom = true) => {
      if (fromBottom) {
        particle.x = p.random(20, p.width - 20);
        particle.y = p.height + p.random(20, 180);
      } else if (p.random() < 0.65) {
        particle.x = p.random(20, p.width - 20);
        particle.y = p.random(p.height * 0.75, p.height + 100);
      } else {
        particle.x = p.random() < 0.5 ? p.random(-30, p.width * 0.16) : p.random(p.width * 0.84, p.width + 30);
        particle.y = p.random(50, p.height * 0.65);
      }

      particle.speed = p.random(0.7, 2.3);
      particle.size = p.random(9, 24);
      particle.alpha = p.random(135, 255);
      particle.rot = p.random(-p.PI / 2.5, p.PI / 2.5);
      particle.rotSpeed = p.random(-0.018, 0.018);
      particle.frag = p.random(["SYNC", "SYN", "YNC", "SY/NC", "HOC", "DATA"]);
      particle.swing = p.random(1000);
    };

    const createOutsideParticles = () => {
      outsideParticles.length = 0;

      for (let i = 0; i < outsideCount; i += 1) {
        const particle = {};
        respawnOutsideParticle(particle, false);
        outsideParticles.push(particle);
      }
    };

    const rebuildInfoSketch = () => {
      buildStarNoiseBackground();
      buildMask();
      createInsideParticles();
      createOutsideParticles();
    };

    const updateInsideParticles = () => {
      insideParticles.forEach((particle) => {
        particle.y -= particle.speed;
        particle.rot += particle.rotSpeed;
        particle.x += p.map(p.noise(particle.noiseOffset, p.frameCount * 0.01), 0, 1, -0.8, 0.8);

        if (particle.y < 30 || !isInsideMask(particle.x, particle.y)) {
          respawnInsideParticle(particle, true);
        }
      });
    };

    const updateOutsideParticles = () => {
      outsideParticles.forEach((particle) => {
        particle.y -= particle.speed;
        particle.rot += particle.rotSpeed;
        particle.x += p.sin(p.frameCount * 0.018 + particle.swing) * 0.45;

        if (particle.y < -60) {
          respawnOutsideParticle(particle, true);
        }
      });
    };

    const drawParticles = (particles) => {
      p.textAlign(p.CENTER, p.CENTER);
      p.textStyle(p.BOLD);

      particles.forEach((particle) => {
        p.push();
        p.translate(particle.x, particle.y);
        p.rotate(particle.rot);
        p.fill(255, particle.alpha);
        p.textSize(particle.size);
        p.text(particle.frag, 0, 0);
        p.pop();
      });
    };

    const drawLiveNoise = () => {
      p.noStroke();

      for (let i = 0; i < 1400; i += 1) {
        p.fill(255, p.random(4, 22));
        p.rect(p.random(p.width), p.random(p.height), 1, 1);
      }
    };

    const drawScanlines = () => {
      p.stroke(255, 16);
      p.strokeWeight(1);

      for (let y = 0; y < p.height; y += 3) {
        p.line(0, y, p.width, y);
      }
    };

    const drawVignette = () => {
      p.push();
      p.noFill();

      for (let i = 0; i < 120; i += 1) {
        p.stroke(0, p.map(i, 0, 120, 0, 7));
        p.strokeWeight(4);
        p.rect(i, i, p.width - i * 2, p.height - i * 2);
      }

      p.pop();
    };

    p.setup = () => {
      const size = getContainerSize();
      const canvas = p.createCanvas(size.width, size.height);
      canvas.parent(infoP5Container);
      p.pixelDensity(1);
      p.textFont("Helvetica");
      rebuildInfoSketch();
    };

    p.draw = () => {
      p.image(bgLayer, 0, 0);
      drawLiveNoise();
      updateInsideParticles();
      updateOutsideParticles();
      drawParticles(insideParticles);
      drawParticles(outsideParticles);
      drawScanlines();
      drawVignette();
    };

    p.windowResized = () => {
      const size = getContainerSize();
      p.resizeCanvas(size.width, size.height);
      rebuildInfoSketch();
    };
  });
}

const homeLeftP5Container = document.getElementById("home-left-p5");

if (homeLeftP5Container && window.p5) {
  new p5((p) => {
    let horseImg;
    const cell = 7;
    let cols = 0;
    let rows = 0;
    let grid = [];
    let offsetX = 0;
    let offsetY = 0;

    const getContainerSize = () => {
      const rect = homeLeftP5Container.getBoundingClientRect();
      return {
        width: Math.max(1, Math.round(rect.width)),
        height: Math.max(1, Math.round(rect.height))
      };
    };

    const insideGrid = (x, y) => x >= 0 && x < cols && y >= 0 && y < rows;

    const isFilled = (x, y) => {
      if (!insideGrid(x, y)) {
        return false;
      }

      return grid[x][y];
    };

    const createCluster = (x, y, steps) => {
      const walkers = [];

      for (let i = 0; i < 5; i += 1) {
        walkers.push({
          x: x + Math.floor(p.random(-3, 4)),
          y: y + Math.floor(p.random(-3, 4))
        });
      }

      for (let i = 0; i < steps; i += 1) {
        walkers.forEach((walker) => {
          if (insideGrid(walker.x, walker.y)) {
            grid[walker.x][walker.y] = true;

            if (p.random() < 0.52) {
              const next = p.random([
                [1, 0],
                [-1, 0],
                [0, 1],
                [0, -1]
              ]);
              const nx = walker.x + next[0];
              const ny = walker.y + next[1];

              if (insideGrid(nx, ny)) {
                grid[nx][ny] = true;
              }
            }
          }

          const direction = p.random([
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ]);

          walker.x += direction[0];
          walker.y += direction[1];
          walker.x = p.constrain(walker.x, 2, Math.max(2, cols - 3));
          walker.y = p.constrain(walker.y, 2, Math.max(2, rows - 3));
        });
      }
    };

    const generate = () => {
      cols = Math.max(1, Math.floor(p.width / cell));
      rows = Math.max(1, Math.floor(p.height / cell));
      grid = [];

      for (let x = 0; x < cols; x += 1) {
        grid[x] = [];

        for (let y = 0; y < rows; y += 1) {
          grid[x][y] = false;
        }
      }

      if (cols < 8 || rows < 8) {
        return;
      }

      for (let i = 0; i < 14; i += 1) {
        const startX = Math.floor(p.random(4, cols - 4));
        const startY = Math.floor(p.random(4, rows - 4));
        createCluster(startX, startY, p.random(170, 420));
      }

      for (let i = 0; i < 180; i += 1) {
        const x = Math.floor(p.random(2, cols - 2));
        const y = Math.floor(p.random(2, rows - 2));

        grid[x][y] = true;

        if (p.random() < 0.55) {
          const direction = p.random([
            [1, 0],
            [-1, 0],
            [0, 1],
            [0, -1]
          ]);
          const nx = x + direction[0];
          const ny = y + direction[1];

          if (insideGrid(nx, ny)) {
            grid[nx][ny] = true;
          }
        }

        if (p.random() < 0.22) {
          createCluster(x, y, p.random(12, 35));
        }
      }
    };

    const drawFilledCells = () => {
      p.noStroke();
      p.fill(255, 34);

      for (let x = 0; x < cols; x += 1) {
        for (let y = 0; y < rows; y += 1) {
          if (grid[x][y]) {
            p.rect(x * cell, y * cell, cell, cell);
          }
        }
      }
    };

    const drawOutlines = () => {
      p.stroke(255, 145);
      p.strokeWeight(0.8);
      p.noFill();

      for (let x = 0; x < cols; x += 1) {
        for (let y = 0; y < rows; y += 1) {
          if (grid[x][y]) {
            const px = x * cell;
            const py = y * cell;

            if (!isFilled(x, y - 1)) {
              p.line(px, py, px + cell, py);
            }

            if (!isFilled(x + 1, y)) {
              p.line(px + cell, py, px + cell, py + cell);
            }

            if (!isFilled(x, y + 1)) {
              p.line(px, py + cell, px + cell, py + cell);
            }

            if (!isFilled(x - 1, y)) {
              p.line(px, py, px, py + cell);
            }
          }
        }
      }
    };

    const drawHorse = () => {
      p.imageMode(p.CENTER);

      const maxW = p.width * 0.82;
      const maxH = p.height * 0.82;
      const ratio = Math.min(maxW / horseImg.width, maxH / horseImg.height);
      const drawW = horseImg.width * ratio;
      const drawH = horseImg.height * ratio;
      const floatY = p.sin(p.frameCount * 0.025) * 10;
      const floatX = p.cos(p.frameCount * 0.018) * 6;

      p.image(horseImg, p.width / 2 + floatX, p.height / 2 + floatY, drawW, drawH);
    };

    p.preload = () => {
      horseImg = p.loadImage("assets/horse.png.png");
    };

    p.setup = () => {
      const size = getContainerSize();
      const canvas = p.createCanvas(size.width, size.height);
      canvas.parent(homeLeftP5Container);
      p.pixelDensity(1);
      generate();
    };

    p.draw = () => {
      p.background(0);
      offsetX = p.sin(p.frameCount * 0.01) * 14;
      offsetY = p.cos(p.frameCount * 0.012) * 14;

      p.push();
      p.translate(offsetX, offsetY);
      drawFilledCells();
      drawOutlines();
      p.pop();

      drawHorse();

      if (p.frameCount % 110 === 0) {
        generate();
      }
    };

    p.mousePressed = () => {
      generate();
    };

    p.keyPressed = () => {
      if (p.key === "s" || p.key === "S") {
        p.saveCanvas("horse-pixel-motion", "png");
      }
    };

    p.windowResized = () => {
      const size = getContainerSize();
      p.resizeCanvas(size.width, size.height);
      generate();
    };
  });
}

const shopModelImage = document.querySelector("#shop-model-image");

if (shopModelImage && getCurrentPage() === "shop.html") {
  const shopModelImages = [
    "assets/model 7 7.png",
    "assets/model.png",
    "assets/model 2.png",
    "assets/model 4.png",
    "assets/model 5.png",
    "assets/model 6.png"
  ];
  let shopModelIndex = 0;

  shopModelImages.slice(1).forEach((src) => {
    const image = new Image();
    image.src = src;
  });

  window.setInterval(() => {
    shopModelIndex = (shopModelIndex + 1) % shopModelImages.length;
    shopModelImage.classList.add("is-fading");

    window.setTimeout(() => {
      shopModelImage.src = shopModelImages[shopModelIndex];
      shopModelImage.classList.remove("is-fading");
    }, 420);
  }, 4000);
}

(() => {
  const canUseCursor = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (!canUseCursor) {
    return;
  }

  const cursor = document.createElement("div");
  cursor.className = "sync-cursor";
  cursor.setAttribute("aria-hidden", "true");
  cursor.dataset.label = "";
  document.body.appendChild(cursor);

  const interactiveSelector = [
    "a",
    "button",
    "[role='button']",
    ".accordion-trigger",
    ".contact-accordion-trigger",
    ".contact-card-trigger",
    ".info-artist-trigger",
    ".product-card",
    ".ticket-card",
    ".ticket-card a",
    ".ticket-buy",
    ".buy-ticket",
    "img",
    "video",
    "canvas",
    "#home-p5-left-panel",
    "#home-left-p5",
    "#horse-p5-container",
    "#contact-p5-container"
  ].join(",");

  const mediaSelector = [
    "img",
    "video",
    "canvas",
    "#home-p5-left-panel",
    "#home-left-p5",
    "#horse-p5-container",
    "#contact-p5-container"
  ].join(",");

  let mouseX = window.innerWidth / 2;
  let mouseY = window.innerHeight / 2;
  let cursorX = mouseX;
  let cursorY = mouseY;
  let trailClock = 0;
  let hoveredTarget = null;
  const trailLimit = 18;
  const trailFragments = [];

  const getLabel = (target) => {
    if (!target) {
      return "";
    }

    if (target.matches("a, .logo")) {
      return "ENTER";
    }

    if (target.matches("button, [role='button'], .accordion-trigger, .contact-accordion-trigger, .contact-card-trigger")) {
      return "OPEN";
    }

    return "VIEW";
  };

  const removeTrailFragment = (fragment) => {
    const index = trailFragments.indexOf(fragment);

    if (index >= 0) {
      trailFragments.splice(index, 1);
    }

    fragment.remove();
  };

  const addTrailFragment = () => {
    if (reducedMotion) {
      return;
    }

    const fragment = document.createElement("span");
    const offsetX = (Math.random() - 0.5) * 16;
    const offsetY = (Math.random() - 0.5) * 16;

    fragment.className = "sync-trail-fragment";
    fragment.style.left = `${mouseX + offsetX}px`;
    fragment.style.top = `${mouseY + offsetY}px`;
    fragment.style.width = `${3 + Math.floor(Math.random() * 5)}px`;
    fragment.style.height = fragment.style.width;
    document.body.appendChild(fragment);

    trailFragments.push(fragment);

    if (trailFragments.length > trailLimit) {
      removeTrailFragment(trailFragments[0]);
    }

    fragment.addEventListener("animationend", () => removeTrailFragment(fragment), { once: true });
    window.setTimeout(() => {
      if (fragment.isConnected) {
        removeTrailFragment(fragment);
      }
    }, 520);
  };

  const setHoverTarget = (target) => {
    if (hoveredTarget === target) {
      return;
    }

    if (hoveredTarget) {
      hoveredTarget.classList.remove("is-cursor-scanned");
    }

    hoveredTarget = target;

    if (!target) {
      cursor.classList.remove("is-hovering");
      cursor.dataset.label = "";
      return;
    }

    cursor.classList.add("is-hovering");
    cursor.dataset.label = getLabel(target);

    if (target.matches(mediaSelector)) {
      target.classList.add("sync-glitch-target", "is-cursor-scanned");
    }
  };

  const animateCursor = () => {
    cursorX += (mouseX - cursorX) * 0.22;
    cursorY += (mouseY - cursorY) * 0.22;
    cursor.style.left = `${cursorX}px`;
    cursor.style.top = `${cursorY}px`;
    window.requestAnimationFrame(animateCursor);
  };

  document.addEventListener("mousemove", (event) => {
    mouseX = event.clientX;
    mouseY = event.clientY;
    cursor.classList.add("is-active");

    trailClock += 1;

    if (trailClock % 4 === 0) {
      addTrailFragment();
    }
  });

  document.addEventListener("mouseleave", () => {
    cursor.classList.remove("is-active", "is-hovering");
    cursor.dataset.label = "";
    setHoverTarget(null);
  });

  document.addEventListener("mouseover", (event) => {
    const target = event.target.closest(interactiveSelector);
    setHoverTarget(target);
  });

  document.addEventListener("mouseout", (event) => {
    const target = event.target.closest(interactiveSelector);

    if (target && !target.contains(event.relatedTarget)) {
      setHoverTarget(null);
    }
  });

  animateCursor();
})();
