// Run node _artist/scripts/hazze.mjs from the portfolio checkout.
// The published pages stay static, including headings, article copy and image descriptions.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../hazze/', import.meta.url);
const version = path=>createHash('sha256').update(readFileSync(new URL(path,root))).digest('hex').slice(0,10);
const base = 'https://bloody122540.github.io/portfolio/hazze/';
const photos = {
  neon: ['edition/neon.webp','A red reflection crosses the round sunglasses of a model in a dark wool coat',1672,941],
  gold: ['edition/gold.webp','A model in a striped silk shirt and a felt hat against golden velvet',1672,941],
  rose: ['edition/rose.webp','Blond curls and a red rose held near the face against deep crimson silk',1672,941],
  blue: ['edition/blue.webp','Gold flecks catch the light on a cheek in a cobalt beauty portrait',1672,941],
  studio: ['edition/studio.webp','A photographer and an assistant light a model in a tailored suit in a daylight studio',1536,1024],
  red: ['blog/post-1','A line of red light outlines a pair of glasses',470,308],
  aqua: ['blog/post-2','Model in a mint shirt surrounded by bubbles underwater',470,308],
  runway: ['edition/runway.webp','Model in violet lace and a pleated skirt walking towards the runway photographers',1122,1402],
  coat: ['edition/coat.webp','Black and white portrait of a model in an oversized coat walking through Paris',1122,1402],
  pigment: ['blog/blog-4','A cloud of violet powder across a face and mirrored glasses',270,390],
};
const looks = [
  ['neon','After','Hours','Eyewear campaign','A second portrait hides in the lenses. Red and teal light trace the metal frame against a dark wool collar.','Editorial'],
  ['gold','Golden','Hour','Portrait series','Warm amber, sharp stripes and a quiet gaze. A tailored portrait built around one chair.','Portrait'],
  ['rose','Red','Bloom','Beauty story','We matched the silk to the deepest red in the rose, then let a single light pick out the curls.','Beauty'],
  ['blue','Blue','Nocturne','Beauty editorial','A scatter of gold leaf against cobalt light. The model turns until the glints reach the corner of her eye.','Beauty'],
  ['runway','Front','Row','Collection','Violet lace and a patterned skirt captured at the turn of the runway.','Lookbook'],
  ['coat','City','Layers','Street style','A winter coat in motion. We took the collection onto the streets of Paris to photograph the cut in hard sunlight.','Lookbook']
];
const services = [
  ['Editorial','A concept, a cast and a sequence of photographs for your next fashion story.'],
  ['Portrait','Individual portraits shaped by a conversation about light, clothes and expression.'],
  ['Beauty','Makeup tests, close crops and precise lighting for a beauty campaign.'],
  ['Lookbook','Styling and full looks for a collection, with detail shots for the product page.']
];
const crew = [
  ['kennedy-stewart','Kennedy Stewart','Creative director','a blue feathered coat','Kennedy starts with a single colour and builds the cast, set and sequence around it.'],
  ['hailey-davis','Hailey Davis','Stylist','a violet top','Hailey tests the silhouette in motion and adjusts the fit between frames.'],
  ['adeline-anderson','Adeline Anderson','Web developer','a black beanie','Adeline brings the final edit to the web, from precise crops to responsive lookbooks.'],
  ['jacob-gomez','Jacob Gomez','Designer','a navy shirt','Jacob sketches the silhouettes and tests each fabric under the studio lights.'],
  ['jacob-gomez-2','Jacob Gomez','Lookbook design','an olive jacket','For a lookbook, Jacob pairs a full silhouette with a close detail so the cut stays readable.'],
  ['jacob-gomez-3','Jacob Gomez','Editorial design','a grey hat','For editorial layouts, Jacob plans the opening spread, the rhythm of the portraits and the closing image.']
];
crew.forEach(([,name,,wear],i)=>{ photos['person'+i]=['team/member-'+(6-i),name+' in '+wear,370,435] });
const posts = [
 ['pastel-makeup','Pastel Makeup in Coloured Light','blue','A soft wash of lilac can disappear under a cool spotlight.','Try the colour on camera','For this look we kept the cheeks bare and concentrated the pigment at the lash line. A small silver detail catches the light whenever the model turns.','pigment'],
 ['netflix-canada','Two Ways to Light a Portrait','red','A single coat looks different under red light and a cool blue reflection.','Start with the silhouette','For the red portrait we placed the light behind the glasses and let the face fall into shadow. The second frame uses a soft reflection across the jacket to bring back the texture of the fabric.','aqua'],
 ['rick-singer','Styling the Oversized Jacket','coat','A broad shoulder changes how a model moves through the frame.','Keep the collar in view','We tried three poses against the same wall. Turning one shoulder towards the camera gave the lapel a clean diagonal. A fine knit underneath kept the shape of the sleeve visible.','gold'],
 ['week-in-pictures','A Week in the Studio','studio','Our contact sheet brings together saturated colour, fine tailoring and close portraits.','Editing the sequence','We started with a wide frame of the outfit, then moved closer to a seam and a flash of colour in the glasses. The final portrait repeats the first colour in the sequence.','runway'],
 ['measles-scare','Small Details in a Close Portrait','gold','The edge of a collar can do as much for a portrait as a carefully chosen backdrop.','Follow the line','We folded the collar back until it caught a narrow strip of light. Keeping the rest of the jacket in shadow made the texture of the stitching easier to see.','rose'],
 ['million-upgrade','A Palette for the Lookbook','pigment','We chose a deep teal, a warm red and a small accent of violet.','Repeat a colour','The opening image sets the palette. Later frames pick up the same colours in a sleeve, a lens or a reflected highlight. We check the sequence at thumbnail size before printing.','neon']
];
const archives = {
 fashion:['Fashion','Fashion photography, styling and runway stories from the Hazze journal.',[0,1,2,3,4,5]],
 style:['Style','How our stylists use proportion, colour and makeup to shape a look.',[2,0,4,5,1,3]],
 development:['Production','Explore the work behind a shoot, from a lighting test to the final edit.',[1,3,4,5,2]],
 'o-nas':['Studio notes','Behind the scenes at Hazze, from a week on set to planning a collection.',[3,5]],
 statya:['Colour studies','Lighting and colour experiments for makeup, portraits and fashion lookbooks.',[5,0,1]]
};
const icon = name => `<span class="icon i-${name}" aria-hidden="true"></span>`;

