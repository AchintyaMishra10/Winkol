import prices from './karnataka-prices.json' with { type: 'json' };
import drinkImages from './drink-images.json' with { type: 'json' };
import bengaluruBeers from './bengaluru-beers.json' with { type: 'json' };

const categories = [
  ['Beer','🍺','#f5e9bd'], ['Vodka','🍸','#dcecf2'], ['Rum','🥃','#f1ddc7'],
  ['Whisky','🥃','#f3e5cb'], ['Gin','🍸','#deebd9'], ['Wine','🍷','#efdee5'],
  ['Brandy','🥃','#ead9c8'], ['Tequila & more','🍹','#e8e2f3'], ['Cigarettes','🚬','#e8e9ec'],
  ['Snacks','🥜','#f2e2cd'], ['Ice','🧊','#dbebf0'], ['Water & mixers','💧','#dce7f3'],
].map(([name,icon,tint]) => ({name,icon,tint}));

const assortment = {
  Beer: [
    ['Kingfisher Premium','650 ml · Lager'], ['Budweiser Magnum','500 ml · Strong beer'],
    ['Bira 91 White','330 ml · Wheat beer'], ['Hoegaarden Belgian Wheat','330 ml · Wheat beer'],
    ['Heineken Original','650 ml · Lager'], ['Tuborg Strong','650 ml · Strong beer'],
    ['Corona Extra','330 ml · Lager'], ['Guinness Draught','440 ml · Stout'],
  ],
  Vodka: [['Magic Moments Pure Grain','750 ml'],['Smirnoff No. 21','750 ml'],['Absolut Original','750 ml'],['Romanov Vodka','375 ml']],
  Rum: [['Old Monk XXX','750 ml'],['Bacardí Carta Blanca','750 ml'],['Hercules XXX','180 ml'],['Khodays XXX','750 ml']],
  Whisky: [['Blenders Pride','750 ml'],['Royal Stag Deluxe','375 ml'],['Paul John Brilliance','750 ml'],['Johnnie Walker Black Label','750 ml']],
  Gin: [['Greater Than London Dry','750 ml'],['Bombay Sapphire','750 ml'],['Tanqueray London Dry','750 ml']],
  Wine: [['Sula Chenin Blanc','750 ml · White'],['Grover La Réserve','750 ml · Red'],['Fratelli Rosé','750 ml · Rosé'],['Sula Brut','750 ml · Sparkling']],
  Brandy: [['Mansion House French Brandy','750 ml'],['Honey Bee Brandy','180 ml'],['Morpheus XO','750 ml']],
  'Tequila & more': [['Jose Cuervo Especial Silver','750 ml · Tequila'],['Baileys Original','750 ml · Cream liqueur'],['Breezer Cranberry','275 ml · Ready-to-drink']],
  Cigarettes: [['Gold Flake Kings','10 sticks'],['Classic Milds','20 sticks'],['Marlboro Red','20 sticks'],['Wills Navy Cut','10 sticks']],
  Snacks: [
    ['Roasted salted peanuts','200 g',65], ['Masala peanuts','150 g',70],
    ['Bombay mixture','200 g',85], ['Salted potato chips','75 g',40,'🥔'],
    ['Roasted cashews','100 g',135], ['Chilli-lime makhana','80 g',110,'🍿'],
    ['Masala banana chips','100 g',75,'🍌'], ['Roasted chana','150 g',55],
    ['Black pepper papad','200 g',85], ['Salted popcorn','75 g',55,'🍿'],
  ],
  Ice: [['Packaged ice cubes','1 kg',60],['Packaged ice cubes','2 kg',105]],
  'Water & mixers': [['Packaged drinking water','1 L',20],['Soda water','750 ml',30],['Tonic water','250 ml',70],['Ginger ale','300 ml',60]],
};

const pricingSource = 'https://whiskeyprice.in/karnataka';
const existingIds = {
  'print-kingfisher-premium-lager-beer': 'Beer-1',
  'print-bira-91-white-craft-beer': 'Beer-3',
  '39702': 'Beer-6',
  'print-magic-moments-grain-vodka': 'Vodka-1',
  '39636': 'Vodka-2',
  'print-old-monk-xxx-rum': 'Rum-1',
  'print-bacardi-superior-white-rum': 'Rum-2',
  '39612': 'Rum-4',
  '39532': 'Whisky-1',
  '40162': 'Whisky-2',
  '39567': 'Whisky-3',
  'print-johnnie-walker-black-label-12-year': 'Whisky-4',
};
const pricedProducts = prices.map(([sourceId,category,name,size,price]) => ({
  id: existingIds[sourceId] ?? 'wp-' + sourceId,
  category, name, size, price, priceType: 'reference',
}));
const pricedIds = new Set(pricedProducts.map(item => item.id));
const demoProducts = Object.entries(assortment).flatMap(([category,items]) =>
  items.map(([name,size,price,icon],index) => {
    // Keep the saved cart IDs for the four original snack products.
    const idCategory = category === 'Snacks' && index < 4 ? 'Chakna' : category;
    return {id: idCategory+'-'+(index+1),category,name,size,price:price ?? null,icon,priceType:price == null ? null : 'sample'};
  }).filter(item => !pricedIds.has(item.id)));
