// Convierte la lista de precios en PDF a catalogo.js, el archivo que lee index.html.
// Uso, desde la raíz del proyecto:
//   npm install --no-save pdfjs-dist@4
//   node herramientas/catalogo.mjs "ruta/LISTA MAESTRA PRECIOS.pdf"
// Deja además catalogo-revisar.csv (no se sube a git) con las filas que no se publicaron y por qué.
import fs from 'node:fs';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';

// Borde entre el nombre y las dos columnas de precio, en puntos del PDF.
const COL_PRECIO = 404;

async function leer(ruta) {
  const doc = await getDocument({data: new Uint8Array(fs.readFileSync(ruta)), verbosity: 0}).promise, filas = [];
  for (let n = 1; n <= doc.numPages; n++) {
    const pag = await doc.getPage(n), alto = pag.view[3], {items} = await pag.getTextContent();
    const trozos = items.filter(i => i.str.trim()).map(i => ({x: i.transform[4], y: alto - i.transform[5], t: i.str.trim()})).sort((a, b) => a.y - b.y);
    const lineas = [];
    for (const k of trozos) { const l = lineas.at(-1); if (l && k.y - l.y < 4.5) l.w.push(k); else lineas.push({y: k.y, w: [k]}); }
    for (const {w} of lineas) {
      w.sort((a, b) => a.x - b.x);
      const num = w.filter(k => k.x > COL_PRECIO).flatMap(k => k.t.replace(/\$/g, ' ').trim().split(/\s+/)).filter(t => /^[\d.]+$/.test(t)).map(t => +t.replace(/\./g, ''));
      const izq = w.filter(k => k.x <= COL_PRECIO && k.t !== '$');
      if (izq[0]?.x < 98 && /^\d+$/.test(izq[0].t) && izq.length > 1) izq.shift();
      filas.push({pg: n, x: izq[0]?.x || 0, nom: izq.map(k => k.t).join(' ').replace(/\s+/g, ' ').trim(), num});
    }
  }
  return filas;
}

// Encabezados de la lista que no son marcas.
const SIN_MARCA = /^(JARABES|CREATINAS|POMADAS|ADELGAZANTES|TERAPIAS|POTENCIADORES|ARTICULACIONES|COLIRIOS|OTROS|PRODUCTOS TENDENCIA|JABONES OK)/;
const MARCAS = {'JABONES OK NATURAL': 'OK Natural', 'JARABES ALPHA X 500 ML.': 'Alpha', 'ULTRATECK - ALFA': 'Ultrateck', 'MAGPRO- HERBALIC': 'Magpro Herbalic', 'GOLDEN PLUS BLISTER * 30 SOFTGEL': 'Golden Plus', 'GOTEROS NATURES PHARMA': 'Natures Pharma', 'TRES ACEITES - LA REINA': 'La Reina', 'J&M MALTEADAS': 'J&M', 'D NATURAL': 'D Natural', 'NTLABS': 'NTLabs', 'NATURALES C&C': 'Naturales C&C', 'INTERLIGTH': 'Interligth', 'GARDEN OF LIFE': 'Garden of Life'};
const SIGLAS = /^(GMN|TNT|SNP|FHN|J&K|3Q)$/;
const marca = t => { if (MARCAS[t]) return MARCAS[t]; if (SIN_MARCA.test(t)) return ''; t = t.split(' - ')[0]; return SIGLAS.test(t) ? t : t.toLowerCase().replace(/(^|\s)\S/g, c => c.toUpperCase()); };