function source(key){
 const path=photos[key][0];
 return path.endsWith('.webp')?path:path+'.jpg';
}
function pic(key,cls='',eager=false,decorative=false) {
  const [,alt,w,h]=photos[key];
  const file=source(key);
  const edition=file.startsWith('edition/');
  const tiny=edition && decorative;
  const src=tiny?'edition/'+key+'-sm.webp':file;
  const responsive=edition&&!eager&&!tiny?` srcset="@/images/edition/${key}-640.webp 640w, @/images/${file} ${w}w" sizes="(max-width:760px) 96vw, 58vw"`:'';
  return `<img class="${cls||'photo'}" data-art="${key}" src="@/images/${src}"${responsive} width="${w}" height="${h}" alt="${decorative?'':alt}" ${eager?'fetchpriority="high"':'loading="lazy"'}>`;
}
const brand = `<a class="brand" href="@/index.html" aria-label="Hazze home">HAZZE</a>`;
function page(file,title,description,cover,content) {
 const home=file==='index.html', article=file.startsWith('posts/'), nested=file.includes('/');
 const canonical=base+(home?'':file);
 const nav=[['index.html#portfolio','Work'],['index.html#services','Services'],['about-us.html','Studio'],['blog.html','Journal']];
 const navLinks=nav.map(([url,label])=>`<a href="${home&&url.includes('#')?url.slice(url.indexOf('#')):'@/'+url}"${url===file?' aria-current="page"':''}>${label}</a>`).join('\n      ');
 const html=`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${description}">
  <meta name="theme-color" content="#0c0c0e">
  ${file==='404.html'?'<meta name="robots" content="noindex">':'<link rel="canonical" href="'+canonical+'">'}
  <meta property="og:type" content="${article?'article':'website'}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${description}">
  <meta property="og:url" content="${canonical}">
  <meta property="og:image" content="${base}images/${source(cover)}">
  <meta property="og:image:alt" content="${photos[cover][1]}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="@/images/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="@/fonts/libre-franklin-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="@/fonts/bodoni-moda-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="@/css/style.css?v=${version('css/style.css')}">
  <script src="@/js/main.js?v=${version('js/main.js')}" defer></script>
</head>
<body id="top"${home?' class="home"':''}>
<a class="skip" href="#main">Skip to content</a>
<header class="mast">
  <div class="wrap bar">
    ${brand}
    <nav id="navigation" aria-label="Main">
      ${navLinks}
    </nav>
    <a class="contact" href="@/contact.html"${file==='contact.html'?' aria-current="page"':''}>Plan a shoot <span data-count></span></a>
    <button type="button" class="menu" aria-label="Menu" aria-expanded="false" aria-controls="navigation" hidden>${icon('menu')}${icon('x')}</button>
  </div>
</header>
<main id="main" tabindex="-1">
${content}
</main>
<footer class="wrap">
  <div class="bar">${brand}
    <nav aria-label="Footer">${navLinks}<a href="@/contact.html">Contact</a></nav>
    <a class="back" href="#top">Back to top</a>
  </div>
  <div class="credit"><span>© 2026 Hazze Studio · Template by <a href="https://colorlib.com">Colorlib</a></span><a href="../${nested?'../':''}business-card/#works">Portfolio by Anton Vlasov</a></div>
</footer>
</body>
</html>
`;
 writeFileSync(new URL(file,root),html.replaceAll('@/',nested?'../':''));
}
const button=(href,label)=>`<a class="cta" href="${href}">${label} ${icon('arrow-up-right')}</a>`;
const controls = (prev,next)=>`<button type="button" aria-label="Previous ${prev}" data-step="-1">${icon('arrow-left')}</button><button type="button" aria-label="Next ${next}" data-step="1">${icon('arrow-right')}</button>`;
const close=`<button type="button" class="close" aria-label="Close preview">${icon('x')}</button>`;
const tabs=()=>`<nav class="tabs" aria-label="Journal categories">${[['blog.html','All'],...Object.entries(archives).map(([k,[name]])=>['archive/'+k+'.html',name])].map(([url,n])=>`<a href="@/${url}">${n}</a>`).join('')}</nav>`;
const stories=ids=>`<div class="stories">${ids.map(i=>{
 const [slug,name,img,lead]=posts[i];
 return `<article data-in><a href="@/posts/${slug}.html"><div class="frame">${pic(img)}</div><h3>${name}</h3></a><p>${lead}</p></article>`;
}).join('\n')}</div>`;
const team=n=>`<div class="team">${crew.slice(0,n).map(([slug,name,role],i)=>`<a data-in href="@/team/${slug}.html"><div class="frame">${pic('person'+i)}</div><h3>${name}</h3><span>${role}</span></a>`).join('\n')}</div>`;
const end=`<section class="wrap end" data-in><h2><a href="@/contact.html">Plan a shoot ${icon('arrow-up-right')}</a></h2></section>`;
const about=`<section class="wrap split pad" id="studio">
  <div class="frame reveal" data-in>${pic('studio')}</div>
  <div data-in><h2>Hazze Studio</h2><p>We photograph fashion collections, portraits and beauty campaigns. Our stylists and photographers plan each set together, from the first fabric swatch to the final crop.</p><a class="line" href="about-us.html">Inside the studio</a> <a class="line" id="team" href="about-us.html#team">Meet the team</a></div>
</section>`;
const hero=`<section class="cover" aria-label="Featured fashion stories" aria-roledescription="carousel">
  <div class="exposure">${pic('neon','',true)}</div>
  <div class="wrap cover-inner">
    <div class="copy">
      <p class="label">${looks[0][3]}</p>
      <h1>After <span>Hours</span></h1>
      <a class="open-shoot" aria-haspopup="dialog" href="#portfolio" data-open="neon">View shoot ${icon('arrow-up-right')}</a>
    </div>
    <div class="roller" hidden>
      <div class="steps">${controls('cover','cover')}<span class="meter" aria-hidden="true"><b>01</b><span></span>04</span></div>
      <div class="thumbs" role="group" aria-label="Choose cover">${looks.slice(0,4).map(([id,f,l],i)=>`<button type="button" data-look="${id}" aria-label="${f} ${l}" aria-pressed="${!i}">${pic(id,'',false,true)}</button>`).join('')}</div>
    </div>
    <span class="sr" role="status"></span>
  </div>
</section>`;
const portfolio=`<section id="portfolio" class="wrap pad" aria-labelledby="selected">
  <div class="heading" data-in><h2 id="selected">Selected work</h2>
    <div class="views" hidden role="group" aria-label="Portfolio layout"><button type="button" aria-pressed="true" data-view="grid">Gallery</button><button type="button" aria-pressed="false" data-view="list">Index</button></div>
  </div>
  <div class="gallery">${[2,5,4,3,1,0].map(i=>{
   const [id,f,l,category,summary,kind]=looks[i];
   return `<article class="look" data-in data-id="${id}" data-kind="${kind}" data-summary="${summary}" data-category="${category}">
      <a href="images/${source(id)}" data-open="${id}" aria-haspopup="dialog">
        <div class="frame">${pic(id)}</div>
        <div><h3>${f} ${l}</h3><span>${kind}</span></div>
      </a>
      <button type="button" class="save" data-save="${id}" aria-label="Save ${f} ${l} to brief" aria-pressed="false" hidden>${icon('bookmark')}${icon('check')}</button>
    </article>`;
  }).join('\n')}</div>
  <div class="selection" hidden><span role="status"></span><a class="line" href="contact.html">Review brief ${icon('arrow-up-right')}</a></div>
</section>
<dialog aria-labelledby="shot-name">
  <div class="viewer">
    <div class="lightbox"><div class="print"></div>
      <div class="proof" hidden>
        <input type="range" min="0" max="100" value="50" aria-label="Reveal original photo" aria-describedby="compare-note">
        <span class="divider" aria-hidden="true"></span>
        <span id="compare-note">Original</span><span class="finish-name"></span>
      </div>${close}</div>
    <div class="details">
      <p class="label"></p><h2 id="shot-name" aria-live="polite">Shoot preview</h2><p class="caption"></p>
      <div class="grades" role="group" aria-label="Photo finish">
        <button type="button" aria-pressed="true" data-grade="original">Original</button>
        <button type="button" aria-pressed="false" data-grade="film">Film</button>
        <button type="button" aria-pressed="false" data-grade="mono">Mono</button>
      </div>
      <button class="compare" type="button" aria-pressed="false" hidden>Compare with original</button>
      <div class="actions"><button type="button" aria-pressed="false" data-save="">${icon('bookmark')}${icon('check')}<span>Save to brief</span></button>
      ${button('contact.html','Plan this shoot')}</div>
      <div class="steps">${controls('photo','photo')}<span class="position"></span></div>
    </div>
  </div>
</dialog>`;
page('index.html','Hazze Studio | Fashion Photography, Styling &amp; Lookbooks','Explore fashion photography by Hazze Studio. Browse editorials, beauty portraits and collection lookbooks, save your favourite shots and plan a shoot.','neon',hero+portfolio+about+`
<section id="services" class="wrap pad"><h2>Services</h2>
  ${services.map(([name,desc],i)=>`<a class="service" data-in href="contact.html?type=${name}">${pic(['neon','gold','blue','coat'][i],'',false,true)}<h3>${name}</h3><p>${desc}</p><span>Plan shoot</span></a>`).join('\n')}
</section>
<section class="wrap pad"><div class="heading"><h2>Journal</h2><a href="blog.html" class="line">All stories</a></div>${stories([0,1,2])}</section>`+end);
page('about-us.html','About Hazze | Fashion Studio &amp; Creative Team','Meet the creative team behind Hazze and follow a fashion shoot from wardrobe tests to the final photo edit.','studio',`
<section class="wrap split lead">
  <div><p class="label">About Hazze</p><h1>Our studio</h1><p>Hazze is a fashion photography studio. Our photographers, stylists and makeup artists work on campaigns, portraits and seasonal lookbooks.</p><a class="line" href="#team">Meet the team ${icon('arrow-down')}</a></div>
  <div class="frame">${pic('studio','',true)}</div>
</section>
<section class="wrap pad" id="team"><h2>Our team</h2>${team(6)}</section>
<section class="wrap pad"><h2>On set</h2>${stories([3,5,1])}</section>`+end);
page('contact.html','Plan a Fashion Shoot | Hazze Studio Contact','Build a photography brief for a campaign, portrait, beauty shoot or lookbook. Choose visual references and prepare a draft to share.','gold',`
<section class="wrap brief lead">
  <div><p class="label">Contact</p><h1>Plan a shoot</h1>
    <p>Pick a look you love. Tell us what you want to make.</p>
    <div class="choices" role="group" aria-label="Select references for your brief">${looks.map(([id,f,l,,,kind])=>`<button type="button" data-save="${id}" data-kind="${kind}" aria-label="${f} ${l}" aria-pressed="false">${pic(id,'',false,true)}${icon('check')}</button>`).join('')}</div>
    <p class="chosen" role="status"></p><a class="line" href="index.html#portfolio">Browse all shoots ${icon('arrow-up-right')}</a>
  </div>
  <div>
    <h2>Your brief</h2>
    <form id="brief" aria-describedby="hint">
      <label>Shoot type<select name="kind">${services.map(([name])=>`<option>${name}</option>`).join('')}<option>Other</option></select></label>
      <div class="fields"><label>Name<input type="text" name="client" autocomplete="name" required maxlength="80"></label><label>Email<input type="email" name="email" autocomplete="email" required maxlength="130"></label></div>
      <label>Project details<textarea name="details" required rows="3" maxlength="850" placeholder="Concept, location, dates and number of looks"></textarea></label>
      <p id="hint">Portfolio demo. Review your draft here, then copy it or open your email app. Nothing is sent automatically.</p>
      <button type="submit" class="cta" disabled>Review brief ${icon('arrow-right')}</button>
    </form>
    <noscript>Enable JavaScript to prepare your brief.</noscript>
    <div id="review" hidden>
      <h3 tabindex="-1">Ready to share</h3>
      <pre></pre>
      <div class="tools"><button type="button" class="cta" id="copy">Copy brief ${icon('copy')}</button><a id="email" class="line">Open email ${icon('mail')}</a><button type="button" id="edit" class="line">Edit</button></div>
      <p role="status"></p><p>Add your recipient in your email app before sending.</p>
    </div>
  </div>
</section>`);
const journal=(file,name,ids)=>`<section class="wrap lead"><p class="label">Hazze Studio</p><h1>${name} journal</h1>
 ${tabs().replace('href="@/'+file+'"','href="@/'+file+'" aria-current="page"')}<h2 class="sr">Articles</h2>${stories(ids)}</section>`;
