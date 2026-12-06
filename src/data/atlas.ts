const f=(n:string)=>`/Salma-Riyad/framer-original/atlas-${n}.webp`;
type Item={title:string;caption?:string;src:string;alt:string};
const i=(n:string,title:string,alt:string,caption?:string):Item=>({src:f(n),title,alt,caption});

export const atlasFlow:Item[]=[
 i('flow','Package flow and branches','Flow diagram: Delivery, Pricing, Package details and Review lead to a draft added to the package list, then saving the list. Branches for pricing off, an invalid tier and a sixth package.','Delivery → Pricing → Package details → Review → draft added to the list → save. Branches: pricing off, invalid tier, 6th package.'),
];
export const atlasConcepts:Item[]=[
 i('wireframe','Concept wireframe','Low-fidelity wireframe of the package configuration concept'),
 i('sketch-1','Sketch: package list','Hand sketch of the package list'),
 i('sketch-2','Sketch: pricing with preview','Hand sketch of the pricing step with a price preview beside the tier fields'),
 i('sketch-3','Sketch: package details','Hand sketch of the package details step'),
 i('sketch-4','Sketch: Review with edit per section','Hand sketch of the Review step with an edit icon per section to jump back to that step'),
 i('sketch-5','Sketch: unsaved state after Review','Hand sketch of the package list after Review: the new package is marked New unsaved and a warning stays until the list is saved'),
 i('sketch-6','Sketch: package limit reached','Hand sketch of the package list at five packages: Create is disabled and a banner explains how to recover'),
];
export const atlasIteration:Item[]=[
 i('iteration-before','Iteration 1','First iteration of the pricing step: tier settings and the monthly price preview in two separate panels','Iteration 1: two panels.'),
 i('iteration-after','Final','Final pricing step: one form with the business rules stated, Carbon actions and the monthly price preview beside the tiers','Final: one form, visible business rules, Carbon actions. The preview stayed.'),
];
export const atlasMain:Item[]=[
 i('main-01','01 · Package list','Package list for FX Rates API with the package limits stated in a banner and an expanded package card'),
 i('main-02','02 · Delivery: choose the API','Delivery step with no API chosen yet and Continue disabled'),
 i('main-03','03 · Delivery: API chosen','Delivery step with FX Rates API chosen; the preview shows the identifier fx-rates-v1'),
 i('main-04','04 · Pricing: choose a model','Pricing step asking the publisher to choose a saved pricing model'),
 i('main-05','05 · Pricing: tiers and preview','Pricing step with tier fields and a monthly price preview'),
 i('main-06','06 · Package details','Package details step with name and description, and a preview of how the package will appear in the list'),
 i('main-07','07 · Review','Review step summarising delivery, pricing model, tiers and billing codes before adding the draft'),
 i('main-08','08 · Draft added: New unsaved','Package list with an Unsaved changes warning and the new package tagged New unsaved'),
 i('main-09','09 · List saved: Draft','Package list after saving: a success banner and the package tagged Draft'),
 i('main-10','10 · Saved draft','Overview page of the saved draft package with edit and delete actions'),
];
export const atlasPreview:Item[]=[atlasMain[4],atlasMain[3]];
export const atlasCards:Item[]=[atlasMain[0],atlasMain[9]];
export const atlasStates:Item[]=[atlasMain[7],atlasMain[8]];
export const atlasErrors:Item[]=[
 i('error-limit','Sixth package','Package list at five packages with an error banner: package limit reached, delete a package before creating a new one'),
 i('error-tier','Duplicate tier name','Pricing step with an error: tier names must be unique, rename Tier 2 to continue'),
];
export const atlasEditing:Item[]=[
 i('edit-open','Edit: Review as the hub','Review step in edit mode with an edit icon next to each section'),
 i('edit-review','Edit: changed base price','Review step in edit mode showing the Standard tier base price changed to €45 before updating the package'),
 i('model-library','Pricing model library','Pricing models list with model name, billing rule, usage unit, created date and status'),
 i('model-missing-name','New model: missing name','Create pricing model form with an inline error asking for a model name'),
 i('model-edit','Model in use','Edit pricing model form where billing period, usage unit and billing rule are read-only because packages use the model'),
];
export const atlasEdges:Item[]=[
 i('edge-manual','Manual approval','Delivery step with manual access approval, which adds a required approval instructions field','Manual approval adds an instructions field.'),
 i('edge-conditional','Conditional pricing with affiliates','Pricing step with unlimited quota, a blocking threshold and two additional affiliates; the preview shows €70.00','Conditional pricing with affiliates.'),
 i('edge-pricing-off','Pricing off','Pricing step with pricing switched off: the package is free and no paid tiers apply','Pricing off skips tiers.'),
];
export const atlasSystem:Item[]=[
 i('component-card','Package card, extending Carbon','Component sheet for the package card: collapsed and expanded states, four status tags, rules, and the related price preview component'),
 i('dark-pricing','Dark theme: pricing','Pricing step with the price preview in the dark Gray 100 theme'),
 i('dark-unsaved','Dark theme: unsaved changes','Package list with an Unsaved changes warning and a New unsaved tag in the dark Gray 100 theme'),
];
