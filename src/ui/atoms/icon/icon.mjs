// View model for atoms/icon: the icon's SVG by name, as trusted markup.
// Template literals can import { icons } from ./icons.mjs directly.
import { icons } from "./icons.mjs";

export default ({ name }) => ({ svg: icons[name] });
