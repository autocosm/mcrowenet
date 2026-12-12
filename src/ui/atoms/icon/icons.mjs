// Inline SVG icons (trusted markup). They use currentColor, so they follow
// the text color; that's why they're inline rather than <img>.
import { raw } from "../../../lib/html.mjs";

export const icons = {
  brandMark: raw(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 150 120" fill="none" aria-hidden="true" focusable="false"><path d="M145.187 2.86102e-06L89.4272 0C86.2006 0 78.4636 0 74.3224 2.69336C68.2145 6.6658 68.716 12 69.8784 15.4883L105.332 120H150C108.842 97.5 101.204 59.5 103.738 39.9925C106.14 21.5 118.874 7.06149 145.187 2.86102e-06Z" fill="currentColor"/><path d="M2.93156 0.0085659C2.94401 0.0029211 2.95753 0 2.97121 0H42.9137C47.6441 0 51.8798 2.8126 53.5481 7.06149L91.9936 120H57.6313L37.5807 55.8525C31.1505 35.2807 19.6109 17.0117 2.54079 3.31192C1.4093 2.40384 1.60926 0.608016 2.93156 0.0085659Z" fill="currentColor"/><path d="M14.0648 86.4615C10.4614 100.196 0 120 0 120H44.1687L17.2435 36.9231C17.2435 36.9231 18.9854 67.7069 14.0648 86.4615Z" fill="currentColor"/></svg>`),
  sun: raw(`<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><circle cx="8" cy="8" r="3" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M8 1v1.6M8 13.4V15M1 8h1.6M13.4 8H15M3 3l1.1 1.1M11.9 11.9 13 13M3 13l1.1-1.1M11.9 4.1 13 3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>`),
  moon: raw(`<svg class="icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M13.5 9.6A5.8 5.8 0 0 1 6.4 2.5a5.8 5.8 0 1 0 7.1 7.1z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>`),
  close: raw(`<svg viewBox="0 0 20 20" width="20" height="20" aria-hidden="true" style="display:block"><path d="M5 5l10 10M15 5 5 15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`),
  chevron: raw(`<svg class="case-switch_chev" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>`),
  download: raw(`<svg class="icon" viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v9m0 0-3.5-3.5M10 12l3.5-3.5M4 15.5h12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`),
};
