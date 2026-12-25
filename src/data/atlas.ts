const f=(n:string)=>`/framer-original/atlas-${n}.webp`;
export type Item={src:string;w:number;h:number;alt:string;caption?:string;label?:string;title?:string};
const i=(n:string,w:number,h:number,alt:string,caption?:string):Item=>({src:f(n),w,h,alt,caption});

const sketchesRaw:Item[]=[
 i('wireframe',2880,1888,'Low-fidelity wireframe of the pricing step in the four-step package flow','Wireframe: four steps, one task each'),
 i('sketch-2',2400,1640,'Hand sketch of the delivery step with a preview showing the API identifier','Delivery with a preview beside it'),
 i('sketch-3',2400,1640,'Hand sketch of the pricing step with a price preview beside the tier fields','Pricing with a live preview'),
 i('sketch-4',2400,1640,'Hand sketch of the Review step with an edit link per section','Review as the hub for edits'),
 i('sketch-5',2400,1640,'Hand sketch of the package list showing an unsaved package and a warning','Unsaved state after Review'),
 i('sketch-6',2400,1640,'Hand sketch of the package list at the five-package limit','Limit stated before the error'),
];
const iterationRaw:Item[]=[
 i('iteration-before',2400,2583,'First iteration of the pricing step with tier settings and preview in two separate panels','Iteration 1: settings and preview split into two panels'),
 i('iteration-after',2400,2690,'Final pricing step with one form per tier, the rules stated above the fields and a collapsed second tier','Final: one form per tier, rules visible, Tier 2 editable in place'),
];
const decisionsRaw:Item[]=[
 i('main-05',2400,2627,'Pricing step with tier fields and a monthly price preview of €44.00 at 12,000 API calls','1 · Live price preview'),
 i('main-01',2400,1857,'Package list with the package limits in a banner and an expanded package card','2 · Expandable package cards'),
 i('main-08',2400,2100,'Package list with an Unsaved changes warning and the new package tagged New unsaved','3 · Visible system status'),
 i('error-tier',2400,3110,'Pricing step with an inline error asking the publisher to rename Tier 2','4 · Error prevention and recovery'),
];
const flowRaw:Item[]=[
 i('main-02',2400,1633,'Delivery step with no API selected and Continue disabled','Delivery: choose the API'),
 i('main-04',2400,1277,'Pricing step asking the publisher to choose a saved pricing model','Pricing: choose a saved model'),
 i('main-06',2400,1678,'Package details step with name, description and a preview of the package card','Package details with a card preview'),
 i('main-07',2400,2208,'Review step summarising delivery, pricing model, tiers and billing codes','Review before adding to the list'),
 i('main-09',2400,2100,'Package list after Save and publish with a success banner and the package tagged Active','Saved and published: Active'),
 i('main-10',2400,2208,'Overview page of the active package with edit and delete actions','Package overview'),
];
const edgesRaw:Item[]=[
 i('edit-tier',2400,2627,'Pricing step in edit mode with Tier 1 open and Tier 2 collapsed with an Edit tier link','Edit mode: collapsed tiers open with Edit tier'),
 i('edit-open',2400,2208,'Review step in edit mode with an edit icon next to each section','Review links back to each step'),
 i('model-edit',2400,1640,'Edit pricing model form with read-only fields because packages use the model','Locked fields explain why'),
 i('edge-manual',2400,1820,'Delivery step with manual approval and a required approval instructions field','Manual approval adds instructions'),
 i('edge-pricing-off',2400,1210,'Pricing step with pricing switched off, the package is free','Pricing off skips tiers'),
 i('error-limit',2400,1733,'Package list at five packages with an error banner explaining how to recover','Sixth package prevented'),
];
const systemRaw:Item[]=[
 i('component-card',2400,2667,'Component sheet for the expandable package card, status tags, rules and the price preview','Package card, status tags and price preview'),
 i('dark-pricing',2400,2627,'Pricing step in the dark Gray 100 theme','Same screens on the dark theme'),
];

// Captions: label, title, then the description, which is also the alt text.
const tag=(items:Item[],label:(it:Item,ix:number)=>string)=>items.map((it,ix)=>({...it,label:label(it,ix),title:it.caption,caption:it.alt}));
export const sketches=tag(sketchesRaw,(_,ix)=>ix===0?'Wireframe':'Sketch');
export const iteration=tag(iterationRaw,()=> 'Iteration');
export const decisions=tag(decisionsRaw,(_,ix)=>`Decision ${String(ix+1).padStart(2,'0')}`).map(it=>({...it,title:(it.title||'').replace(/^\d+ · /,'')}));
export const flow=tag(flowRaw,()=> 'Flow');
export const edges=tag(edgesRaw,()=> 'Edge case');
export const system=tag(systemRaw,(_,ix)=>ix===0?'Components':'Dark theme');


const decisionText=[
 'At €40 a month with 10,000 calls included, 12,000 calls show €44 before anything is saved.',
 'Publishers compare packages in place. The 5-package limit keeps the list short, so no pagination.',
 'New unsaved, Unsaved changes and Active combine colour and text.',
 'Limits are stated up front, and every inline error explains how to recover.',
];
const decisionTitle=['Live price preview','Expandable package cards','Visible system status','Error prevention'];
export const decisionItems=decisions.map((shot,ix)=>({title:decisionTitle[ix],text:decisionText[ix],shot}));