// Erratas evidentes de la lista. Los nombres comerciales escritos distinto a propósito no se tocan.
const ERRATAS = {CRANBRRY: 'CRANBERRY', CRAMBERRY: 'CRANBERRY', VITAMIAN: 'VITAMINA', VITMAINA: 'VITAMINA', VITAMICA: 'VITAMINA', MANGESIUM: 'MAGNESIUM', MAGNEISUM: 'MAGNESIUM', BLSGLICINATE: 'BISGLICINATE', ALMENDARS: 'ALMENDRAS', PETIDES: 'PEPTIDES', SHIALJIT: 'SHILAJIT', SHILAJT: 'SHILAJIT', COFFE: 'COFFEE', ASHAWANDA: 'ASHWAGANDHA', ASHAWAGANDHA: 'ASHWAGANDHA', SOFTGGEL: 'SOFTGEL', CPULA: 'CAPSULAS', CAPS: 'CAPSULAS', CALENDUAL: 'CALENDULA', PRIEDRA: 'PIEDRA', MULTIVITAMINIMOS: 'MULTIVITAMINICO', REMOCHALA: 'REMOLACHA', PUMPKING: 'PUMPKIN', NIGTH: 'NIGHT', CHORELLA: 'CHLORELLA', GLUTHATIONE: 'GLUTATHIONE', GLUTATHINE: 'GLUTATHIONE', SHUSLEER: 'SCHUSSLER', NAUCEAS: 'NAUSEAS', CLEASER: 'CLEANSER', 'SPÍRULINA': 'SPIRULINA', NELLIFERA: 'MELLIFERA', ASTAXANTIN: 'ASTAXANTHIN', CAPSULA: 'CAPSULAS', COLLEGEN: 'COLLAGEN'};
const TILDES = Object.fromEntries('Ácido Árbol Champú Colágeno Colágenos Orégano Caléndula Proteína Jabón Limón Cúrcuma Café Jengibre Plátano Cápsulas Niños Probióticos Prebióticos Multivitamínico Fólico Ácidos Úrico Hialurónico Péptidos Péptido Árnica Marañón Riñón Hígado Mascarilla Loción Té Células Células Aminoácidos Fósforo Azufre Sábila Llantén Árbol Betacaroteno Cartílago Tiburón Corazón Próstata Migraña Circulación Cáscara Ajonjolí Algodón Berro Atún Raíces Raíz Selenio Suspensión Protección Tónico Cafeína Plástico Linfático Anticaída Piña Antiedad Propóleo Óvulos Orgánico Petróleo Lágrimas Águila Triptófano Creatina Potasio Pantoténico Melatonina Aceite Ascórbico Inmunológico Azúcar Maíz Perfume Hipercalórica Termogénica Cárnica Vitamínico Oxígeno Líquido Ansiedad Ají Cidrón Lecitina Glicerina Sándalo Pestañas Básico Genérico Limpieza Arándano Embrión Escorpión Patrón Día Tío Carbón Bálsamo Asiática Nácar Frío León Anamú Chía Argán Eucalipto Jalea Cefalea Espárrago Dúo'.split(' ').map(w => [w.normalize('NFD').replace(/[\u0300\u0301\u0302\u0308]/g, '').toLowerCase().normalize('NFC'), w]));
const MENORES = new Set('de del la las los y e con en para por a o and of the with for sin sabor'.split(' '));
const FIJAS = new Set('NAD GNO CGNO MSM DHA EPA DHEA DHT CLA GABA NAC BCAA HTP KSM UI GHR BBL SV JC DZ GNV MCG IQ PQ GD EGCG II III AR CR VSM ZOI'.split(' '));

