/* Shared behaviour for every page: footer year, mobile sidebar, schedule
   times and particle canvas. */
document.getElementById('year').textContent = new Date().getFullYear();

// Mobile Sidebar Toggles
const sidebar = document.getElementById('sidebar');
const sidebarOverlay = document.getElementById('sidebarOverlay');
const sidebarTrigger = document.getElementById('openSidebar');
const sidebarClose = document.getElementById('closeSidebar');

function toggleSidebar(open) {
  sidebar.classList.toggle('open', open);
  sidebarOverlay.classList.toggle('open', open);
  if (sidebarTrigger) sidebarTrigger.setAttribute('aria-expanded', String(open));

  // Keep keyboard focus with the drawer rather than leaving it behind the overlay.
  if (open) {
    sidebarClose.focus();
  } else if (sidebarTrigger) {
    sidebarTrigger.focus();
  }
}

sidebarTrigger.addEventListener('click', () => toggleSidebar(true));
sidebarClose.addEventListener('click', () => toggleSidebar(false));
sidebarOverlay.addEventListener('click', () => toggleSidebar(false));

// Escape closes the drawer, like the overlay and the close button.
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && sidebar.classList.contains('open')) toggleSidebar(false);
});

// Convert schedule times to the viewer's local timezone
/* The schedule is written in the streamer's zone, so every visitor sees the
   same instants on their own clock. Slots are marked up as
     <span class="convert-time" data-time="HH:MM" data-day="0-6">11:00 PM</span>
   where data-day is optional (0 = Sunday) and marks a weekly slot. Without
   JavaScript the original text stays on the page. */
const SCHEDULE_TIME_ZONE = 'America/Denver';

function getLocalTimeZoneAbbr(date) {
  const tzPart = new Intl.DateTimeFormat(undefined, { timeZoneName: 'short' })
    .formatToParts(date || new Date())
    .find(part => part.type === 'timeZoneName');

  if (tzPart && tzPart.value) return tzPart.value;
  return Intl.DateTimeFormat().resolvedOptions().timeZone || 'Local Time';
}

/** Offset in ms between the wall clock in `zone` and UTC at that instant. */
function zoneOffsetMs(date, zone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone,
    hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit', second: '2-digit'
  }).formatToParts(date).reduce((acc, part) => {
    if (part.type !== 'literal') acc[part.type] = Number(part.value);
    return acc;
  }, {});

  const asUtc = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour % 24, parts.minute, parts.second);
  return asUtc - Math.floor(date.getTime() / 1000) * 1000;
}

/** The instant at which `zone`'s clock reads the given wall time. */
function wallTimeInZone(year, month, day, hours, minutes, zone) {
  const wall = Date.UTC(year, month - 1, day, hours, minutes);
  const firstGuess = wall - zoneOffsetMs(new Date(wall), zone);
  // One refinement pass, because the offset differs either side of a DST change.
  return new Date(wall - zoneOffsetMs(new Date(firstGuess), zone));
}

/** Today's date as `zone` sees it, so "today" means the streamer's today. */
function datePartsInZone(date, zone) {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: zone, year: 'numeric', month: 'numeric', day: 'numeric'
  }).formatToParts(date).reduce((acc, part) => {
    if (part.type !== 'literal') acc[part.type] = Number(part.value);
    return acc;
  }, {});

  return { year: parts.year, month: parts.month, day: parts.day };
}

function updateScheduleTimes() {
  const tzAbbr = getLocalTimeZoneAbbr();

  const tzBadge = document.getElementById('user-tz-label');
  if (tzBadge) {
    tzBadge.textContent = tzAbbr;
  }

  const now = new Date();
  const sourceToday = datePartsInZone(now, SCHEDULE_TIME_ZONE);
  const sourceWeekday = new Date(Date.UTC(sourceToday.year, sourceToday.month - 1, sourceToday.day)).getUTCDay();

  document.querySelectorAll('.convert-time').forEach(el => {
    const wallTime = el.getAttribute('data-time');
    if (!wallTime) return;

    const [hours, minutes] = wallTime.split(':').map(Number);
    const slotWeekday = el.hasAttribute('data-day') ? Number(el.getAttribute('data-day')) : null;
    const daysAhead = slotWeekday === null ? 0 : (slotWeekday - sourceWeekday + 7) % 7;

    // Use the date this slot next happens on, so the DST offset is the right one.
    const when = wallTimeInZone(
      sourceToday.year, sourceToday.month, sourceToday.day + daysAhead,
      hours, minutes, SCHEDULE_TIME_ZONE
    );

    let text = when.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

    // Viewers far from the streamer can land on a different weekday.
    if (slotWeekday !== null) {
      const localWeekday = new Date(when.getFullYear(), when.getMonth(), when.getDate()).getDay();
      if (localWeekday !== slotWeekday) {
        text = `${when.toLocaleDateString([], { weekday: 'short' })} ${text}`;
      }
    }

    el.textContent = text;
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
