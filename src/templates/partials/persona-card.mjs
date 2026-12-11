// Persona card. outcome: true for "What changed for them".
import { html } from "../lib/html.mjs";

export const personaCard = (persona, { outcome = false } = {}) => html`
  <div class="persona_card${outcome ? " is-outcome" : ""}">
    <div class="persona_header">
      <div class="persona_portrait">
        ${persona.avatar?.src && html`<img class="persona_avatar" src="${persona.avatar.src}" alt="" loading="lazy" decoding="async">`}
        ${outcome && html`<div class="persona_check" role="img" aria-label="Outcome achieved"></div>`}
      </div>
      <div>
        <h4 class="persona_name">${persona.name}</h4>
        <div class="persona_role">${persona.role}</div>
      </div>
    </div>
    <p class="persona_text">${outcome ? persona.outcomeShort : persona.problemShort}</p>
  </div>`;
