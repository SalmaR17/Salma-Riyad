const localMedia = new Set(["0wWBYbjBrubajkXbF99A8kTolY", "1Aj6fU4nSXF1WAe5Oabi7RjdI", "2eZtxqBSoKOzgUSly9bQ9opuPn8", "6orwZX2KKTNnJe0faHevOIqFPE", "8XuWlIk1DgXYkxqTEsTGaO6tV0", "CkrC9G7rCk1Lhaji117NjF2Vd7I", "DEEwWBL0pr85H8sScVxcNGTPY", "DYF88duNL4vcrBWwEufjgfKd6ak", "KehLgKxvXMvWCitVEBZk7cOVD8", "Q56tZrxAPDc1rYr0auISjPahc8", "QE7th1ykXI63qa3M3K40XVXp64", "QnnaI7LXBRKx6Feo0YA14AuWU", "RMuatHieeaARJ5JgnDrgoqxOlVg", "S1CdpYNmcfn04lcpecIJn2gdbUs", "aRH5leNZILBBstqdluYIOVSqzA", "bFFhpeIKkriVahyWbBLUxOm0qM", "bP636ZEWBPMK9iIqJkUY0ethvw", "cGqpqWISGmkRl15rNmiHCpUpFHU", "kZQOHVZg7e6xSYijqu9by0uRpM", "oIAuifVzszpVHkkOmM6gEQqkg", "pj4V2VxLnoaXvKnNfzSQ0qKMrDs", "sQObCnhTqckPhtVEeRtcY36vdY", "vLLALTY8S9KEG4C3IpU4UUKqE4Q", "xn79T6Iu5vdQTnjAb8LTxbMGow"]);
const photo=(hash:string,extension='png')=>localMedia.has(hash) ? `/Salma-Riyad/media/${hash}.webp` : `https://framerusercontent.com/images/${hash}.${extension}`;
export const storeResearch=[
 {title:'Current InvOS Store',caption:'The store interface at the start of the project.',src:photo('6orwZX2KKTNnJe0faHevOIqFPE')},
 {title:'User pain points',caption:'Difficulties identified during discovery and evaluation.',src:photo('QnnaI7LXBRKx6Feo0YA14AuWU')},
 {title:'User research and workshops',caption:'Research, ideation workshops and usability testing.',src:photo('Q56tZrxAPDc1rYr0auISjPahc8')},
 {title:'Task flow audit',caption:'Steps between finding a product and taking action.',src:photo('oIAuifVzszpVHkkOmM6gEQqkg')},
 {title:'Dark theme audit',caption:'Review of the existing dark-theme experience.',src:photo('pj4V2VxLnoaXvKnNfzSQ0qKMrDs')},
 {title:'Competitor analysis',caption:'Discovery and detail patterns from other industrial platforms.',src:photo('YeZAjKxJcU2Ap5tItEdNvnOhwE')}
];
export const storeExplorations=[
 {title:'Catalogue',caption:'App cards in a grid below search and filters.',src:photo('cGqpqWISGmkRl15rNmiHCpUpFHU','webp')},
 {title:'Filters',caption:'Filter dropdown and selected filter chips.',src:photo('0wWBYbjBrubajkXbF99A8kTolY','webp')}
];
export const configBeforeAfter=[
 {title:'Original configurator',caption:'Crowded toolbar with mixed priorities.',src:photo('kZQOHVZg7e6xSYijqu9by0uRpM')},
 {title:'Redesigned graphic view',caption:'Common actions in one labelled row.',src:photo('CkrC9G7rCk1Lhaji117NjF2Vd7I')}
];
export const configResearch=[
 {title:'Button overview',caption:'Toolbar button inventory and journey analysis.',src:photo('DYF88duNL4vcrBWwEufjgfKd6ak')},
 {title:'Usability tests',caption:'Five participants across engineering, sales, product and development.',src:photo('S1CdpYNmcfn04lcpecIJn2gdbUs')},
 {title:'Test scenarios',caption:'Build, share and find documentation.',src:photo('RMuatHieeaARJ5JgnDrgoqxOlVg')},
 {title:'Findings and clusters',caption:'User feedback grouped into themes.',src:photo('bFFhpeIKkriVahyWbBLUxOm0qM')},
 {title:'Sorting toolbar actions',caption:'Actions sorted by usage and view.',src:photo('sQObCnhTqckPhtVEeRtcY36vdY')}
];
export const configFlow=[{title:'New flow sketch',caption:'From the starting point to ordering.',src:photo('1Aj6fU4nSXF1WAe5Oabi7RjdI')}];
export const storeDesignSystem=[
 {title:'Design system',caption:'Dark visual foundations, component designs and states.',src:photo('KehLgKxvXMvWCitVEBZk7cOVD8','webp')}
];
export const storeFinalScreens=[
 {title:'Store home — version 1',caption:'Version 1 catalogue experience.',src:photo('8XuWlIk1DgXYkxqTEsTGaO6tV0','webp')},
 {title:'Free access — version 1',caption:'Discovering available access options.',src:photo('2eZtxqBSoKOzgUSly9bQ9opuPn8','webp')},
 {title:'Category filter — version 1',caption:'Filtering the product catalogue.',src:photo('xn79T6Iu5vdQTnjAb8LTxbMGow','webp')},
 {title:'Store home — version 2',caption:'Revised catalogue experience.',src:photo('vLLALTY8S9KEG4C3IpU4UUKqE4Q','webp')}
];
export const configToolbar=[
 {title:'Graphic view',caption:'Clearer toolbar with grouped actions and labels.',src:photo('QE7th1ykXI63qa3M3K40XVXp64')},
 {title:'List view',caption:'Alternative product configuration view.',src:photo('aRH5leNZILBBstqdluYIOVSqzA')}
];
export const configBuildFlow=[
 {title:'Add products',caption:'Consistent product insertion flow.',src:photo('bP636ZEWBPMK9iIqJkUY0ethvw')},
 {title:'Connections',caption:'Connect and configure products.',src:photo('DEEwWBL0pr85H8sScVxcNGTPY')}
];