page('blog.html','Fashion Photography Journal | Hazze Studio','Read the Hazze journal for practical notes on fashion styling, makeup, portrait lighting and the making of a lookbook.','blue',journal('blog.html','Fashion',[0,1,2,3,4,5]));
for(const [slug,[name,desc,ids]] of Object.entries(archives)){
 const file='archive/'+slug+'.html';
 page(file,name+' Articles | Hazze Journal',desc,posts[ids[0]][2],journal(file,name,ids));
}
posts.forEach(([slug,name,img,lead,subtitle,text,second],i)=>{
 page('posts/'+slug+'.html',name+' | Hazze Journal',lead+' '+['Follow our makeup test for a beauty shoot in coloured light.','Compare red and blue portrait lighting in two studio setups.','See how we adjusted the collar and sleeve for a fashion editorial.','Follow the editing process behind our weekly fashion photo selection.','Discover how we used a narrow strip of light to reveal the stitching.','See how we carried a colour palette through the collection.'][i],img,`
<article class="wrap lead story">
  <a class="line" href="../blog.html">${icon('arrow-left')} Journal</a>
  <h1>${name}</h1>
  <p>Anton Vlasov · <time datetime="2026-10-0${i+1}">October ${i+1}, 2026</time></p>
  <p class="standfirst">${lead}</p>
  <div class="diptych">${pic(img,'',true)}${pic(second)}</div>
  <div class="copy-text"><h2>${subtitle}</h2><p>${text}</p>${button('../contact.html','Plan a shoot')}</div>
</article>
<section class="wrap pad"><h2>More stories</h2>${stories([1,2,3].map(n=>(i+n)%6))}</section>`);
});
crew.forEach(([slug,name,role,,bio],i)=>{
 const img='person'+i;
 page('team/'+slug+'.html',name+' | '+role+' at Hazze',bio+' Explore the work of the Hazze fashion studio.',img,`
<section class="wrap split lead">
  <div><a class="line" href="../about-us.html#team">${icon('arrow-left')} Team</a>
    <p class="label">${role}</p><h1>${name}</h1><p>${bio}</p>${button('../contact.html','Plan a shoot')}</div>
  <div class="frame profile">${pic(img,'',true)}</div>
</section><section class="wrap pad"><h2>Studio stories</h2>${stories([i,(i+2)%6,(i+3)%6])}</section>`);
});
page('404.html','Page Not Found | Hazze Studio','Return to the Hazze portfolio or explore fashion photography in the journal.','neon',`<section class="wrap lead"><p class="label">404</p><h1>Out of frame</h1>${button('index.html','Back to Hazze')}</section>`);
