/* Shared behaviour for every page: footer year, mobile sidebar, particle canvas.
   The schedule helpers are no-ops on pages that have no .convert-time elements. */
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile Sidebar Toggles
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');

function toggleSidebar(open) {
  if (open) {
    sidebar.classList.add('open');
    sidebarOverlay.classList.add('open');
  } else {
    sidebar.classList.remove('open');
    sidebarOverlay.classList.remove('open');
  }
}

document.getElementById('openSidebar').addEventListener('click', () => toggleSidebar(true));
document.getElementById('closeSidebar').addEventListener('click', () => toggleSidebar(false));
sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

// Convert times dynamically to viewer's local timezone
function getLocalTimeZoneAbbr(date) {
  const tzPart = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
    .formatToParts(date || new Date())
    .find(part => part.type === 'timeZoneName');

  if (tzPart && tzPart.value) return tzPart.value;
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
}

function updateScheduleTimes() {
  const tzAbbr = getLocalTimeZoneAbbr();
  
  const tzBadge = document.getElementById('user-tz-label');
  if (tzBadge) {
    tzBadge.textContent = tzAbbr;
  }

  const timeElements = document.querySelectorAll('.convert-time');
  timeElements.forEach(el => {
    const utcTimeString = el.getAttribute('data-utc');
    if (!utcTimeString) return;

    const [hours, minutes] = utcTimeString.split(':').map(Number);
    const dayOffset = parseInt(el.getAttribute('data-day-offset') || '0', 10);

    const now = new Date();
    const utcDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + dayOffset, hours, minutes));

    const localTimeStr = utcDate.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    el.textContent = `${localTimeStr} (${tzAbbr})`;
  });
}

updateScheduleTimes();

// Interactive Canvas Particles
const canvas = document.getElementById('particles-canvas');
if (canvas) {
  const ctx = canvas.getContext('2d');

  let width = canvas.width = window.innerWidth;
  let height = canvas.height = window.innerHeight;

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  });

  const particles = [];
  const particleCount = Math.min(Math.floor(width / 25), 45);

  for (let i = 0; i < particleCount; i++) {
    particles.push({
      x: Math.random() * width,
      y: Math.random() * height,
      vx: (Math.random() - 0.5) * 0.5,
      vy: (Math.random() - 0.5) * 0.5,
      size: Math.random() * 2 + 1,
      alpha: Math.random() * 0.5 + 0.2
    });
  }

  function animate() {
    ctx.clearRect(0, 0, width, height);

    const computedStyle = getComputedStyle(document.body);
    const accentColor = computedStyle.getPropertyValue('--accent-primary').trim() || '#00F2FE';

    for (let i = 0; i < particles.length; i++) {
      let p = particles[i];
      p.x += p.vx;
      p.y += p.vy;

      if (p.x < 0) p.x = width;
      if (p.x > width) p.x = 0;
      if (p.y < 0) p.y = height;
      if (p.y > height) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
      ctx.fillStyle = accentColor;
      ctx.globalAlpha = p.alpha;
      ctx.fill();

      for (let j = i + 1; j < particles.length; j++) {
        let p2 = particles[j];
        let dx = p.x - p2.x;
        let dy = p.y - p2.y;
        let dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < 120) {
          ctx.beginPath();
          ctx.moveTo(p.x, p.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.strokeStyle = accentColor;
          ctx.globalAlpha = (1 - dist / 120) * 0.15;
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(animate);
  }

  animate();
}
