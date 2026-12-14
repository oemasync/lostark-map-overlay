/* Regression checks for the GitRoll code-smell fixes (scan 7BaN5CzkB4VmUDPxDzp8).
 * Run with: node tests/gitroll-regressions.js
 * Source-level assertions only; the three components are Leaflet/Electron
 * UI with no runnable test harness in this repo. */
const fs = require("fs");
const path = require("path");

const read = (rel) => fs.readFileSync(path.join(__dirname, "..", rel), "utf8");
const markers = read("src/components/Markers.tsx");
const search = read("src/components/Search.tsx");
const world = read("src/components/World.tsx");
const css = read("src/css/index.css");

const failures = [];
const check = (name, ok) => {
  console.log(`${ok ? "PASS" : "FAIL"} ${name}`);
  if (!ok) failures.push(name);
};

// Markers: CRITICAL nesting - click handler hoisted out of the component tree.
check("Markers: no inline async click handler nested in component", !markers.includes("click: async"));
check("Markers: module-level handleMarkerClick exists", markers.includes("const handleMarkerClick"));
check("Markers: module-level MarkerItem/MarkerOverlay exist",
  markers.includes("const MarkerItem") && markers.includes("const MarkerOverlay"));

// Search: MINOR useState pair reads as value + setter.
check("Search: useState destructured as [query, setQuery]",
  /const \[query, setQuery\] = useState/.test(search));
check("Search: no updateQuery remains", !search.includes("updateQuery"));

// Search: MAJOR optional chaining.
check("Search: world?.zones optional chain", search.includes("world?.zones"));

// Search: MAJOR native buttons instead of role="button" divs.
check("Search: no role=button divs remain", !search.includes('role="button"'));
check("Search: native <button type=button> used", search.includes('<button'));
check("Search: result button has stable name+location key",
  search.includes("key={`${result.name}-${result.location}`}"));
check("Search: back control is a <button> with aria-label",
  search.includes('className="back"') && search.includes('aria-label="Back"'));

// Search: MINOR redundant assertions removed (controlled input instead).
check("Search: no querySelector/DOM assertion remains",
  !search.includes("querySelector") && !search.includes("as HTMLInputElement"));
check("Search: input is controlled via value={query}", search.includes("value={query}"));

// World: MAJOR component definition moved out of parent.
check("World: Zones defined at module scope (not inside default export)",
  world.indexOf("const Zones") < world.indexOf("export default") && world.indexOf("const Zones") !== -1);
check("World: Zones receives props worldZones + dispatch",
  world.includes("worldZones={world.zones}") && world.includes("dispatch={dispatch}"));

// World: MAJOR duplicate case block merged.
check("World: single shared case 1/default icon block",
  (world.match(/case 1:/g) || []).length === 1 && world.includes("default:"));

// World: MAJOR optional chaining.
check("World: world?.zones / world?.markers optional chains",
  world.includes("world?.zones") && world.includes("world?.markers"));

// CSS: buttons need the reset previously provided by div layout.
check("CSS: .search-results button styles present", css.includes(".search-results button"));

if (failures.length) {
  console.error(`\n${failures.length} check(s) failed`);
  process.exit(1);
}
console.log("\nAll GitRoll regression checks passed");
