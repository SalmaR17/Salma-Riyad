export type Shot = { src: string; w: number; h: number; alt: string; caption: string };
const shot = (name: string, w: number, h: number, alt: string, caption: string): Shot => ({ src: `/framer-original/atlas-${name}.webp`, w, h, alt, caption });

export const sketches = [
  shot('wireframe', 2880, 1888, 'Low-fidelity wireframe of the pricing step', 'Wireframe: four steps, one task each'),
  shot('sketch-2', 2400, 1640, 'Hand sketch of the delivery step with a preview showing the API identifier', 'Sketch: delivery settings with a preview beside them'),
  shot('sketch-3', 2400, 1640, 'Hand sketch of the pricing step with a €44 monthly preview beside the tier fields', 'Sketch: pricing with a live preview'),
  shot('sketch-4', 2400, 1640, 'Hand sketch of the review step with an edit link per section', 'Sketch: Review as the hub for edits'),
  shot('sketch-5', 2400, 1640, 'Hand sketch of the package list showing an unsaved package and a warning', 'Sketch: unsaved state after Review'),
  shot('sketch-6', 2400, 1640, 'Hand sketch of the package list at the five-package limit', 'Sketch: limit stated before the error'),
];
export const iteration = [
  shot('iteration-before', 2400, 2583, 'First iteration of the pricing step with tier settings and preview in two separate panels', 'Iteration 1: settings and preview split into two panels'),
  shot('iteration-after', 2400, 2690, 'Final pricing step with one form per tier, the rules stated above the fields and a collapsed second tier', 'Final: one form per tier, rules visible, Tier 2 editable in place'),
];
export const decisions = [
  { title: 'Live price preview', text: 'At €40 a month with 10,000 calls included, 12,000 calls show €44 before anything is saved.', shot: shot('main-05', 2400, 2627, 'Pricing step with a monthly price preview of €44.00 at 12,000 API calls', 'Live price preview') },
  { title: 'Expandable package cards', text: 'Publishers compare packages in place. The 5-package limit keeps the list short, so no pagination.', shot: shot('main-01', 2400, 1857, 'Package list with the package limits in a banner and an expanded package card', 'Expandable package cards') },
  { title: 'Visible system status', text: 'New unsaved, Unsaved changes and Active combine colour and text.', shot: shot('main-08', 2400, 2100, 'Package list with an unsaved changes warning and the new package tagged New unsaved', 'Visible system status') },
  { title: 'Error prevention', text: 'Limits are stated up front, and every inline error explains how to recover.', shot: shot('error-tier', 2400, 3110, 'Pricing step with an inline error asking the publisher to rename Tier 2', 'Error prevention') },
];
export const flow = [
  shot('main-02', 2400, 1633, 'Delivery step with no API selected and Continue disabled', 'Delivery: choose the API'),
  shot('main-04', 2400, 1277, 'Pricing step asking the publisher to choose a saved pricing model', 'Pricing: choose a saved model'),
  shot('main-06', 2400, 1678, 'Package details step with name, description and a package preview', 'Package details with a preview'),
  shot('main-07', 2400, 2208, 'Review step summarising delivery, pricing model, tiers and billing codes', 'Review before adding to the list'),
  shot('main-09', 2400, 2100, 'Package list after Save and publish with a success banner and the package tagged Active', 'Saved and published: Active'),
  shot('main-10', 2400, 2208, 'Overview page of the active package with edit and delete actions', 'Package overview'),
];
export const edges = [
  shot('edit-tier', 2400, 2627, 'Pricing step in edit mode with Tier 1 open and Tier 2 collapsed with an Edit tier link', 'Edit mode: collapsed tiers open with Edit tier'),
  shot('edit-open', 2400, 2208, 'Review step in edit mode with an edit icon next to each section', 'Review links back to each step'),
  shot('model-edit', 2400, 1640, 'Edit pricing model form with read-only fields because packages use the model', 'Locked fields explain why'),
  shot('edge-manual', 2400, 1820, 'Delivery step with manual approval and a required approval instructions field', 'Manual approval adds instructions'),
  shot('edge-pricing-off', 2400, 1210, 'Pricing step with pricing switched off, the package is free', 'Pricing off skips tiers'),
  shot('error-limit', 2400, 1733, 'Package list at five packages with an error banner explaining how to recover', 'Sixth package prevented'),
];
export const system = [
  shot('component-card', 2400, 2667, 'Component sheet for the expandable package card, status tags, rules and the price preview', 'Package card, status tags and price preview'),
  shot('dark-pricing', 2400, 2627, 'Pricing step in the dark theme', 'Same screens on the dark theme'),
];
