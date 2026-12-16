import {cpSync,readFileSync,writeFileSync,mkdirSync} from 'node:fs';
const base='https://anchor-workforce-intelligence.netlify.app';
const roles=JSON.parse(readFileSync('specialists.json'));
if(roles.length!==20) throw Error('Expected 20 specialists');
cpSync('public','dist',{recursive:true});
const urls=[];
const save=(name,body)=>writeFileSync('dist/'+name,body);
function page(path,title,description,body){
 const url=base+path;
 if(path!='/thanks/') urls.push(url);
 mkdirSync('dist'+path,{recursive:true});
 save(path.slice(1)+'index.html',`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title} | Anchor Workforce Intelligence</title><meta name="description" content="${description}"><link rel="canonical" href="${url}"><meta property="og:title" content="${title}"><meta property="og:description" content="${description}"><meta property="og:url" content="${url}"><meta property="og:type" content="website">${['/thanks/','/dashboard/'].includes(path)?'<meta name="robots" content="noindex">':''}<link rel="icon" href="/mark.svg"><link rel="stylesheet" href="/style.css"></head><body><header><nav><a class="brand" href="/"><img src="/mark.svg" width="43" height="43" alt=""><span>Anchor<small>Workforce Intelligence</small></span></a><a href="/briefing/">Daily briefing</a><a href="/guides/">Field guides</a><a href="/tools/">Tools</a><a class="btn" href="/#contact">Get in touch ↗</a></nav></header><main>${body}</main><footer>© Anchor Workforce Intelligence <a href="/privacy/">Privacy</a></footer><script src="/activity.js"></script></body></html>`);
}
const escape=s=>s.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const role of roles){
 if(role.length!==3||role.some(v=>typeof v!=='string'||!v.trim()))throw Error('Invalid guide');
 role.forEach((v,i)=>role[i]=escape(v));
}
const cards=roles.map(([name,q,a],i)=>`<details><summary><small>${name}</small>${q}</summary><p>${a}</p></details>`).join('');
page('/','Workforce Planning & Staffing Capacity Calculator','Compare weekly staffing capacity with demand, identify coverage gaps and plan your next hire with practical tools for business owners.',`
<section class="hero"><div class="wrap split"><div><strong>WORKFORCE PLANNING FOR BUSINESS OWNERS</strong><h1>Can your team<br>cover the <em>work?</em></h1><p>Compare the hours your team has with the hours the work takes. See where you need extra hands before you commit.</p><a class="btn" href="#contact">Discuss my staffing plan ↗</a> <a class="more" href="/guides/">Explore guides →</a></div>
<form id="planner"><div class="row"><h2>Capacity calculator</h2><small>WEEKLY</small></div>
${[['people','Team members',8,100000],['hours','Productive hours per person',30,168],['demand','Hours of work needed',300,99999999]].map(([id,label,v,max])=>`<label>${label}<input required type="number" name="${id}" min="1" max="${max}" value="${v}"></label>`).join('')}
<div class="output" aria-live="polite"><b id="result">60 h short</b><meter aria-label="Demand covered" value=".8" max="1"></meter><span id="summary">240 hours available · Add 2 equivalent staff or shift work.</span></div><noscript>Enable JavaScript to update the example.</noscript></form></div></section>
<section class="wrap"><strong>FIELD GUIDES</strong><h2>Decisions for the week ahead</h2><div class="grid">${cards.split('</details>').slice(0,3).join('</details>')}</details></div><a href="/guides/">Browse all 20 guides →</a></section>
<section class="soft" id="contact"><div class="wrap split"><div><strong>CONTACT ANCHOR</strong><h2>Talk through a staffing challenge.</h2><p>Tell us what you’re planning and where you need help. Please leave out employee names, records and confidential details.</p></div>
<form name="workforce" method="POST" action="/thanks/" data-netlify="true" netlify-honeypot="bot-field"><p hidden><input name="bot-field"></p><label>Name<input name="name" autocomplete="name" maxlength="90" required></label><label>Email<input name="email" type="email" autocomplete="email" maxlength="200" required></label><label>What would you like to plan?<textarea name="message" required maxlength="1500" rows="4"></textarea></label><p>We’ll use your details to respond. <a href="/privacy/">Privacy</a></p><button class="btn">Send inquiry ↗</button></form></div></section><script src="/planner.js"></script>`);
page('/guides/','Workforce Field Guides','Explore 20 practical questions about hiring, capacity, operations and business growth.',`<section class="wrap"><strong>BUSINESS OWNER RESOURCES</strong><h1>Field guides</h1><p>Choose a question for a practical next step.</p><div class="grid">${cards}</div><a class="btn" href="/#contact">Ask a question ↗</a></section>`);
page('/tools/','Business Owner Toolkit','Run a local specialist briefing, review lead conversion and prioritize search topics.',`<section class="wrap"><strong>BUSINESS OWNER TOOLKIT</strong><h1>Operations desk</h1><p>Inputs stay on this device. Use aggregate numbers only. Refresh to clear the workspace.</p>
<div class="desk">
<form id="brief"><h2>Specialist briefing</h2><label>Choose a specialist<select id="role">${roles.map(([n,q,a])=>'<option data-tip="'+a+'" data-question="'+q+'">'+n+'</option>').join('')}</select></label><p id="tip"></p>
<label>Business goal<textarea id="goal" maxlength="500" required placeholder="Example: Cover a seasonal increase in orders"></textarea></label><button class="btn">Create brief</button><p>Uses an installed browser AI model when available. Otherwise creates a checklist from the guide. Review before acting.</p><output id="answer"></output></form>
<div><form id="metrics"><h2>Lead dashboard</h2><p>Enter totals for the same reporting period.</p>${['Visits','Inquiries','New clients'].map((k,i)=>'<label>'+k+'<input type="number" min="0" max="999999999" required id="m'+i+'"></label>').join('')}<output id="rates">Enter all three counts.</output></form>
<form id="search"><h2>SEO Vampire</h2><p>Paste your own search data, one line per query. Use query, impressions, clicks.</p><textarea required id="queries" rows="4" maxlength="30000" aria-label="Search data" placeholder="staffing calculator, 800, 12"></textarea><p>Ranks by impressions without a click. This is a research priority, not a traffic forecast.</p><button class="btn">Rank topics</button><output id="topics"></output></form></div></div></section><script src="/tools.js"></script>`);
page('/privacy/','Privacy','How Anchor handles calculator inputs and contact requests.',`<section class="wrap"><h1>Privacy</h1><p>Calculator inputs stay in this browser. We count page loads, tool use, contact submission attempts and briefing feedback without advertising trackers or cookies. Each analytics event stores a day, action and random event ID in Netlify storage. We schedule removal after 31 days. Aggregate learning scores persist. Global Privacy Control and Do Not Track disable event collection. Netlify hosts this site and may log requests for operations and security.</p><p>Contact submissions go to Netlify Forms and may be emailed to Anchor for follow-up. Send only business contact details and a general summary. To request access or deletion, use the <a href="/#contact">contact form</a>.</p></section>`);
page('/thanks/','Inquiry submitted','Contact form confirmation.', '<section class="wrap"><h1>Thank you.</h1><p>Your inquiry was submitted.</p><a href="/">Return home →</a></section>');
urls.push(base+'/briefing/');
page('/dashboard/','Private analytics','Owner access only.',`<section class="wrap"><strong>OWNER ACCESS</strong><h1>Site activity</h1><form id="login"><label>Dashboard key<input type="password" required autocomplete="off" id="key"></label><button class="btn">View live report</button></form><p id="status" role="status"></p><div id="report"></div></section><script src="/dashboard.js"></script>`);
urls.pop();
save('robots.txt','User-agent: *\nAllow: /\nSitemap: '+base+'/sitemap.xml\n');
save('sitemap.xml','<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+urls.map(u=>'<url><loc>'+u+'</loc></url>').join('')+'</urlset>');
