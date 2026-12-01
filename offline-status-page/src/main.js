import './styles.css';

const root = document.querySelector('#root');

root.innerHTML = `
  <main class="site-status">
    <section class="hero-panel">
      <header class="site-header">
        <a class="brand-link" href="https://circuitry-studios.vercel.app/" target="_blank" rel="noreferrer" aria-label="Circuitry Studios">
          <img src="/assets/circuitry-landscape-light.png" alt="Circuitry Studios" class="brand-logo" />
        </a>
        <div class="header-meta">
          <span>WEBSITE STATUS</span>
          <span class="meta-divider"></span>
          <span>01 / 01</span>
        </div>
      </header>

      <div class="hero-grid">
        <div class="hero-copy">
          <p class="eyebrow"><span class="live-dot"></span> IN PROGRESS / TEMPORARILY OFFLINE</p>
          <h1>We’re making this<br /> <em>better.</em></h1>
          <p class="hero-lede">This digital experience is temporarily unavailable while careful work happens behind the scenes.</p>
          <div class="hero-actions">
            <button class="primary-action" type="button"><span>CHECK BACK SOON</span><b>↗</b></button>
            <span class="quiet-note">The work is underway.</span>
          </div>
        </div>

        <div class="circuit-art" aria-hidden="true">
          <svg viewBox="0 0 560 430" role="presentation">
            <g class="circuit-lines">
              <path d="M24 84h150v68h88v-45h108v85h146" />
              <path d="M110 24v60M262 152v124h98v-64h128" />
              <path d="M24 350h95v-82h84v58h160v-96h72" />
              <path d="M360 24v60h92v92h70" />
            </g>
            <g class="circuit-nodes">
              <circle cx="24" cy="84" r="4" /><circle cx="174" cy="84" r="4" />
              <circle cx="262" cy="152" r="5" /><circle cx="478" cy="192" r="5" />
              <circle cx="110" cy="24" r="4" /><circle cx="360" cy="24" r="4" />
              <circle cx="24" cy="350" r="4" /><circle cx="119" cy="268" r="4" />
              <circle cx="279" cy="326" r="5" /><circle cx="431" cy="230" r="4" />
              <circle cx="522" cy="176" r="4" />
            </g>
            <g class="circuit-labels">
              <text x="25" y="405">CS / 01 — IDEA TO IMPACT</text>
              <text x="402" y="20">BUILD / CAREFULLY</text>
            </g>
          </svg>
        </div>
      </div>

      <div class="hero-footer">
        <span>SCROLL TO EXPLORE</span>
        <span class="scroll-line"></span>
      </div>
    </section>

    <section class="studio-panel">
      <div class="section-kicker">01 / THE STUDIO</div>
      <div class="studio-content">
        <h2>Creative thinking.<br /><span>Technical execution.</span></h2>
        <div class="studio-copy">
          <p>Every visual choice has a reason. Every technical choice should make the experience work better.</p>
          <p class="studio-muted">This page is a quiet holding place while that same care is applied behind the scenes.</p>
          <a class="text-link" href="https://circuitry-studios.vercel.app/" target="_blank" rel="noreferrer">MEET THE STUDIO <b>↗</b></a>
        </div>
      </div>
      <div class="principles-grid">
        <article><span>01</span><h3>Design with purpose.</h3><p>Every visual choice has a reason.</p></article>
        <article><span>02</span><h3>Technology that works.</h3><p>Practical solutions, not tech for tech’s sake.</p></article>
        <article><span>03</span><h3>Built for what’s next.</h3><p>Digital experiences made to grow.</p></article>
      </div>
    </section>

    <footer class="site-footer">
      <div class="footer-brand">
        <img src="/assets/circuitry-landscape-light.png" alt="Circuitry Studios" class="brand-logo" />
        <p>Creative technology<br />for ambitious businesses.</p>
      </div>
      <div class="footer-status"><span class="live-dot"></span> TEMPORARY STATUS PAGE</div>
      <div class="footer-credit">BUILT WITH CARE.<br /><a href="https://circuitry-studios.vercel.app/" target="_blank" rel="noreferrer">CIRCUITRY STUDIOS <b>↗</b></a></div>
    </footer>
  </main>
`;

document.querySelector('.primary-action').addEventListener('click', () => window.location.reload());