function palabra(w, i) {
  w = ERRATAS[w] || w;
  if (/^(MG|MCG|ML|GR|UI)$/.test(w)) return {GR: 'g', UI: 'UI'}[w] || w.toLowerCase();
  if (FIJAS.has(w) || /\d/.test(w) || !/[AEIOUÁÉÍÓÚY]/.test(w) && w.length > 1 || w.length === 1 && !/[YEAO]/.test(w)) return w;
  const b = w.toLowerCase();
  if (i && MENORES.has(b)) return b;
  if (b === 'shampoo') return 'Champú';
  return TILDES[b] || b[0].toUpperCase() + b.slice(1);
}
const miles = s => s.replace(/(\d)[,](\d{3})(?!\d)/g, '$1.$2').replace(/\b(\d)(\d{3})(?=\s*(ML|GR|MG)\b)/g, '$1.$2');
const titulo = s => { let i = 0; return miles(s).replace(/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ0-9]+/g, w => palabra(w.toUpperCase(), i++)).replace(/'S\b/g, "'s").replace(/\s+([,.])/g, '$1').replace(/\s*\+\s*/g, ' + ').replace(/NAD \+ (?=\w)/, 'NAD + ').replace(/\b(Vitamina|Vit\.?|Uno) ([a-z])\b/g, (_, v, l) => v + ' ' + l.toUpperCase()).replace(/\s+/g, ' ').trim(); };

const UNIDADES = [[/\bSOFT\s?G+EL(S)?\b\.?|\bSILVER\b|\bSOFT\b\.?$|(?<=\d )(?=GNV)/g, 'softgels'], [/\bCAPS\b\.?|\bCAPSULAS?\b\.?|\bCAP\b\.?/g, 'cápsulas'], [/\bTAB\b\.?|\bTABLETAS?\b\.?/g, 'tabletas'], [/\bGR\b[.-]?|\bG\b\.?/g, 'g'], [/\bML\b\.?/g, 'ml'], [/\bL\.?BS?\b\.?/g, 'lb'], [/\bUNDS?\b[.,]?/g, 'unidades'], [/\bSERV?\b\.?|\bSERVICIOS\b/g, 'porciones'], [/\bTI[SZ]ANAS\b/g, 'tisanas'], [/\bOZ\b\.?/g, 'oz'], [/\bMG\b\.?/g, 'mg'], [/\bREG\b\.?/g, 'g']];
function presentacion(s) {
  s = miles(s.toUpperCase()).replace(/1-000|1,00(?=\s*ML)/, '1.000').replace(/(\d)(ML|GR|MG)/g, '$1 $2');
  for (const [a, b] of UNIDADES) s = s.replace(a, b);
  s = s.replace(/[A-ZÁÉÍÓÚÑ]{2,}/g, w => FIJAS.has(w) || /^(DB|PN|VM|JR|BT)$/.test(w) ? w : /^(TOXPLUS|TOPLUX|WELLESE|BOGA)$/.test(w) ? titulo(w) : (TILDES[w.toLowerCase()] || w).toLowerCase().replace('masticable', 'masticables').replace(/^sachet$/, 'sachets')).replace(/\s*\*\s*/g, ', ').replace(/\.(?=\s|$)/g, '').replace(/softgels(?=GNV)/, 'softgels ').replace(/^[\s,.-]+|[\s,.-]+$/g, '').replace(/\s+/g, ' ');
  if (/^\d+$/.test(s)) s += ' unidades';
  return /\d/.test(s) ? s : '';
}

function separar(crudo) {
  let n = crudo.replace(/\bX (?=\d)/, '* ').replace(/\bAC\. (?=ESENCIAL)/, 'ACEITE ').replace(/\bAC\. /, 'ACEITE DE '), par = [];
  // Una afirmación sobre enfermedades no se muestra como parte del nombre.
  n = n.replace(/\(([^)]*)\)/g, (_, t) => { if (!/DIABETES|CIRCULACION|HEPATIC|NAUCEA|ALERGIA|VARICE|COLESTEROL|TIROIDES|ANSIEDAD|ENFERMEDAD|TUMOR/.test(t)) par.push(t); return ' '; });
  let i = n.indexOf('*'), pres = '';
  if (i < 0) { const m = n.match(/\s(\d[\d.,]*\s*(?:ML|GR|CAPS|CAPSULAS|TABLETAS|SOFTGEL)\b.*)$/); if (m) i = m.index; }
  if (i >= 0) { pres = n.slice(i).replace(/^\*/, ''); n = n.slice(0, i); }
  let p = presentacion(pres);
  const t = n.match(/\s((?:EXTRA )?PEQUEÑA|MEDIANA|GRANDE|PQ|GD)\s*$/);
  if (t && !p) { n = n.slice(0, t.index); p = {PQ: 'Pequeño', GD: 'Grande'}[t[1]] || t[1][0] + t[1].slice(1).toLowerCase(); }
  const porc = par.filter(x => /^\d+ (SERV|PORC)/.test(x)), nota = par.filter(x => !porc.includes(x));
  if (porc.length) p += ', ' + presentacion(porc[0]);
  return {n: titulo(n.replace(/[\s.,-]+$/, '')) + (nota.length ? ` (${titulo(nota.join(', '))})` : ''), d: p};
}

