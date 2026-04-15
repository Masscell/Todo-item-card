# Todo Card Component

A modern, highly interactive, and accessible Todo Task Card built with semantic HTML, vanilla JavaScript, and pure CSS using a premium dark-mode aesthetic. 

This project evolved from a static presentational component (Stage 0) into a fully interactive stateful module (Stage 1).

---

What Changed from Stage 0

The core architecture was extended to introduce real-time interactivity and a localized state engine without needing a frontend framework (like React or Vue). 

1. **DOM Refactoring (Read vs. Edit)**  
   The card layout was wrapped inside a standard `.read-view` namespace. A hidden `<form>` element was introduced containing native inputs to act as the Edit Mode view.
2. **Dynamic UI Controls**  
   - Added a bi-directional Status Control dropdown to manage "Pending / In Progress / Done" synchronized perfectly with the standard Checkbox logic.
   - Introduced a new **Priority Indicator**, rendering as a color-coded left-border highlight to give strong peripheral visual context to card priority.
   - Inserted Expand/Collapse limits (`line-clamp`) directly to the description with a clean toggle button for long-text flexibility.
3. **Complex Time Management**  
   - Converted the static due-date markup to dynamically crunch millisecond timestamps. 
   - Introduced granular intervals displaying values in days, hours, and minutes, complete with an explicitly visible `Overdue` warning badge trigger.
   - Added logic to freeze intervals and replace textual values with "Completed" upon status switches.

---

## New Design Decisions

- **Premium "System" Aesthetic:** Uses a sleek space-gray dark mode palette accented with glowing glassmorphism gradients and an animated SVG checkmark to deliver a "Senior Frontend Developer" vibe inspired by modern dashboards like Linear.
- **Micro-Interactions over Overhauls:** Tying standard DOM events (`mousemove`) perfectly to CSS Custom Properties (`--mouse-x` / `--mouse-y`) to power an intelligent spotlight-hover mechanic underneath the user's cursor purely rendered securely by standard CSS layers.
- **Layout Stacking:** Opted to prioritize vertical stacking architectures for inputs during Edit view utilizing deep padding layers to ensure tapping on mobile formats felt perfectly sized at sizes near 320px endpoints.
- **Native Selects:** Engineered standard HTML `<select>` menus stripped of heavy `Webkit / Moz appearance bounds`, allowing standard hardware keyboards or Mobile OS bottom-sheet overlays to control the menus seamlessly while making them look completely customized.

---

## Accessibility (A11y) Notes

From the bottom up, strict focus and assistive technology support were maintained:
- **ARIA & States:** `aria-expanded` and `aria-controls` explicitly bind the new toggle description button directly reading screen-reader focus to the text. `aria-live="polite"` handles all ticking time-remaining shifts without jarring interactions.
- **Focus Trapping & Resumption:** Moving out of the Edit Form seamlessly focuses back onto the `Edit Button` natively so a pure keyboard tab user experiences no jumps in memory.
- **Labeled Forms:** The injected `<form>` handles perfect labeling formats `<label for="id_tag">` guaranteeing strict standards without relying completely on floating `aria-label` tags.
- **Keyboard Navigation Path Flow:** Native semantic button placements ensure keyboard navigations follow a highly predictable `Tab → Checkbox → Status → Expand → Edit → Delete` path.

---

## Known Limitations

1. **State Persistence:** Currently, this operates effectively as a single interactive module utilizing a localized JavaScript Variable `state` dictionary representing purely Front-End logic. Reloading the page will cause data to default back to script bindings, as it currently doesn't link to `localStorage`, `IndexedDB`, or a Database endpoint.
2. **Height Transition Shifts:** Expand / collapse behavior relies on `line-clamp` toggling instead of perfectly calculating static `max-height` transitions, resulting in sudden height jumps instead of smooth sliding animations to prioritize raw performance mapping.
3. **Form Submissions:** The 'Save' logic relies solely on Front-End text manipulations via HTML Events; validation is handled gently through DOM logic parsing rather than strict backend validation chains.
