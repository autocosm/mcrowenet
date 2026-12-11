// Inset illustrations: a small UI panel per case study scene, drawn in HTML
// over a card's or hero's art. Ported from the Webflow illustration library
// (<template id="mc-inset-library"> in the page footer); styles are in
// css/components/case-card-insets.css.
//
//   insetFor(scene)   markup for a scene from SCENE_OF in lib/cms.js, or ""
//   fillRamps(root)   fills [data-ramp="<hue>"] with nine OKLCH swatches
//
// The live cards and heroes show thumbnail images and no inset, so nothing
// calls insetFor() yet; it's here so the panels can come back without
// another trip to Webflow.
import { html, raw } from "../lib/html.js";

const INSETS = {
  cathlab: html`
    <div class="case-card_inset is-panel" data-scene="cathlab">
      <div class="inset-system_board">
        <div class="inset-system_ramp" data-ramp="230"></div>
        <div class="inset-system_type">
          <span class="inset-system_aa">Aa</span>
          <span class="inset-system_tokens">--font-ui<br>--step-0 / 1.0625rem<br>--space: 4px multiples</span>
        </div>
        <div class="inset-system_buttons">
          <span class="inset-system_button">Save coding</span>
          <span class="inset-system_button is-secondary">Preview</span>
          <span class="inset-system_button is-disabled">Disabled</span>
        </div>
        <div class="inset-system_alert"><b>Procedure saved</b>Charges post after review. You can still edit codes.</div>
      </div>
    </div>`,

  dojang: html`
    <div class="case-card_inset is-panel" data-scene="dojang">
      <ol class="inset-journey_list">
        <li class="inset-journey_track" aria-hidden="true"></li>
        <li class="inset-journey_item"><span class="inset-journey_dot"></span>Search and social</li>
        <li class="inset-journey_item is-auto"><span class="inset-journey_dot"></span>Form captures program and location</li>
        <li class="inset-journey_item"><span class="inset-journey_dot"></span>Book a trial class</li>
        <li class="inset-journey_item is-auto"><span class="inset-journey_dot"></span>Eight-week follow-up runs itself</li>
        <li class="inset-journey_item"><span class="inset-journey_dot"></span>Front desk welcome</li>
        <li class="inset-journey_item"><span class="inset-journey_dot"></span>First class</li>
      </ol>
    </div>`,

  nightroad: html`
    <div class="case-card_inset" data-scene="nightroad">
      <div class="inset-phone_component">
        <div class="inset-phone_header"><span>Fall tour</span><span>8 dates</span></div>
        <div class="inset-phone_day"><b>14</b><span>Asheville<small>Load-in 4:00 pm</small></span><span class="inset-phone_state is-confirmed">Confirmed</span></div>
        <div class="inset-phone_day"><b>15</b><span>Knoxville<small>Lodging missing</small></span><span class="inset-phone_state is-need">Needs info</span></div>
        <div class="inset-phone_day"><b>16</b><span>Off day<small>Hotel booked</small></span><span class="inset-phone_state is-ready">Ready</span></div>
      </div>
    </div>`,

  hospital: html`
    <div class="case-card_inset" data-scene="hospital">
      <div class="inset-sites_stack">
        <div class="inset-sites_window">WordPress, 2017<i></i><i></i><i></i></div>
        <div class="inset-sites_window">Webflow, 2019<i></i><i></i><i></i></div>
        <div class="inset-sites_window">In-house, 2021<i></i><i></i><i></i></div>
      </div>
    </div>`,

  cabin: html`
    <div class="case-card_inset is-panel" data-scene="cabin">
      <div class="inset-steps_board">
        <div>Steps to book, before<div class="inset-steps_bar"><span></span><span></span><span></span><span></span><span></span><span></span></div></div>
        <div>After the redesign<div class="inset-steps_bar is-after"><span></span><span></span><span></span></div></div>
      </div>
    </div>`,

  faxdesk: html`
    <div class="case-card_inset is-panel" data-scene="faxdesk">
      <div class="inset-lms_board">
        <div class="inset-lms_header"><b>New practice training</b><span>3 of 4 lessons</span></div>
        <div class="inset-lms_progress"><i></i></div>
        <ul class="inset-lms_list">
          <li class="inset-lms_lesson"><span class="inset-lms_check">✓</span>Scheduling basics</li>
          <li class="inset-lms_lesson"><span class="inset-lms_check">✓</span>Patient intake</li>
          <li class="inset-lms_lesson"><span class="inset-lms_check">✓</span>Billing and claims</li>
          <li class="inset-lms_lesson is-next"><span class="inset-lms_check">✓</span>Reports</li>
        </ul>
        <div class="inset-lms_unlock">Support access unlocks when training is complete</div>
      </div>
    </div>`,
};

/** Inset markup for a scene, or "" for none. Call fillRamps() once it's in the page. */
export const insetFor = (scene) => INSETS[scene] || raw("");

/** Nine-step lightness ramp at the element's hue (System/Script in Webflow). */
export function fillRamps(root = document) {
  root.querySelectorAll("[data-ramp]").forEach((ramp) => {
    if (ramp.children.length) return;
    const hue = ramp.getAttribute("data-ramp");
    [0.96, 0.9, 0.82, 0.74, 0.66, 0.58, 0.5, 0.42, 0.34].forEach((l) => {
      const swatch = document.createElement("span");
      swatch.style.background = `oklch(${l} ${l > 0.9 ? 0.03 : 0.12} ${hue})`;
      ramp.append(swatch);
    });
  });
}
