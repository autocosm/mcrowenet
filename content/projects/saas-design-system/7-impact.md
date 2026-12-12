### Reusable patterns cut UI ticket time by 75%

Median UI ticket time fell 75%, and identified UI debt fell 40% in twelve months. I wrote more than 5,000 lines of production front-end code, so the system lives in the shipped application.

<div data-rt-embed-type='true'><figure class='rt-table is-caption-below is-stack' data-rt-table><div class='rt-table_scroll'><table><caption>The CSS before and after. Hard-coded hex values fell from about 390 to 7, and var() references rose from 17 to about 449.</caption><thead><tr><th scope='col'>Signal</th><th scope='col' class='is-num'>Earlier CSS</th><th scope='col' class='is-num'>New CSS</th><th scope='col'>What changed</th></tr>
</thead>
<tbody><tr><th scope='row'>Hard-coded hex references</th><td class='is-num'>~390</td><td class='is-num'><strong>7</strong></td><td><strong>↓ 98%</strong></td></tr>
<tr><th scope='row'>Unique hard-coded hex values</th><td class='is-num'>71</td><td class='is-num'><strong>7</strong></td><td>Almost eliminated downstream literals</td></tr>
<tr><th scope='row'><code>var()</code> usage</th><td class='is-num'>17</td><td class='is-num'><strong>~449</strong></td><td>~26× greater token consumption</td></tr>
<tr><th scope='row'>App-level custom-property declarations</th><td class='is-num'>4</td><td class='is-num'><strong>~158</strong></td><td>Semantic/component tokens now do real work</td></tr>
<tr><th scope='row'>Pixel values</th><td class='is-num'>~749</td><td class='is-num'><strong>~175</strong></td><td><strong>↓ 77%</strong></td></tr>
<tr><th scope='row'><code>rem</code> values</th><td class='is-num'>1</td><td class='is-num'><strong>~442</strong></td><td>Relative sizing becomes the norm</td></tr>
<tr><th scope='row'><code>font:</code> shorthand declarations</th><td class='is-num'>79</td><td class='is-num'><strong>0</strong></td><td>Typography stops being locally reset</td></tr>
<tr><th scope='row'><code>:is()</code>, <code>:where()</code>, <code>:has()</code></th><td class='is-num'>0</td><td class='is-num'><strong>22</strong></td><td>Modern low-specificity composition</td></tr>
<tr><th scope='row'><code>display: flex</code> / <code>grid</code></th><td class='is-num'>0</td><td class='is-num'><strong>12</strong></td><td>Modern layout enters the architecture</td></tr>
<tr><th scope='row'>Border-radius declarations</th><td class='is-num'>6</td><td class='is-num'><strong>31</strong></td><td>More coherent contemporary component language</td></tr>
</tbody>
</table>
</div>
</figure>
</div>

Clinical users kept the workflows they knew. Developers stopped rebuilding the same controls. Design decisions lived in shared code, where anyone on the team could find them.