const additionalPrices = new Map(bengaluruBeers.filter(item => item.existingId)
  .map(item => [item.existingId,item.price]));
const existingProducts = [...pricedProducts,...demoProducts].map(item => {
  const price = item.price ?? additionalPrices.get(item.id) ?? null;
  return {
    ...item,
    price,
    priceType: price === null ? null : item.priceType ?? 'reference',
    image: Object.hasOwn(drinkImages,item.name) ? '/drinks/'+drinkImages[item.name]+'.webp' : undefined,
  };
});
const extraProducts = bengaluruBeers.filter(item => !item.existingId)
  .map(({id,name,size,price,asset,browseWithBeer}) => ({
    id,name,size,price,browseWithBeer,
    category: browseWithBeer ? 'Tequila & more' : 'Beer',
    priceType: price === null ? null : 'reference',
    image: asset ? '/drinks/'+asset+'.webp' : undefined,
  }));
const products = [...existingProducts,...extraProducts];
const productsById = new Map(products.map(item => [item.id,item]));
const featuredIds = [
  'Beer-1','Vodka-1','Rum-1','Chakna-1','Whisky-2',
  'wp-39666','wp-39593','Beer-3','Whisky-3','Vodka-2','Rum-2','Ice-1',
  'high-16-hoppy-330','lc-352',
].filter(id => productsById.has(id));
const ordered = [...featuredIds.map(id => productsById.get(id)),...products.filter(item => !featuredIds.includes(item.id))];
const cities = [
  {name:'Bengaluru',lat:12.972,lon:77.595,pins:['560001','560034','560038','560066','560095','560102']},
  {name:'Mysuru',lat:12.296,lon:76.639,pins:['570001','570002','570004']},
  {name:'Mangaluru',lat:12.915,lon:74.856,pins:['575001','575002','575003']},
  {name:'Hubballi',lat:15.364,lon:75.124,pins:['580020','580021','580023']},
];
const json = (value,status=200) => Response.json(value,{status,headers:{'Cache-Control':'no-store'}});
const error = (message,status=400) => json({error:message},status);

export async function api(request,path) {
  if (path === '/api/catalog') {
    if(request.method !== 'GET') return error('Method not allowed.',405);
    return json({categories,products:ordered,cities:cities.map(({name,lat,lon}) => ({name,lat,lon})),mode:'demo',pricingSource});
  }
  if (!['/api/location','/api/checkout'].includes(path)) return error('Page unavailable.',404);
  if (request.method !== 'POST') return error('Method not allowed.',405);
  let body;
  try {body = await request.json();} catch {return error('Invalid request.');}
  const city = cities.find(entry => entry.name === body?.city);
  const pin = body?.pin;
  if (!city || typeof pin !== 'string' || !/^[1-9][0-9]{5}$/.test(pin)) return error('Choose a city and enter a valid six-digit PIN code.');
  const covered = city.pins.includes(pin);
  if (path === '/api/location') return json({city:city.name,pin,covered,message:covered ? 'This PIN is in the demo area. You can try simulated checkout.' : 'This PIN is outside the demo area. Try Bengaluru 560001.'});
  if (!covered) return error('This PIN is outside the demo area.');
  if (!body.items || typeof body.items !== 'object' || Array.isArray(body.items)) return error('Add at least one catalog item.');
  const cart = Object.entries(body.items);
  if (!cart.length || cart.length > products.length) return error('Add at least one catalog item.');
  if (!cart.every(([id,count]) => productsById.has(id) && Number.isInteger(count) && count > 0 && count <= 20)) return error('Invalid product or quantity.');
  const quantity = cart.reduce((total,[,count]) => total + count, 0);
  return json({reference:'DEMO-'+crypto.randomUUID().slice(0,8).toUpperCase(),quantity,mode:'demo',delivery:false});
}