export const CATS = ['Colágeno', 'Vitaminas y omegas', 'Magnesio y minerales', 'Proteínas y deporte', 'Digestión y fibra', 'Plantas y suplementos', 'Energía y vitalidad', 'Malteadas y nutrición', 'Jarabes y gotas', 'Tés, miel y alimentos', 'Aceites', 'Cuidado personal'];
const REGLAS = [
  [11, /CHAMPU|SHAMPOO|ACONDICIONADOR|\bCREMAS?\b|POMADA|\bGEL\b|JABON|MASCARILLA|LOCION|DESODORANTE|PERFUME|APLICABLE|BLANQUEADOR|ROLL ON|OVULOS|SUPOSITORIO|CAPILAR|ATHOS|PEINAR|SPRAY ALFA|\bSERUM\b|AGUA DE ROSAS|MICELAR|DESMAQUILL|LUFFA|VENASGEL|BATANA|DOUX|NO SWEAT|AFEITAR|SHAVE|TONICO FACIAL|CONTORNO|VASELINA|SUERO HIDRATANTE|ACLARADOR|ARCILLA|PESTAÑAS|NEVER OLD/],
  [10, /^(ACEITE|AC\.|EXTRACTO|CANNABIDOL|TRES ACEITES)|ACEITE ESENCIAL/],
  [9, /^TE |TISANAS|TIZANAS|\bMIEL\b|^CAFÉ|^CAFE|STEVIA|MONKSWEET|\bLATTE\b|HOJA DE COCA|MATCHA \*|MELAZA|VINAGRE.*ML|COCO LEITTE|YERBA/],
  [3, /PROTEIN|WHEY|CREATIN|BCAA|AMINO|PRE.?-? ?(WORK|ENTRENO)|GAINER|\bMASS\b|HIDRATANTES|NITRIC|MEGABOLIC|GLUTAMIN|CARNITIN|SUPRANA/],
  [0, /COLAG|COLLAG|COLLEG|\bGNO\b|C?GNO\b|COLNAX|\bCOL MARINO|COLLAFEM|COLLAMEN|PROLAGEN|KOLAGON/],
  [4, /FIBRA|FIBER|FIBRE|LINAZA|PSYLLIUM|PROBIOT|PREBIOT|BIOTICO|COLON|KOLOON|PURGANTE|\bLAX|\bENZIM|ENZYM|DIGEST|DETOX|CLEANSE|CIRUEL|BARRIGA|PANZA|ADELGAZ|SLIM|\bFAT\b|KETO|GARCINIA|VINAGRE|VINEGAR|DRENAJE|QUENOPODIO|NOPAL|IRENE|DIVI|METABOL|WASLIM/],
  [6, /\bMAC+A\b|\bMAKA|TONGKAT|YOHIMBE|EROGAN|MERO MACHO|EL PATRON|MATADOR|TESTO|TRIBULUS|SHILAJIT|SHIALJIT|SHILAJT|MACALIFE|MEGASEX|VIREX|RINHO|VITALFER|GUARANA|POTENCIADOR|SUPER MACHO|TOROVITAL|TURKESTERONE|^180 |BIG LONG|ACTIPEN|BIQ-FEM|VTA|SUPER POTENCY/],
  [2, /MAGNES|MGSIUM|POTAS|ZINC|\bCALCI|\bCAL\b|CALCIUM|SELENI|\bIRON\b|HIERRO|CROMO|CHROM|YODO|IODINE|CLORUMAG|CLORMAG|MINERAL/],
  [1, /VITAMI|\bVIT\b|COMPLEJO B|COMPLEX B|B.? ?-? ?COMPLEX|OMEGA|FISH OIL|KRILL|BIOTIN|MULTIVIT|COENZIM|Q-?10|\bNAD\b|LUTEIN|FOLIC|LICOPENO|NIACIN|BETACAROT|RESVERATROL|ASTAXANT|GLUTATH|GLUTHAT|EVENING|FLAX|RETINOL|ALPHA ?LIPO|COLOSTRUM|ANTIOX/],
];
const REGLAS_PLANTA = /ASHAWA|MELENA|LION|CORDYCEPS|GINKGO|GINSENG|VALERIANA|PASSIFLORA|CARDO|MILK THISTLE|CURCUMA|TURMERIC|MORINGA|ESPIRULINA|SPIRULINA|CLOROFILA|OREGANO|AJO|GARLIC|ALCACHOFA|ORTIGA|CALENDULA|SAW PALMETTO|CASTAÑO|CENTELLA|FENOGRECO|AGUAJE|BERBERINE|CANNABIS|GANODERMA|INOSITOL|CHANCA|ZARZAPARRILLA|CRANBERRY|ALOE/;
function categoria(c, sec, d) {
  for (const [i, r] of REGLAS) if (r.test(c)) return i;
  const ml = +(d.match(/^([\d.]+) ml/)?.[1].replace('.', '') || 0);
  if (/POTENCIADOR/.test(sec)) return 6;
  if (REGLAS_PLANTA.test(c) && !ml) return 5;
  if (/DEPORTIVA|CREATINAS|SATOOM/.test(sec)) return 3;
  if (/ADELGAZ|LIPOFIBER/.test(sec)) return 4;
  if (ml || /GOTAS|JARABE|AMPOLLA|TERAPIA|SUSPENSION|LECHE DE/.test(c) || /ampolla|bebible/.test(d)) return 8;
  if (REGLAS_PLANTA.test(c)) return 5;
  return /\d g\b|\d lb/.test(d) ? 7 : 5;
}
// t tarro, f frasco, b botella, g gotero, c caja, p pote
function forma(c, d, cat) {
  if (/^GOMAS|GUMMIES/.test(c)) return 'p';
  const ml = +(d.match(/([\d.]+) ml/)?.[1].replace('.', '') || 0);
  if (/JABON|SOBRE|SACHET|CAJA|BLISTER|AMPOLLA|TERAPIA|KIT/.test(c) || /tisana|sobre|ampolla/.test(d) || cat === 9 && !ml && !/ g\b|cápsulas/.test(d)) return 'c';
  if (ml) return ml <= 130 ? 'g' : 'b';
  if (/GOTAS|GOTERO/.test(c)) return 'g';
  if (cat === 11 || /GOMAS|GUMMIES/.test(c)) return 'p';
  return / g\b| lb|porciones/.test(d) ? 't' : 'f';
}

