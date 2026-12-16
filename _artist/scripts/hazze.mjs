// Run node _artist/scripts/hazze.mjs from the portfolio checkout.
// The published pages stay static, including headings, article copy and image descriptions.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../../hazze/', import.meta.url);
const version = path=>createHash('sha256').update(readFileSync(new URL(path,root))).digest('hex').slice(0,10);
const base = 'https://bloody122540.github.io/portfolio/hazze/';
const photos = {
  neon: ['hero-bg','Model in round sunglasses and a green shirt lit in teal and scarlet',1920,800],
  gold: ['portfolio/portfolio-1','Model in a felt hat and striped shirt against a mustard chair',786,786],
  rose: ['portfolio/portfolio-4','Red shirt and a single rose against an ivory background',393,393],
  blue: ['portfolio/portfolio-3','Portrait in cobalt light with fine glitter along the cheek',393,393],
  studio: ['about-us','Model holding the brim of a denim hat in the studio',570,430],
  red: ['blog/post-1','A line of red light outlines a pair of glasses',470,308],
  aqua: ['blog/post-2','Model in a mint shirt surrounded by bubbles underwater',470,308],
  runway: ['blog/blog-5','Runway look with a violet lace top and a patterned skirt',270,390],
  coat: ['blog/blog-3','Camel coat with an oversized collar and dark round glasses',270,390],
  pigment: ['blog/blog-4','A cloud of violet powder across a face and mirrored glasses',270,390],
};
const looks = [
  ['neon','New','Fashion','Office fashion','Sharp tailoring meets the afterglow of city lights. A study in colour, cut and attitude.','Editorial'],
  ['gold','Golden','Hour','Portrait series','Warm amber, sharp stripes and a quiet gaze. A tailored portrait built around one chair.','Portrait'],
  ['rose','Red','Bloom','Beauty story','One red rose, one silk shirt. The smallest gesture sets the tone for the entire frame.','Beauty'],
  ['blue','Blue','Hour','Studio lighting','Cobalt light and a trail of silver across the cheek. A close portrait made after dark.','Beauty'],
  ['runway','Front','Row','Collection','Violet lace and a patterned skirt captured at the turn of the runway.','Lookbook'],
  ['coat','City','Layers','Street style','An oversized coat frames a pair of round glasses. A lookbook in warm neutrals.','Lookbook']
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
 ['week-in-pictures','A Week in the Studio','runway','Our contact sheet brings together saturated colour, fine tailoring and close portraits.','Editing the sequence','We started with a wide frame of the outfit, then moved closer to a seam and a flash of colour in the glasses. The final portrait repeats the first colour in the sequence.','studio'],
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
const num = n=>String(n+1).padStart(2,'0');
function pic(key,cls='',eager=false,decorative=false) {
  const [path,alt,w,h]=photos[key];
  return `<img${cls?' class="'+cls+'"':''} src="@/images/${path}.jpg" width="${w}" height="${h}" alt="${decorative?'':alt}" ${eager?'fetchpriority="high"':'loading="lazy"'}>`;
}
const brand = `<a class="brand" href="@/index.html" aria-label="Hazze home"><img src="@/images/logo.png" width="104" height="25" alt="Hazze"></a>`;
function page(file,title,description,cover,content) {
 const home=file==='index.html', article=file.startsWith('posts/'), nested=file.includes('/');
 const canonical=base+(home?'':file);
 const nav=[['index.html','Home'],['index.html#portfolio','Portfolio'],['about-us.html','Studio'],['blog.html','Journal']];
 const navLinks=nav.map(([url,label])=>`<a href="${home&&url.includes('#')?'#portfolio':'@/'+url}"${url===file?' aria-current="page"':''}>${label}</a>`).join('\n      ');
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
  <meta property="og:image" content="${base}images/${photos[cover][0]}.jpg">
  <meta property="og:image:alt" content="${photos[cover][1]}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="@/images/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="@/fonts/libre-franklin-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="preload" href="@/fonts/bodoni-moda-latin-500-italic.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="@/css/style.css?v=${version('css/style.css')}">
  <script src="@/js/main.js?v=${version('js/main.js')}" defer></script>
</head>
<body${home?' class="home"':''}>
<a class="skip" href="#main">Skip to content</a>
<header class="mast">
  <div class="wrap bar">
    ${brand}
    <nav id="navigation" aria-label="Main">
      ${navLinks}
    </nav>
    <a class="contact" href="@/contact.html"${file==='contact.html'?' aria-current="page"':''}>Plan a shoot <span data-count></span>${icon('arrow-up-right')}</a>
    <button type="button" class="menu" aria-label="Menu" aria-expanded="false" aria-controls="navigation" hidden>${icon('menu')}${icon('x')}</button>
  </div>
</header>
<main id="main" tabindex="-1">
${content}
</main>
<footer class="wrap">
  <div class="bar">${brand}
    <nav aria-label="Footer">${navLinks}<a href="@/contact.html">Contact</a></nav>
    <a class="back" href="#main">Back to top ${icon('arrow-up-right')}</a>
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
const end=`<section class="wrap end" data-in><h2>Have a <em>vision?</em></h2>${button('@/contact.html','Plan a shoot')}</section>`;
const about=`<section class="wrap split pad" id="studio">
  <div class="frame reveal" data-in>${pic('studio')}</div>
  <div data-in><p class="label">About us</p><h2>Our <em>studio</em></h2><p>At Hazze, designers, stylists and makeup artists plan each shoot together. We start with the cut of a jacket, a fabric sample or a colour.</p><p>Then we test how the pieces look under the lights. The best combinations become the campaign, from the first portrait to the final lookbook.</p><a class="line" href="about-us.html">Meet the studio ${icon('arrow-up-right')}</a></div>
</section>`;
const hero=`<section class="cover" aria-label="Featured fashion stories" aria-roledescription="carousel">
  <div class="exposure">${pic('neon','',true)}</div>
  <div class="wrap cover-inner">
    <div class="copy">
      <p class="label">${looks[0][3]}</p>
      <h1>New <em>Fashion</em></h1>
      <p class="intro">${looks[0][4]}</p>
      <a class="cta" aria-haspopup="dialog" href="#portfolio" data-open="neon">View shoot ${icon('arrow-up-right')}</a>
    </div>
    <div class="roller" hidden>
      <div class="steps">${controls('cover','cover')}<span class="meter" aria-hidden="true"><b>01</b><span></span>04</span></div>
      <div class="thumbs" role="group" aria-label="Choose cover">${looks.slice(0,4).map(([id,f,l],i)=>`<button type="button" data-look="${id}" aria-label="${f} ${l}" aria-pressed="${!i}">${pic(id,'',false,true)}</button>`).join('')}</div>
    </div>
    <span class="sr" role="status"></span>
  </div>
</section>`;
const portfolio=`<section id="portfolio" class="wrap pad" aria-labelledby="selected">
  <div class="heading" data-in><div><p class="label">Portfolio</p><h2 id="selected">Selected <em>work</em></h2></div>
    <div class="views" hidden role="group" aria-label="Portfolio layout"><button type="button" aria-pressed="true" data-view="grid">Gallery</button><button type="button" aria-pressed="false" data-view="list">Index</button></div>
  </div>
  <div class="gallery">${[1,2,3,4,0,5].map(i=>{
   const [id,f,l,category,summary,kind]=looks[i];
   return `<article class="look" data-in data-id="${id}" data-kind="${kind}" data-summary="${summary}" data-category="${category}">
      <a href="images/${photos[id][0]}.jpg" data-open="${id}" aria-haspopup="dialog">
        <div class="frame">${pic(id)}${icon('maximize-2')}</div>
        <div><h3>${f} ${l}</h3><span>${kind}</span></div>
      </a>
      <button type="button" class="save" data-save="${id}" aria-label="Save ${f} ${l} to brief" aria-pressed="false" hidden>${icon('bookmark')}${icon('check')}</button>
    </article>`;
  }).join('\n')}</div>
  <div class="selection" hidden><span role="status"></span><a class="line" href="contact.html">Review brief ${icon('arrow-up-right')}</a></div>
</section>
<dialog aria-labelledby="shot-name">
  <div class="viewer">
    <div class="lightbox"><div class="print"></div>${close}</div>
    <div class="details">
      <p class="label"></p><h2 id="shot-name" aria-live="polite">Shoot preview</h2><p class="caption"></p>
      <div class="grades" role="group" aria-label="Photo finish">
        <button type="button" aria-pressed="true" data-grade="original">Original</button>
        <button type="button" aria-pressed="false" data-grade="film">Film</button>
        <button type="button" aria-pressed="false" data-grade="mono">Mono</button>
      </div>
      <div class="actions"><button type="button" aria-pressed="false" data-save="">${icon('bookmark')}${icon('check')}<span>Save to brief</span></button>
      ${button('contact.html','Plan this shoot')}</div>
      <div class="steps">${controls('photo','photo')}<span class="position"></span></div>
    </div>
  </div>
</dialog>`;
page('index.html','Hazze Studio | Fashion Photography, Styling &amp; Lookbooks','Explore fashion photography by Hazze Studio. Browse editorials, beauty portraits and collection lookbooks, save your favourite shots and plan a shoot.','neon',hero+portfolio+about+`
<section id="services" class="wrap pad"><p class="label">Services</p><h2>Inside the <em>studio</em></h2>
  ${services.map(([name,desc],i)=>`<a class="service" data-in href="contact.html?type=${name}">${pic(['red','gold','blue','coat'][i])}<h3>${name}</h3><p>${desc}</p>${icon('arrow-up-right')}</a>`).join('\n')}
</section>
<section id="team" class="wrap pad"><div class="heading"><h2>Meet the <em>team</em></h2><a class="line" href="about-us.html#team">Full team ${icon('arrow-up-right')}</a></div>${team(3)}</section>
<section class="wrap pad"><div class="heading"><h2>Studio <em>journal</em></h2><a href="blog.html" class="line">All stories ${icon('arrow-up-right')}</a></div>${stories([0,1,2])}</section>`+end);
page('about-us.html','About Hazze | Fashion Studio &amp; Creative Team','Meet the creative team behind Hazze and follow a fashion shoot from wardrobe tests to the final photo edit.','studio',`
<section class="wrap split lead">
  <div><p class="label">About Hazze</p><h1>Our <em>studio</em></h1><p>Our designers, stylists and makeup artists build each fashion story around one detail. It could be the shape of a shoulder or the way a silver thread catches the light.</p><a class="line" href="#team">Meet the team ${icon('arrow-down')}</a></div>
  <div class="frame">${pic('studio','',true)}</div>
</section>
<section class="wrap pad" id="team"><h2>Our <em>team</em></h2>${team(6)}</section>
<section class="wrap pad"><h2>On <em>set</em></h2>${stories([3,5,1])}</section>`+end);
page('contact.html','Plan a Fashion Shoot | Hazze Studio Contact','Build a photography brief for a campaign, portrait, beauty shoot or lookbook. Choose visual references and prepare a draft to share.','gold',`
<section class="wrap brief lead">
  <div><p class="label">Contact</p><h1>Plan a <em>shoot</em></h1>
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
const journal=(file,name,ids)=>`<section class="wrap lead"><p class="label">Hazze Studio</p><h1>${name} <em>journal</em></h1>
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
<section class="wrap pad"><h2>More <em>stories</em></h2>${stories([1,2,3].map(n=>(i+n)%6))}</section>`);
});
crew.forEach(([slug,name,role,,bio],i)=>{
 const img='person'+i;
 page('team/'+slug+'.html',name+' | '+role+' at Hazze',bio+' Explore the work of the Hazze fashion studio.',img,`
<section class="wrap split lead">
  <div><a class="line" href="../about-us.html#team">${icon('arrow-left')} Team</a>
    <p class="label">${role}</p><h1>${name}</h1><p>${bio}</p>${button('../contact.html','Plan a shoot')}</div>
  <div class="frame profile">${pic(img,'',true)}</div>
</section><section class="wrap pad"><h2>Studio <em>stories</em></h2>${stories([i,(i+2)%6,(i+3)%6])}</section>`);
});
page('404.html','Page Not Found | Hazze Studio','Return to the Hazze portfolio or explore fashion photography in the journal.','neon',`<section class="wrap lead"><p class="label">404</p><h1>Out of <em>frame</em></h1>${button('index.html','Back to Hazze')}</section>`);
