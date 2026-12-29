/* ------------------------------------------------------------------
   YOUR CONTENT: everything the visitor reads lives in this one block.
------------------------------------------------------------------- */
const ME={
  welcome:'Welcome to my little world', island:'Manoj Island', // the opening screen
  name:'Manoj Rai', role:'UI/UX designer', email:'manojraiux@gmail.com',
  showBuild:false, // set to true to bring back the Build button for the owner
  showWorks:false, // set to true once the real projects are in the works list below
  aboutLead:'Have a wander, every house is a part of my portfolio.',
  about:['Originally from Nepal and now based in the UK, I’m a UI/UX designer who enjoys turning curiosity into creative digital experiences. I love experimenting with new tools, exploring ideas, and making random things simply for the joy of creating.',
    'I believe creativity doesn’t always need a plan. Sometimes, the best ideas begin with a simple question: “What if I just tried this?”'],
  works:[
    {t:'Low Tide Radio',k:'Identity',y:2026,a:'radio',d:'A station that only broadcasts while the tide is out. The mark is a sun that sinks through the frequency lines as the water comes back.',r:'Identity, illustration, motion'},
    {t:'Paper Weather',k:'App',y:2025,a:'weather',d:'A forecast you unfold. Each day is a paper cut-out that folds itself flat when the weather has passed.',r:'Concept, interface, illustration'},
    {t:'Small Hours',k:'Short film',y:2025,a:'night',d:'Three minutes in a tower block between two and four in the morning, told only through its lit windows.',r:'Direction, design, animation'},
    {t:'Moths of the Porch Light',k:'Book',y:2024,a:'moth',d:'A field guide to the visitors most people brush away. Forty-eight plates, one for each week the light was left on.',r:'Author, illustration, layout'},
    {t:'Kiosk Nine',k:'Packaging',y:2024,a:'fruit',d:'Labels for a fruit stand that sells whatever arrived that morning, built from four shapes and a rubber stamp.',r:'Packaging, print'},
    {t:'Loop Garden',k:'Game',y:2023,a:'garden',d:'A toy garden where every plant is a note. Water a row and it plays; let it go wild and it improvises.',r:'Game design, art, sound'}],
  // Museum pictures: {t:'Title', d:'A line about it', src:'image'}. Empty frames show until there is at least one.
  photo:'about/manoj.jpg', // your photo for the About me board, best at 5:6. Leave it empty and your character stands in.
  // Articles: {t:'Title', d:'One line', url:'https://...'}. The building stays under construction until there is one.
  articles:[],
  gallery:[
    {t:'The photographer',d:'Watercolour and pencil.',src:'museum/01-photographer.jpg',small:'museum/01-photographer-small.jpg',w:1320,h:876},
    {t:'In the workshop',d:'Pencil on paper.',src:'museum/02-workshop.jpg',small:'museum/02-workshop-small.jpg',w:1135,h:1500},
    {t:'Heavy sky',d:'Black and white photograph.',src:'museum/03-heavy-sky.jpg',small:'museum/03-heavy-sky-small.jpg',w:974,h:1271},
    {t:'Blue roses',d:'Pencil and coloured pencil.',src:'museum/04-blue-roses.jpg',small:'museum/04-blue-roses-small.jpg',w:1090,h:1439},
    {t:'Drawing the café',d:'Pencil. The view from my seat, sketchbook included.',src:'museum/05-cafe.jpg',small:'museum/05-cafe-small.jpg',w:1320,h:952},
    {t:'The corner building',d:'Ink pen.',src:'museum/06-corner.jpg',small:'museum/06-corner-small.jpg',w:1260,h:1500},
    {t:'Pick up',d:'Pen in a sketchbook, Sep 13.',src:'museum/07-pick-up.jpg',small:'museum/07-pick-up-small.jpg',w:999,h:1500},
    {t:'Out for a walk',d:'Ink pen.',src:'museum/08-walk.jpg',small:'museum/08-walk-small.jpg',w:1094,h:1500},
    {t:'Raising the swing',d:'Photograph. Two climbers high on a bamboo swing at dusk, Nepal.',src:'museum/09-swing.jpg',small:'museum/09-swing-small.jpg',w:1307,h:1500},
    {t:'Boardwalk, low sun',d:'Photograph.',src:'museum/10-boardwalk.jpg',small:'museum/10-boardwalk-small.jpg',w:1125,h:1500},
    {t:'Valley road',d:'Photograph, Nepal.',src:'museum/11-valley-road.jpg',small:'museum/11-valley-road-small.jpg',w:1125,h:1500}],
  // Shared drawing board. Fill in both to let every visitor's drawing be seen by everyone. See SETUP in the site folder.
  wall:{url:'',key:''},
  journey:[
    ['Dec 2026 to now','ICQA','Amazon, contract. Leyland, England.'],
    ['Apr 2025 to Nov 2026','Line leader','Expac (Preston) Ltd, full-time. Preston, England. Team leadership.'],
    ['Jul 2024 to Apr 2025','Designer and developer','Freelance, remote. User experience design and Framer.'],
    ['Apr 2023 to Jul 2024','Creative head','Sireto Technology, full-time. User interface and user experience design.'],
    ['Jun 2022 to Apr 2023','UI/UX designer','Tootle, full-time. Nepal.'],
    ['Jan 2020 to Jun 2022','UI/UX designer','Idea Breed Technology, full-time. Nepal.']]
};
const PLACES={
  about:{n:'About me',x:630,y:570,c:'#f2604d',floor:'#f6c795'},
  works:{n:'Works',x:1050,y:505,c:'#3f7fd6',floor:'#9cc4ee'},
  articles:{n:'Articles',x:1330,y:1290,c:'#e58a2e',floor:'#f3cf9f'},
  sketches:{n:'Museum',x:1530,y:470,c:'#8d5fc9',floor:'#d9c3f0'},
  journey:{n:'Journey',x:1640,y:1015,c:'#d8473a',floor:'#f7b8a4'},
  contact:{n:'Contact',x:620,y:1030,c:'#eda71f',floor:'#ffd98a'}
};
