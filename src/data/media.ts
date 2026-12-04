const extensions:Record<string,string>={"0wWBYbjBrubajkXbF99A8kTolY": "webp", "1Aj6fU4nSXF1WAe5Oabi7RjdI": "png", "1AqiWLz42xL5Mhd5AUXyF0Wl98": "png", "1iooEEPdfjyvJlYtb4gGkFBZo": "webp", "2eZtxqBSoKOzgUSly9bQ9opuPn8": "webp", "4H1RYH8sy7XWXa0yK64nF3IWfw": "png", "6orwZX2KKTNnJe0faHevOIqFPE": "png", "8XuWlIk1DgXYkxqTEsTGaO6tV0": "webp", "CkrC9G7rCk1Lhaji117NjF2Vd7I": "png", "DEEwWBL0pr85H8sScVxcNGTPY": "png", "DYF88duNL4vcrBWwEufjgfKd6ak": "png", "DZbwJmsEq2M3hau9mCvMa5SR4f8": "webp", "FOxjSAacpWg65RfQ6QOegt5c": "png", "GH2WCH4u8ZjZY6z3Ev2zFxekg": "png", "ID68YU0faAe59JS6VYiEPJq4J84": "png", "KehLgKxvXMvWCitVEBZk7cOVD8": "webp", "N59I5XxHkguHFuPggWQQNbCAMw": "png", "NVpTrZJ0nEeS69vR0vPMj52LQ": "png", "OQZ9ECBu4JeJcoOfzCKQ9O82co": "webp", "OZh5totauqHP4iqxA8WFhZ2z6Jk": "png", "P20B9ScgaUoOysTTbht8tKki7s": "mp4", "Pkjc0fYUiZAJoecXHa76CWhDIM": "webp", "Q56tZrxAPDc1rYr0auISjPahc8": "png", "QE7th1ykXI63qa3M3K40XVXp64": "png", "QnnaI7LXBRKx6Feo0YA14AuWU": "png", "RMuatHieeaARJ5JgnDrgoqxOlVg": "png", "RueQy6p4NdxuST2kTZVBuRFf018": "mp4", "S1CdpYNmcfn04lcpecIJn2gdbUs": "png", "SPvd9YPEsUtvHJaIy1EsyYL6GGA": "png", "VwhInK6wmfMDhjZP5mPrxbeRT1o": "mp4", "WR5kdMIQALb9LhTVmoojk8dp3uI": "png", "WoMSteEu7QKNPMbcWVBy5kijBZc": "webp", "XDlXHjYC79pO0vZlpnBu883QiU": "png", "YQRoPKl9RuJUGnnGeJOaNheiA8": "webp", "YeZAjKxJcU2Ap5tItEdNvnOhwE": "png", "a4PcIpXSrUV34lY7fPkxjzzy3dA": "png", "a9MOKdGPuBRRkC3xCC7yByVmcw": "png", "aRH5leNZILBBstqdluYIOVSqzA": "png", "abGL1GVh9bmiTFFscF0Yg92U1I": "mp4", "bFFhpeIKkriVahyWbBLUxOm0qM": "png", "bP636ZEWBPMK9iIqJkUY0ethvw": "png", "cGqpqWISGmkRl15rNmiHCpUpFHU": "webp", "dQE03vCMtPuAugTqKUVkAgg3KM": "webp", "eQO0XO7EEhorl6AfQicBrjbkfk": "webp", "eSyoOai0H5TDOaVGeRTBYuY6gs": "webp", "gvVtzskHlEcTS0LYbRhWHMSgChU": "png", "hIiJJZurNLhbHpnjljkwNmO6t4": "png", "hUAUKVxMvnakUutJrzb53uoyd4": "png", "jdazkD196ycYBGTncyIkR5urBzk": "gif", "kZQOHVZg7e6xSYijqu9by0uRpM": "png", "lKQuf0PiJcygEUoYICW51t6L52Y": "png", "lYBYEXErHevsDFbmHJR2AAHMMAw": "gif", "n8PQKNUPWeDPJl7wPHTOskCTLw": "webp", "nArXieTNND5emTYY0f0HAhQlqs": "gif", "oIAuifVzszpVHkkOmM6gEQqkg": "png", "pMpI4p71vTinfxBZiPQHNE5WLc": "png", "pj4V2VxLnoaXvKnNfzSQ0qKMrDs": "png", "qjYZ04BM1q49erDbgdO9Wp9uk": "png", "sQObCnhTqckPhtVEeRtcY36vdY": "png", "soFXKck1rywkfPB0Dg3Rs7sBgo": "webp", "vLLALTY8S9KEG4C3IpU4UUKqE4Q": "webp", "vSdhsqs0lfHdt0IyaYG3mF18yU0": "mp4", "xM6tbYKwYgdK7zduaHP0v3pOm8": "mp4", "xn79T6Iu5vdQTnjAb8LTxbMGow": "webp", "yGDiCBwckBZok1YuFBrE91jr9I": "png"};
const photo=(hash:string,extension='png')=>extensions[hash]?'/Salma-Riyad/framer-original/'+hash+'.'+extensions[hash]:'https://framerusercontent.com/images/'+hash+'.'+extension;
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