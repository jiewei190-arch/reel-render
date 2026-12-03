// palette.js — color tokens.
// "sampled" = approximate sRGB taken from the kit's palette.json (compressed 320x180 previews; NOT creator master codes).
// "derived" = new shades we chose for shading planes / scene families. Changing a token here changes every asset.
export const SAMPLED = {
  cloakMid: '#4C804B', hoodShadow: '#101F11', tunic: '#337E3E', mask: '#959CA2', socket: '#161A19', gold: '#B99C3E',
  globe: '#4B8DCE', skin: '#E9A073', hair: '#34251E', vest: '#944033', canvas: '#AA7E52', grass: '#7E9163',
  mountain: '#84998E', spaceNavy: '#060A25', roofBlue: '#6F829C', haze: '#7589A2', ochreGround: '#B07C58',
  energyCore: '#FAEAC7', mysticPurple: '#6961A3', eyeCream: '#F1E1C1', purpleArmor: '#523288', crystal: '#75CEBF',
  fire: '#F2A94A', ivory: '#EAE4D2',
};
export const C = {
  ...SAMPLED,
  // Doom costume (derived shading planes around the sampled base colors)
  cloakDark: '#3A6A3A', cloakLight: '#5E9A5A', cloakLining: '#24482A', tunicDark: '#28673A', tunicLight: '#3F9049',
  maskDark: '#7A8187', maskLight: '#B3BABF', maskDeep: '#5F666C', metal: '#8F969C', metalDark: '#6E757B', metalLight: '#AEB5BA',
  goldDark: '#8C7428', goldLight: '#DCC167', belt: '#5B3A24', beltDark: '#43291A', pupilPale: '#E9EEF0',
  // skin family
  skinShade: '#CF8660', skinLight: '#F3B58C', tan: '#C98A5E', tanShade: '#AE7049', fair: '#F2BE98', fairShade: '#DB9C76',
  ink: '#1E1614', inkSoft: '#3A2A24', mouthDark: '#4A1B1B', tongue: '#C55A52', teeth: '#F8F1E2',
  hairGray: '#9C9A96', hairLight: '#5A4232',
  // cloth
  shirt: '#EADBC0', shirtShade: '#CDBB9C', vestDark: '#76302A', trouser: '#5A4636', trouserDark: '#463528', boot: '#2E2420',
  scarf: '#C9953E', scarfDark: '#A87A2E', shawl: '#A63A34', shawlDark: '#80292A', skirt: '#3F6E4E', skirtDark: '#30573D', blouse: '#EFE3CB',
  reedBlue: '#2F5DA0', reedBlueDark: '#244A82', reedBlack: '#1F2329', reedSweater: '#3A64A6',
  collegeGreen: '#3D6B45', collegeShirt: '#5D8FA3',
  // energy
  greenCore: '#F4FFE0', greenHot: '#9BFF6A', greenGlow: '#3FD65A', arcBlue: '#CFF3FF',
};
// Scene families: the brief asks for scene-specific palettes, not one green/gold room everywhere.
export const SCENE = {
  cosmos: { sky0: '#060A25', sky1: '#141A4A', nebula: ['#2A2268', '#3B2C7A', '#1C2F66'], star: '#FFF6DC' },
  village: { sky: '#C9D6D8', plaster: '#E8DCC2', plasterShade: '#D2C3A4', timber: '#4A3426', roof: '#9A4A36', roofDark: '#7C3A2B', cobble: '#9A9890', cobbleDark: '#85837B', vine: '#5E8A4E', awnA: '#B84A3C', awnB: '#E9E1CF', awnC: '#3E6E8C', window: '#3E4C5A', windowLit: '#E8C77A' },
  tent: { wall: '#B88A57', wallDark: '#9C7146', wallLight: '#CC9C66', rug: '#9A3A2E', rugDark: '#6E2620', night: '#1C2450', shelf: '#5C3E2A' },
  throne: { wall: '#1F3A2A', wallDark: '#152A1E', wallLight: '#2B4C37', window: '#2E5E2C', windowGlow: '#D9C25A', diamond: '#89C24F', floor: '#22402D', aisle: '#2F6A3A', gold: '#B99C3E' },
  lab: { wall: '#4A4A36', wallDark: '#38382A', floor: '#3A3328', floorDark: '#2C261E', copper: '#B86A3A', copperDark: '#8A4A26', steel: '#7F8A90', steelDark: '#5C666C', wire: '#1E1E1A' },
  balcony: { sky0: '#3B2E6E', sky1: '#A46A9A', sky2: '#E7A27A', mtnFar: '#5B4A86', mtnMid: '#47396E', mtnNear: '#332A55', stone: '#B9B0C4', stoneDark: '#8F86A0' },
};
