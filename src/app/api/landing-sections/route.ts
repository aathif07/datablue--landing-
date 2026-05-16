import { readFileSync } from "fs"
import { join } from "path"
import { NextResponse } from "next/server"

export async function GET() {
  const htmlPath = join(process.cwd(), "public", "landing-source.html")
  let html = readFileSync(htmlPath, "utf-8")

  const injectedCSS = `
    <style>
      /* Load DataBlue Dot font */
      @font-face {
        font-family: 'DataBlue Dot';
        src: url('/DataBlueDot-Regular.ttf') format('truetype');
        font-weight: normal;
        font-style: normal;
        font-display: swap;
      }

      /* Override ALL headings — Framer uses <strong>, <h1>-<h6>, and <h3> for headings */

      /* Large section headings: "How it works?", "Discover the amazing...", "Built for Efficiency", etc. */
      /* These are <strong class="framer-text"> at 48px */
      h1, h2,
      strong.framer-text {
        font-family: 'DataBlue Dot', monospace !important;
        line-height: 1.1 !important;
        letter-spacing: -0.025em !important;
        font-weight: normal !important;
      }

      /* Mid-level headings: "Measure Real-Time Results", "Plug Into Your Stack" etc. */
      /* These are <h3 class="framer-text"> at 36px and 29px */
      h3 {
        font-family: 'DataBlue Dot', monospace !important;
        line-height: 1.15 !important;
        letter-spacing: -0.025em !important;
        font-weight: normal !important;
      }

      /* Small headings: feature card titles */
      h4, h5 {
        font-family: 'DataBlue Dot', monospace !important;
        line-height: 1.2 !important;
        letter-spacing: -0.01em !important;
        font-weight: normal !important;
      }

      /* Hide only the landing's own hero, nav, footer, and CTA — we use our own */
      [data-framer-name="Hero Section"],
      [data-framer-name="Partner Section"],
      [data-framer-name="Bento Cards Section"],
      nav[data-framer-name="Phone"],
      nav[data-framer-name="Desktop"],
      section[data-framer-name="Phone"],
      section[data-framer-name="Desktop"],
      section[data-framer-name="Tablet"],
      [data-framer-name="Mobile"],
      nav, header,
      footer,
      .__framer-badge {
        display: none !important;
      }

      body {
        margin: 0 !important;
        padding: 0 !important;
        background: #ffffff !important;
        overflow-x: hidden !important;
      }
      /* The Framer root container has rgb(248,249,250) grey — force white */
      .framer-EIqG8.framer-4ze9u4 {
        background-color: #ffffff !important;
      }
      /* How it Works section also has grey bg */
      #how-it-works {
        background-color: #ffffff !important;
      }

      /* Dark mode */
      html.dark-mode {
        filter: invert(1) hue-rotate(180deg);
        background: transparent !important;
      }
      html.dark-mode img,
      html.dark-mode video,
      html.dark-mode picture,
      html.dark-mode [style*="background-image"] {
        filter: invert(1) hue-rotate(180deg);
      }
    </style>

    <script>
      window.addEventListener('message', function(e) {
        if (e.data && e.data.type === 'theme-change') {
          if (e.data.theme === 'dark') {
            document.documentElement.classList.add('dark-mode');
          } else {
            document.documentElement.classList.remove('dark-mode');
          }
        }
      });
      window.addEventListener('load', function() {
        window.parent.postMessage({ type: 'theme-request' }, '*');
      });

      // Report height to parent — find last visible section's bottom
      function reportHeight() {
        // Find FAQ Section — it's always the last visible section
        var faq = document.querySelector('[data-framer-name="FAQ Section"]');
        var h;
        if (faq) {
          var r = faq.getBoundingClientRect();
          h = Math.ceil(r.top + r.height) + 40;
        } else {
          h = document.body.scrollHeight;
        }
        window.parent.postMessage({ type: 'iframe-height', height: h }, '*');
      }
      // Poll to catch async Framer rendering, but stabilize
      var stableCount = 0;
      var lastH = 0;
      setInterval(function() {
        var faq = document.querySelector('[data-framer-name="FAQ Section"]');
        if (faq) {
          var r = faq.getBoundingClientRect();
          var h = Math.ceil(r.top + r.height) + 40;
          if (h === lastH) { stableCount++; } else { stableCount = 0; lastH = h; }
          // Only report when stable or first few times
          if (stableCount < 3) {
            window.parent.postMessage({ type: 'iframe-height', height: h }, '*');
          }
        } else {
          window.parent.postMessage({ type: 'iframe-height', height: document.body.scrollHeight }, '*');
        }
      }, 500);
      window.addEventListener('load', function() { setTimeout(reportHeight, 1000); setTimeout(reportHeight, 3000); });
    </script>
  `

  html = html.replace("</head>", injectedCSS + "</head>")

  return new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
}