// No se publican sin que el dueño lo confirme: afirmaciones de curación, medicamentos y productos para los ojos.
const DELICADOS = [[/QUITA (CANCER|ARTRITIS)/, 'El nombre promete curar una enfermedad'], [/SCORZUL/, 'Se ofrece para tumores'], [/ASPIRIN|MINOXIDIL/, 'Es un medicamento'], [/COLIRIO/, 'Producto para los ojos: requiere registro como medicamento'], [/REDUCTIL/, 'Nombre de un medicamento retirado (sibutramina)'], [/B-17/, 'Amigdalina: riesgo de intoxicación con cianuro'], [/PIPERAZINA/, 'Contiene un medicamento']];

const filas = await leer(process.argv[2]), productos = [], revisar = [], visto = new Map(), marcas = [''];
let sec = '';
for (const f of filas) {
  if (!f.num.length && f.x > 100) { if (!/^(DISTRIBUIDORA|Productos|LISTA DE|PAG\.)/.test(f.nom)) sec = f.nom; continue; }
  if (!sec || !f.nom && !f.num.length) continue;
  const [m, p] = f.num, sacar = r => revisar.push([f.pg, sec, f.nom, m ?? '', p ?? '', r]);
  if (!f.nom) { sacar('Precio sin nombre de producto'); continue; }
  if (/^PAG\. ?PRODUCTO/.test(f.nom) || f.x < 60) continue;
  if (f.num.length !== 2) { sacar('Sin los dos precios'); continue; }
  if (p < m) { sacar('El precio al cliente es menor que el precio por mayor'); continue; }
  const del = DELICADOS.find(([r]) => r.test(f.nom)); if (del) { sacar(del[1]); continue; }
  const ma = marca(sec), limpio = f.nom.replace(/[A-ZÑÍ]+/g, w => ERRATAS[w] || w), {n, d} = separar(f.nom), k = [n, d, ma].join('|').toLowerCase(), v = visto.get(k);
  if (v) { if (v[5] !== p || v[6] !== m) sacar(`Repetido con otro precio; quedó publicado el primero (${v[6]} / ${v[5]})`); continue; }
  if (/[<>"]/.test(n + d)) throw Error('Símbolo no permitido: ' + n);
  if (!marcas.includes(ma)) marcas.push(ma);
  const c = categoria(limpio, sec, d), prod = [n, d, marcas.indexOf(ma), c, forma(f.nom + (sec.includes('BLISTER') ? ' BLISTER' : ''), d, c), p, m];
  visto.set(k, prod); productos.push(prod);
}
// Fotos: herramientas/fotos.json relaciona nombre|presentación|marca con un archivo de img/p/.
const FOTOS = JSON.parse(fs.readFileSync('herramientas/fotos.json', 'utf8'));
for (const p of productos) { const f = FOTOS[[p[0], p[1], marcas[p[2]]].join('|')]; if (f) p.push(f); }
fs.writeFileSync('catalogo.js', `// Generado por herramientas/catalogo.mjs. No lo edites a mano.
// productos: nombre, presentación, marca, categoría, forma, precio cliente, precio por mayor, foto (img/p/)
const CATALOGO={cats:${JSON.stringify(CATS)},marcas:${JSON.stringify(marcas)},productos:[\n${productos.map(p => JSON.stringify(p)).join(',\n')}\n]};\n`);
fs.writeFileSync('catalogo-revisar.csv', '\ufeff' + [['Página', 'Sección', 'Producto', 'Precio mayor', 'Precio cliente', 'Motivo'], ...revisar].map(r => r.map(x => `"${String(x).replace(/"/g, '""')}"`).join(';')).join('\r\n'));
console.log(`${productos.length} productos, ${marcas.length - 1} marcas, ${revisar.length} filas por revisar`);
