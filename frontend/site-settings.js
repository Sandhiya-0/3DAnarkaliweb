/**
 * Applies live website content & theme settings edited in the Admin Console.
 * Uses textContent only and silently preserves default HTML if offline.
 */
import { fetchSettings } from './api.js';

function setText(selector, value) {
  if (!value) return;
  document.querySelectorAll(selector).forEach((el) => {
    el.textContent = value;
  });
}

function applySettings(s) {
  if (!s) return;

  // Theme variables
  const root = document.documentElement;
  if (s.accentGold) root.style.setProperty('--color-gold-champagne', s.accentGold);
  if (s.accentSky) root.style.setProperty('--color-gold-light', s.accentSky);
  if (s.bgDarkest) root.style.setProperty('--color-bg-darkest', s.bgDarkest);

  // Brand identity
  setText('.brand-name', s.brandName);
  setText('.brand-sub', s.brandSub);

  // Announcement ticker
  setText('.announcement-item-1 span', s.announcement1);
  setText('.announcement-item-2 span', s.announcement2);
  setText('.announcement-item-3 strong', s.announcement3);

  // Hero section
  setText('.reference-eyebrow .eyebrow-txt', s.heroEyebrow);
  setText('.headline-row-1', s.heroHeadline1);
  const row2 = document.querySelector('.headline-row-2');
  if (row2 && (s.heroHeadline2 || s.heroHeadlineAccent)) {
    const accent = document.createElement('span');
    accent.className = 'headline-twirl-cursive';
    accent.textContent = s.heroHeadlineAccent || 'Twirl';
    row2.textContent = `${s.heroHeadline2 || 'Every'} `;
    row2.appendChild(accent);
  }
  setText('.reference-subtitle', s.heroSubtitle);

  // Couture Salon (may mount asynchronously after fetchWardrobe)
  const applySalon = () => {
    setText('.salon-head h2', s.salonTitle);
    setText('.salon-head p', s.salonSubtitle);
  };
  applySalon();
  if (!document.querySelector('.salon-head')) {
    const room = document.getElementById('virtualWardrobeRoom');
    if (room) {
      const obs = new MutationObserver(() => {
        if (document.querySelector('.salon-head')) {
          applySalon();
          obs.disconnect();
        }
      });
      obs.observe(room, { childList: true });
    }
  }

  // Collection Archive section
  setText('#collection .section-kicker', s.collectionKicker);
  setText('#collection .section-title', s.collectionTitle);
  setText('#collection .section-lead', s.collectionLead);

  // Flare Calculator section
  setText('#flare-calculator .section-kicker', s.calcKicker);
  setText('#flare-calculator .section-title', s.calcTitle);
  setText('#flare-calculator .section-lead', s.calcLead);

  // Craftsmanship & Our Story
  setText('#craftsmanship .section-kicker', s.craftKicker);
  setText('#craftsmanship .section-title', s.craftTitle);
  setText('#craftsmanship .section-lead', s.craftLead);
  setText('#our-story .quote-text', s.storyQuote);
  setText('#our-story .author-name', s.storyAuthor);
  setText('#our-story .author-role', s.storyRole);

  // Contact section
  setText('#contact .section-kicker', s.contactKicker);
  setText('#contact .contact-title', s.contactTitle);
  setText('#contact .contact-lead', s.contactLead);
  const contactVals = document.querySelectorAll('#contact .contact-item .item-val');
  if (contactVals[0] && s.contactAddress) contactVals[0].textContent = s.contactAddress;
  if (contactVals[1] && s.contactEmail) contactVals[1].textContent = s.contactEmail;

  // Footer
  setText('.footer-tagline', s.footerTagline);
  setText('.copyright-text', s.footerCopyright);
}

fetchSettings().then(applySettings);
