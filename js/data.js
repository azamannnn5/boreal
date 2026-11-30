/* Boreal Cannabis Co. - site data (all names, copy and listings are original placeholders) */
(function(){
var cats=[
  {id:'pre-rolls',name:'Pre-Rolls',blurb:'Hand-finished cones for every kind of trail.',kind:'cone'},
  {id:'infused-pre-rolls',name:'Infused Pre-Rolls',blurb:'Frosted with concentrate for a slower, louder burn.',kind:'frost'},
  {id:'vapes',name:'Vapes',blurb:'Cartridges and all-in-ones, ready to go.',kind:'aio'},
  {id:'dried-flower',name:'Dried Flower',blurb:'Whole buds and milled flower, cured with patience.',kind:'jar'}
];
var lines=[
  {id:'cordwood',cat:'pre-rolls',name:'Cordwood',pack:'10 x 0.35 g',base:34.99,art:'packcone',blurb:'Ten slim cones stacked like a winter woodpile. Easy to share, easy to pace.'},
  {id:'rucksack',cat:'pre-rolls',name:'Rucksack',pack:'3 x 1 g',base:27.99,art:'trio',blurb:'Three full-gram cones packed light for the weekend trip.'},
  {id:'lookout',cat:'pre-rolls',name:'Lookout',pack:'1 x 1 g',base:10.49,art:'single',blurb:'One perfect gram, rolled for a single quiet moment at the top of the hill.'},
  {id:'hoarfrost',cat:'infused-pre-rolls',name:'Hoarfrost',pack:'5 x 0.5 g',base:36.99,art:'frost',blurb:'Flower, distillate and a dusting of kief, finished like the first frost on a field.'},
  {id:'slim510',cat:'vapes',name:'Slim 510 Cartridges',pack:'1 g',base:38.99,art:'cart',blurb:'Full spectrum oil in a slim 510 thread cartridge.'},
  {id:'emberone',cat:'vapes',name:'Ember One All-in-Ones',pack:'1 g',base:42.99,art:'aio',blurb:'A rechargeable pen with the oil built in. Charge it, pull it, done.'},
  {id:'embersurge',cat:'vapes',name:'Ember Surge Boosted All-in-Ones',pack:'1 g',base:52.99,art:'surge',blurb:'The same easy pen with a stronger, kief-boosted oil.'},
  {id:'canopy',cat:'dried-flower',name:'Canopy Whole Flower',pack:'3.5 g',base:28.99,art:'jar',blurb:'Hand-trimmed whole buds, slow cured and sealed fresh.'},
  {id:'understory',cat:'dried-flower',name:'Understory Milled Flower',pack:'14 g',base:54.99,art:'pouch',blurb:'Milled, ready to roll or pack. Great value for everyday use.'}
];
/* [name, type, thc, terpenes, flavour note] */
var raw={
cordwood:[
 ['Cedar Banana','Hybrid','22-26%','Caryophyllene, Limonene','Ripe banana, warm cedar and a soft vanilla finish.'],
 ['Blackstrap Berry','Indica','21-25%','Myrcene, Linalool','Dark berry jam with a molasses edge for slow evenings.'],
 ['Ember Lemon','Sativa','20-24%','Limonene, Terpinolene','Bright lemon zest with a campfire crackle of spice.'],
 ['Tangerine Timber','Sativa','22-25%','Limonene, Ocimene','Sweet tangerine peel over fresh cut pine.'],
 ['Pinesap Kush','Indica','23-27%','Pinene, Myrcene','Resinous pine and earthy musk, heavy and calming.'],
 ['Orchard Pie','Hybrid','21-25%','Caryophyllene, Humulene','Baked apple, cinnamon and a buttery crust note.'],
 ['Wild Rice Haze','Sativa','20-23%','Terpinolene, Pinene','Nutty, herbal and bright, made for long walks.'],
 ['Birchbark Cream','Hybrid','22-26%','Linalool, Caryophyllene','Creamy vanilla with a clean birch snap.']
],
rucksack:[
 ['Saskatoon Blue','Indica','21-25%','Myrcene, Pinene','Sweet prairie berries with a deep, dusky finish.'],
 ['Dandelion Gold','Sativa','20-24%','Limonene, Pinene','Sunny citrus and meadow honey.'],
 ['Lakeshore Lemon','Sativa','22-26%','Limonene, Caryophyllene','Cold lake air with sharp lemon rind.'],
 ['Northern Peach','Hybrid','21-24%','Ocimene, Linalool','Juicy peach, a little floral, very easy going.'],
 ['Cranberry Bog','Hybrid','22-25%','Caryophyllene, Myrcene','Tart cranberry and damp earth.'],
 ['Granite Mint','Indica','23-27%','Myrcene, Humulene','Cool mint over a mineral, stony base.']
],
lookout:[
 ['Fireweed Single','Hybrid','21-25%','Limonene, Linalool','Floral and sweet with a peppery trail.'],
 ['Alpine Haze Single','Sativa','20-24%','Terpinolene, Pinene','Crisp mountain air, citrus and fresh herbs.']
],
hoarfrost:[
 ['Frozen Concord','Indica','30-36%','Myrcene, Linalool','Concord grape wrapped in a cold, sugary crunch.'],
 ['Peach Snowcap','Hybrid','30-35%','Ocimene, Limonene','Ripe peach under a coat of white frost.'],
 ['Cherry Rime','Hybrid','31-36%','Caryophyllene, Limonene','Dark cherry with a sparkling edge.'],
 ['Strawberry Drift','Sativa','30-34%','Limonene, Pinene','Fresh strawberries drifting through cold air.'],
 ['Winter Mint','Indica','32-37%','Myrcene, Pinene','Peppermint and spruce, deep and calming.'],
 ['Hoarfrost Sampler','Mixed','30-36%','Assorted','One of each flavour so you can find a favourite.']
],
slim510:[
 ['Wild Blackberry','Indica','78-84%','Myrcene, Caryophyllene','Tart blackberry thicket in a slim cart.'],
 ['Dragonfruit Dusk','Hybrid','77-83%','Limonene, Linalool','Soft tropical fruit with an evening glow.'],
 ['Lime Creek','Sativa','79-85%','Terpinolene, Limonene','Cool, zesty lime straight from the stream.'],
 ['Spearmint Frost','Hybrid','78-84%','Pinene, Myrcene','Clean spearmint with a chilly finish.'],
 ['Strawberry Cloud','Hybrid','77-83%','Caryophyllene, Limonene','Strawberry cream, light as a cloud.'],
 ['Meyer Lemon Haze','Sativa','80-86%','Terpinolene, Limonene','Sweet, floral lemon with a bright lift.']
],
emberone:[
 ['Saskatoon Slush','Indica','78-84%','Myrcene, Linalool','Blue berry slush with an icy pull.'],
 ['Peach Iced Tea','Hybrid','77-83%','Ocimene, Limonene','Cold brewed tea with sun ripened peach.'],
 ['Cherry Cola Pop','Hybrid','78-84%','Caryophyllene, Limonene','Fizzy cherry soda, a little retro.'],
 ['Pink Guava','Sativa','79-85%','Terpinolene, Limonene','Soft guava and rose water.'],
 ['Honeydew Ice','Hybrid','77-83%','Linalool, Pinene','Sweet honeydew with a menthol chill.'],
 ['Pineapple Gold','Sativa','80-86%','Limonene, Pinene','Sticky golden pineapple.'],
 ['Tropical Tide','Hybrid','78-84%','Ocimene, Myrcene','Mango, passionfruit and coconut water.'],
 ['Berry Blitz','Indica','77-83%','Myrcene, Caryophyllene','Mixed berry candy with a smooth finish.'],
 ['Watermelon Frost','Hybrid','78-84%','Limonene, Linalool','Juicy watermelon and a cold exhale.'],
 ['Arctic Mint','Sativa','79-85%','Pinene, Terpinolene','Sharp peppermint like a winter morning.'],
 ['Fruit Punch Rush','Hybrid','77-83%','Limonene, Myrcene','Classic fruit punch with a sweet kick.'],
 ['Rhubarb Fizz','Sativa','79-85%','Terpinolene, Limonene','Tart rhubarb and sparkling lemon.'],
 ['Coconut Cove','Indica','78-84%','Myrcene, Linalool','Creamy coconut and vanilla for a slow tide.']
],
embersurge:[
 ['Cool Mint Surge','Hybrid','88-94%','Pinene, Myrcene','Cooling mint with a strong, boosted pull.'],
 ['Mango Nectar Surge','Sativa','88-95%','Limonene, Ocimene','Thick, syrupy mango.'],
 ['Melon Sunrise Surge','Hybrid','87-93%','Linalool, Limonene','Cantaloupe and honeydew at first light.']
],
canopy:[
 ['Tundra Gold','Sativa','23-28%','Limonene, Pinene','Frosty buds with a bright citrus nose.'],
 ['Aurora Bloom','Hybrid','22-27%','Linalool, Caryophyllene','Floral and peppery with a colourful trim.'],
 ['Evergreen Reserve','Indica','24-29%','Myrcene, Pinene','Dense, sticky and full of pine.'],
 ['Harvest Moon','Hybrid','22-26%','Caryophyllene, Humulene','Warm spice and ripe orchard fruit.'],
 ['Frostline','Sativa','23-27%','Terpinolene, Limonene','Crisp, sweet and covered in trichomes.'],
 ['Cloudberry','Indica','22-27%','Myrcene, Linalool','Rare northern berry tones and soft earth.']
],
understory:[
 ['Fieldstone Sour','Hybrid','18-23%','Limonene, Caryophyllene','Sour citrus and a stony, dry finish.'],
 ['Lemon Meadow','Sativa','17-22%','Terpinolene, Limonene','Lemon grass and wild flowers.'],
 ['Pine Floor','Indica','19-24%','Pinene, Myrcene','Forest floor, needles and damp moss.']
]
};
var products=[];
if(window.__P&&window.__P.length){products=window.__P}else{
lines.forEach(function(l){
  raw[l.id].forEach(function(r,i){
    var id=(r[0]).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
    var price=Math.round((l.base+(i%3)*1.0+(i>3?1:0))*100)/100;
    products.push({id:id,line:l.id,cat:l.cat,name:r[0],type:r[1],thc:r[2],terps:r[3].split(', '),note:r[4],pack:l.pack,price:price,idx:i});
  });
});
}
var posts=[
 {id:'first-frost',title:'Why we cure slow: notes from the first frost',date:'Oct 14, 2026',tag:'Craft',art:0,body:[
  'Every fall there is a morning when the grass crackles and the air smells like pine. That is when we start thinking about curing.',
  'Curing is simple to describe and hard to rush. Flower rests in sealed containers while moisture settles and the sharp green notes soften into something rounder.',
  'We cure our whole flower for several weeks. It costs us time, but you can taste the difference in a cleaner smoke and a more detailed aroma.',
  'If you store flower at home, keep it in an airtight glass jar, away from heat and light. A cool cupboard beats a sunny shelf every time.']},
 {id:'rucksack-guide',title:'Packing light: a short guide to the Rucksack line',date:'Sep 29, 2026',tag:'Guide',art:1,body:[
  'The Rucksack trio is built for trips. Three one gram cones fit in the palm of your hand and hold their shape in a bag.',
  'Pick one flavour for the whole weekend, or mix and match across the lineup. Sativa leaning cones suit daytime hikes. Indica leaning cones suit the campfire.',
  'Always check local laws before you travel. Cannabis rules change from province to province, and it is never allowed across the border.']},
 {id:'getting-started-ember',title:'Getting the most out of your Ember pen',date:'Sep 03, 2026',tag:'Tips',art:2,body:[
  'Ember all-in-ones are ready to use out of the box. Charge the pen fully before the first pull.',
  'Take short, gentle draws instead of long ones. It keeps the coil cooler and the flavour cleaner.',
  'Store the pen upright, away from extreme heat or cold, and never leave it charging overnight.',
  'If airflow feels blocked, wipe the mouthpiece with a dry cloth and try again.']}
];
var provinces=['Alberta','British Columbia','Manitoba','New Brunswick','Newfoundland and Labrador','Nova Scotia','Ontario','Prince Edward Island','Quebec','Saskatchewan'];
var stores=[
 ['Sample Retailer A','Calgary','Alberta'],['Sample Retailer B','Edmonton','Alberta'],['Sample Retailer C','Vancouver','British Columbia'],
 ['Sample Retailer D','Victoria','British Columbia'],['Sample Retailer E','Winnipeg','Manitoba'],['Sample Retailer F','Moncton','New Brunswick'],
 ['Sample Retailer G','St. John\'s','Newfoundland and Labrador'],['Sample Retailer H','Halifax','Nova Scotia'],['Sample Retailer I','Toronto','Ontario'],
 ['Sample Retailer J','Ottawa','Ontario'],['Sample Retailer K','Charlottetown','Prince Edward Island'],['Sample Retailer L','Montreal','Quebec'],
 ['Sample Retailer M','Regina','Saskatchewan'],['Sample Retailer N','Saskatoon','Saskatchewan'],['Sample Retailer O','Hamilton','Ontario']
].map(function(s){return{name:s[0],city:s[1],prov:s[2]}});
window.B={brand:'Boreal Cannabis Co.',cats:cats,lines:lines,products:products,posts:posts,stores:stores,provinces:provinces};
})();
