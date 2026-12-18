export const groups=['Digital marketing','Design & video','Web & IT','AI & automation']
export const catalog=[]
let group=-1
function page(slug,title,icon,intro,deliverables,...steps){
 const chapters=steps.map(s=>{const [label,heading,copy,graphic,note]=s.split('|');if(!note)throw Error(s);return {label,heading,copy,graphic,note}})
 if(chapters.length!==4) throw Error(title)
 catalog.push({slug,title,icon,intro,group,deliverables:deliverables.split(' / '),chapters})
}
page('','Digital Marketing','target','We bring campaigns, design, websites and AI automation together to grow your business worldwide.','',
'Strategy|Start with a site visit|Imagine launching new homes in Ahmedabad. We work backwards from a booked visit to decide who the ad needs to reach and what buyers need to know.|pin|Ahmedabad, India',
'Creative|Show the right details|We pair a photo of the property with the location, starting price and floor plan. The ad takes interested buyers to a page where they can request a visit.|layout|Property campaign',
'Automation|Connect each enquiry|A short form asks about budget, home size and timing. We route each enquiry to the sales team and set a reminder for the next call.|flow|Enquiry received',
'Follow-up|Learn from visits|Your team confirms each appointment. We compare which ads brought buyers to the property and use those results to plan the next campaign.|calendar|Site visit booked')
group++
page('digital-marketing','Digital marketing','target','Bring search, social media, paid ads and email into one plan built around the customers you want to reach.','Channel strategy / Campaign creative / Conversion tracking / Performance reviews',
'Goals|Define a conversion|We agree on the action that matters to your business, such as a consultation request, a store visit or an online order.|target|Business objective',
'Audience|Choose the channels|We look at the phrases customers search for and the places they discover new brands. That tells us where to put your time and ad budget.|search|Channel selection',
'Launch|Connect the campaign|We build the ads, pages and messages around a single offer. We check the journey from the first click through to confirmation.|ad|Campaign launch',
'Review|Trace the results|We compare costs with enquiries, sales and feedback from your team. The next round focuses on the channels bringing in valuable customers.|chart|Performance review')
page('meta-ads','Meta Ads','ad','Run Facebook and Instagram ads that introduce your offer and give interested customers a simple way to enquire.','Campaign setup / Ad creative / Instant forms / Lead quality review',
'Brief|Choose the offer|We agree on what the customer gets, where you sell and what makes an enquiry worth a call.|target|Campaign brief',
'Creative|Test the opening|We create a still ad and a short video with different opening lines. Each gives people a clear reason to tap.|film|Facebook + Instagram',
'Setup|Check the form|We connect a short lead form or landing page, submit a test enquiry and check that your team receives the details.|form|Lead form test',
'Review|Listen to sales|We compare the ads by cost per qualified conversation and use your sales feedback to decide what to keep running.|chart|Lead quality')
page('google-ads','Google Ads','search','Reach people when they search for your services and track which searches lead to calls, bookings or sales.','Keyword plan / Search ads / Conversion setup / Search term review',
'Research|Find buying intent|We separate searches for advice from searches that suggest someone is ready to hire, visit or buy.|search|Keyword research',
'Copy|Match each search|We group related terms together and write an ad that answers the question behind each group.|ad|Search campaign',
'Tracking|Follow the click|We connect each ad to the most relevant page, then test the phone, form or checkout action you want to measure.|web|Conversion test',
'Review|Refine the spend|We review actual search terms, exclude irrelevant ones and adjust the budget around enquiries your team can use.|chart|Budget review')
page('seo','Search engine optimisation','search','Help customers find your business in organic search with useful pages, clear site structure and technical SEO.','Technical audit / Keyword mapping / On-page SEO / Search reporting',
'Audit|Check visibility|We review indexing, page speed and internal links to see what might be holding useful pages back.|web|Technical audit',
'Research|Map real questions|We pair the questions customers ask with the pages that can best answer them and flag gaps in your content.|search|Search intent',
'Content|Improve each page|We refine titles, headings and answers, then add links that help readers reach the next relevant service.|form|Page optimisation',
'Review|Track discovery|We check which queries bring visitors to your pages and which visits lead to enquiries. That guides the next set of edits.|chart|Search performance')
page('local-seo','Local SEO','pin','Make it easier for nearby customers to find your business, get directions and call the right location.','Local search audit / Business Profile updates / Location pages / Local performance review',
'Locations|Check the details|We confirm your real service areas, opening hours and contact information across your site and local listings.|pin|Location audit',
'Profile|Explain the business|We organise services, photos and customer information on your Google Business Profile using the details you approve.|form|Business profile',
'Pages|Answer local questions|We build useful location pages around access, directions, availability and the work you offer in each area.|web|Local pages',
'Review|Measure local interest|We review calls, direction requests and enquiries by location and update the information customers ask about most.|chart|Local enquiries')
page('social-media-marketing','Social media marketing','social','Give your brand a consistent voice across Instagram, Facebook and LinkedIn, from the first idea to the final post.','Content calendar / Social graphics / Captions and scheduling / Engagement review',
'Voice|Find your voice|We review your audience, existing posts and customer conversations to agree on a tone that fits the business.|social|Brand voice',
'Calendar|Plan the month|We schedule recurring themes, launches and seasonal moments so you can review a full month at once.|calendar|Content plan',
'Production|Make the posts|We turn each idea into a caption, carousel, graphic or short cut for its platform and share drafts for approval.|layout|Creative production',
'Review|Read the replies|We use saves, comments and direct enquiries to see what people want more of and plan the next calendar.|chart|Audience response')
page('lead-generation','Lead generation','target','Build a path from ad to enquiry with qualifying questions, reliable handovers and a clear follow-up plan.','Lead criteria / Ads and forms / CRM routing / Lead quality reports',
'Criteria|Define a fit|We ask your sales team which locations, budgets and timelines make an enquiry worth pursuing.|target|Lead criteria',
'Campaign|Set expectations|We make the main offer and any important conditions visible in the ad before someone opens the form.|ad|Offer and audience',
'Routing|Pass on the details|We test the qualifying questions and route complete responses to the person responsible for the next call.|flow|Sales handover',
'Feedback|Follow the outcome|We compare enquiries with conversations and appointments, then revise the ads and questions around genuine interest.|calendar|Appointment review')
page('real-estate-marketing','Real estate marketing','building','Turn project details into property ads, buyer enquiries and a follow-up process built around site visits.','Project positioning / Property creatives / Buyer qualification / Visit follow-up',
'Project|Study the property|We review the approved plans, location, pricing and possession date with your team. We pick the details a buyer needs first.|building|Project brief',
'Creative|Build a buyer story|We pair project imagery with a price, floor plan and location cue. Each version answers a different buyer question.|layout|Property ads',
'Enquiry|Ask about fit|A short form captures unit preference, budget and visit availability, then sends those answers to your sales team.|form|Buyer enquiry',
'Visits|Track appointments|We compare scheduled visits with attendance and use that feedback to refine the next round of ads.|calendar|Site visits')
page('content-marketing','Content marketing','form','Turn the questions your customers ask into articles, guides and campaign copy that help them decide.','Topic research / Editorial calendar / Articles and guides / Content updates',
'Questions|Collect real questions|We work through common sales conversations and search terms to find the topics that deserve a clear answer.|search|Topic research',
'Plan|Shape a series|We group related questions into a publishing plan, matching each article to a specific stage of the buying decision.|calendar|Editorial plan',
'Publish|Make it useful|We write, edit and lay out the piece with concrete examples from your business and a relevant next step.|form|Article draft',
'Refresh|Update what matters|We review readership, searches and enquiries to decide where a new example, clearer explanation or follow-up article would help.|chart|Content review')
page('email-marketing','Email marketing','mail','Stay in touch with subscribers through welcome sequences, newsletters and follow-ups timed to their interests.','Audience segments / Email templates / Automated sequences / Delivery and click review',
'List|Organise subscribers|We check which updates people signed up for and group subscribers around their interests and activity.|social|Subscriber groups',
'Sequence|Plan the messages|We decide when to welcome, educate or follow up and what should stop each email sequence.|flow|Email sequence',
'Design|Preview the email|We build a mobile-friendly template and test the subject, links and unsubscribe route before sending.|mail|Inbox preview',
'Review|Learn from clicks|We look at delivery, clicks, replies and opt-outs to improve the timing and relevance of future messages.|chart|Campaign review')
group++
page('graphic-design','Graphic design','pen','Create campaign visuals, social posts, brochures and print artwork that people can recognise as yours.','Creative direction / Concept options / Artwork revisions / Digital and print exports',
'Brief|Start with the format|We confirm where the design will appear, what the reader needs to notice and which brand assets are available.|layout|Creative brief',
'Concept|Set a direction|We explore composition, lettering and colour using one key piece so you can choose a direction before production.|pen|Design concept',
'Artwork|Build the variations|We apply your feedback, check the copy and adapt the artwork to the sizes your campaign needs.|layers|Artwork set',
'Delivery|Prepare the files|We check margins, legibility and image quality, then organise your print and screen exports by use.|folder|Final artwork')
page('branding','Brand identity','layers','Build a visual identity with a distinctive logo, typography, colours and practical guidance for everyday use.','Brand direction / Logo suite / Type and colour system / Brand guidelines',
'Discovery|Define the impression|We ask what a customer should remember, where the brand will appear and what makes your offer different.|target|Identity brief',
'Sketches|Explore the mark|We sketch several directions and test how each reads in one colour, at small sizes and beside your company name.|pen|Logo concepts',
'System|See it in context|We pair the chosen mark with type and colour, then apply it to real formats like a profile image or proposal.|layout|Brand applications',
'Handover|Make it repeatable|We deliver the approved logo variations, colour values and examples of how to use them consistently.|folder|Brand guide')
page('video-editing','Video editing','film','Shape raw footage into short reels, product films and campaign videos with a clear story, pace and sound.','Footage selection / Rough cut / Colour and audio edit / Platform exports',
'Footage|Choose the moments|We sort the footage by scene and pick the shots that communicate the idea in the first few seconds.|film|Selects',
'Story|Build a rough cut|We arrange the strongest moments, tighten pauses and share an early cut for feedback on the story.|layers|Edit timeline',
'Finishing|Polish sound and colour|We balance dialogue and music, match the colour between shots and time captions to the spoken words.|sound|Final mix',
'Export|Fit each screen|We reframe the edit for the chosen channels and check the final sound, captions and crop on each format.|phone|Delivery formats')
page('motion-graphics','Motion graphics','layers','Give logos, product features and explainers movement with custom animation made for your brand.','Storyboard / Style frames / Motion and timing / Final renders',
'Story|Map the sequence|We turn the message into a series of frames that each explain one part of the story.|form|Storyboard',
'Style|Approve a key frame|We compose the main visual using your typography, illustration and colours before adding movement.|pen|Style frame',
'Motion|Animate the details|We time the movement, transitions and sound accents so viewers can follow the message at a glance.|film|Animation pass',
'Delivery|Test the playback|We check looping, pacing and legibility at the intended sizes, then deliver the requested formats.|phone|Ready to play')
group++
page('website-development','Website development','web','Give visitors a fast, mobile-friendly website where they can understand your services, see your work and get in touch.','Site map / Responsive design / Development / Launch and handover',
'Structure|Plan the visitor journey|We map the pages your customers need and decide where each path should lead, from an initial search to a call or enquiry.|flow|Site map',
'Design|Preview the layout|We design the key pages for phones and larger screens so you can check the layout, copy and calls to action.|layout|Responsive design',
'Build|Connect the pages|We develop the site, add your content and link forms, booking tools or other features in the agreed scope.|code|Development',
'Launch|Run a final test|We check navigation, performance and enquiry delivery on common devices, then publish and show you how to manage updates.|web|Launch checklist')
page('ecommerce-development','E-commerce development','cart','Build a storefront where shoppers can find the right product, pay securely and follow their order.','Store design / Product catalogue / Checkout setup / Order flow testing',
'Catalogue|Organise products|We group products, variants and delivery options so shoppers can browse and narrow down what they want.|layers|Product catalogue',
'Storefront|Show the essentials|We design product pages around photos, pricing, availability and the questions shoppers ask before adding to cart.|layout|Product detail',
'Checkout|Connect the order|We configure your chosen payment and shipping services and set up order confirmations for both customer and team.|cart|Checkout',
'Testing|Place a test order|We run through purchase, confirmation, fulfilment and cancellation in test mode before launch.|form|Order test')
page('landing-pages','Landing pages','layout','Give a campaign one focused page that answers the visitor’s questions and makes it easy to book, call or enquire.','Offer and copy / Page design / Lead form / Conversion tracking',
'Offer|Match the ad|We make sure the first headline on the page delivers on the promise that brought the visitor there.|ad|Offer alignment',
'Layout|Answer objections|We arrange the main benefits, relevant examples and frequently asked questions around one clear action.|layout|Page layout',
'Forms|Remove friction|We keep the form short, explain what happens after submission and test each step on a phone.|phone|Mobile form',
'Tracking|Test the journey|We send a sample lead from the campaign page and confirm that the enquiry and tracking event arrive correctly.|chart|Conversion test')
page('app-development','Mobile app development','phone','Take a mobile app from a first sketch to working screens, tested user journeys and a release plan.','Product scope / Interactive prototype / App development / Release preparation',
'Scope|Choose the first task|We define who will use the app and the one job the first release needs to do well.|target|Product scope',
'Prototype|Try the flow|We connect the key screens in a prototype so you can check how users move from opening the app to completing the task.|phone|App prototype',
'Build|Add working features|We develop the core screens and connect sign-in, data and integrations according to the agreed scope.|code|Working build',
'Release|Prepare for users|We test on the target devices, resolve issues and prepare release materials for the agreed distribution channels.|form|Release review')
page('software-development','Custom software','code','Replace manual handoffs with internal tools, dashboards and business software built around your workflow.','Workflow analysis / Interface design / Development and integrations / Team onboarding',
'Workflow|Find the delays|We follow a real request through the team and note where information gets lost, copied or left waiting.|flow|Workflow review',
'Prototype|Design the workspace|We sketch what each person needs to see, which actions they can take and what a completed task looks like.|layout|Workspace design',
'Build|Connect the data|We develop the agreed features and connect your existing tools so updates reach the right people.|code|Integration build',
'Rollout|Run a pilot|We try the workflow with a small team, fix the points of friction and hand over clear instructions.|social|Team handover')
page('cybersecurity','Cybersecurity','shield','Review account access, backup practices and day-to-day security across your business systems.','Access review / Configuration assessment / Prioritised improvements / Recovery guidance',
'Scope|Agree on boundaries|We list the accounts, devices and systems you own and confirm what your team has authorised us to review.|form|Approved scope',
'Review|Check everyday controls|We review how accounts are managed, where updates are outstanding and how backups are handled.|shield|Security review',
'Action|Prioritise improvements|We document the most important gaps, agree on owners and help your team apply approved changes.|layers|Action plan',
'Handover|Practise recovery|We review the updated settings with you and walk through who to contact and what to restore if work is interrupted.|folder|Recovery plan')
page('cloud-it-support','Cloud & IT support','cloud','Keep your team’s work tools, shared files and cloud accounts organised with practical IT support.','System inventory / Cloud setup / Account administration / Support documentation',
'Inventory|Map your setup|We record the tools, account owners and devices your team relies on and identify recurring support issues.|layers|System inventory',
'Plan|Choose the changes|We agree on user roles, file access, storage needs and a schedule that fits your working hours.|calendar|Change plan',
'Setup|Configure the tools|We apply the approved changes and test access, syncing and backups with a small set of users.|cloud|Cloud setup',
'Support|Document the routine|We walk the team through common tasks, new starter access and the process for requesting help.|form|Support guide')
group++
page('ai-automation','AI automation','flow','Automate repetitive tasks such as sorting enquiries, summarising messages and preparing follow-ups for review.','Process mapping / Workflow setup / Human approval steps / Monitoring and handover',
'Process|Choose a repeat task|We follow one manual job, such as sorting incoming leads, and identify the rules your team already uses.|form|Incoming request',
'Workflow|Connect your tools|We link the form, inbox and CRM so a new enquiry can trigger a summary and a suggested next step.|flow|Workflow connected',
'Testing|Plan for exceptions|We test missing details and unusual requests. Anything uncertain goes to a person for review.|social|Human review',
'Rollout|Start with a pilot|We run a limited batch with your team, review the results together and document how to pause or adjust the workflow.|chart|Pilot review')
page('ai-agents','AI agents','orbit','Create a task-focused assistant that can consult approved information, draft responses and hand decisions to your team.','Task definition / Knowledge setup / Tool connections / Evaluation and handoff',
'Role|Give it one job|We define the task and what needs human approval. A sales assistant, for example, can prepare a reply while your team decides what to send.|target|Role and limits',
'Knowledge|Choose trusted sources|We connect the approved service information, product notes and policies the assistant can use to answer questions.|folder|Approved sources',
'Actions|Test the actions|We check examples such as looking up a product and drafting a follow-up. Missing information should lead to a question or handover.|flow|Action testing',
'Review|Keep people involved|We review sample conversations with your team and refine the instructions, escalation rules and access permissions.|social|Team oversight')
page('ai-chatbots','AI chatbots','social','Answer routine enquiries, collect useful details and hand complex conversations to a person on your team.','Conversation design / FAQ knowledge base / Chat integration / Human handover',
'Questions|Gather common queries|We collect the questions people ask before buying, including pricing, availability and how to book.|search|FAQ library',
'Dialogue|Write the conversation|We design short replies, helpful clarifying questions and a direct route to a member of your team.|social|Chat flow',
'Connect|Send the right details|We connect the chosen chat channel to your enquiry process and test what information reaches the team.|flow|Lead transfer',
'Review|Check real scenarios|We test unclear messages and requests outside the available information, then refine the handover rules.|form|Conversation review')
page('ai-integration','AI integration','code','Add a useful AI feature to an existing website or business tool, from document search to draft summaries.','Use case review / Prototype / Application integration / Quality checks',
'Use case|Define a useful result|We identify a task inside your current software and agree on examples of a useful, accurate response.|target|Use case',
'Prototype|Try representative inputs|We build a small prototype with approved sample data and compare the output with examples from your team.|layers|Feature prototype',
'Integration|Fit the workflow|We connect the feature to the existing interface, control what it can access and give users a way to correct the result.|code|Application integration',
'Quality|Review limits and costs|We test edge cases, response times and usage costs before agreeing how the feature will be monitored.|chart|Quality review')
page('crm-automation','CRM automation','flow','Keep enquiries moving from first contact to follow-up with lead assignment, reminders and clear status updates.','Pipeline design / Lead routing / Follow-up reminders / Reporting setup',
'Pipeline|Map each stage|We agree on what a new, contacted, qualified or closed lead means to your team and who owns each stage.|layers|Sales pipeline',
'Capture|Connect lead sources|We bring fields from forms and campaign tools into the right place in your CRM and check for duplicate records.|form|Lead capture',
'Routing|Set the next action|We assign each lead using your rules and schedule reminders when the next conversation is due.|calendar|Follow-up reminder',
'Review|Check for delays|We test the pipeline end to end and create a view of outstanding enquiries so the team can spot missed follow-ups.|chart|Pipeline report')

const planetMeta = {
  '':                       { orbit: 0, label: 'Core Sun',         tint: '#FF7714', ring: false, style: 'sun',        tagline: 'Strategy, creative, web & AI in one orbit.' },
  'digital-marketing':      { orbit: 1, label: 'Orbit 01 · Core',  tint: '#FF7714', ring: true,  style: 'funnel',     tagline: 'Ad impression to qualified conversion.' },
  'meta-ads':               { orbit: 1, label: 'Orbit 01 · Paid',  tint: '#FF8C36', ring: false, style: 'meta',       tagline: 'Reel creative, audience lock & instant leads.' },
  'google-ads':             { orbit: 1, label: 'Orbit 01 · Paid',  tint: '#FFA057', ring: false, style: 'gads',       tagline: 'High-intent search capture & conversion trace.' },
  'seo':                    { orbit: 1, label: 'Orbit 01 · Organic', tint: '#FFFFFF', ring: true, style: 'seo',       tagline: 'Technical crawl, search intent & ranking climb.' },
  'local-seo':              { orbit: 1, label: 'Orbit 01 · Local', tint: '#FF7714', ring: false, style: 'localseo',   tagline: 'Ahmedabad & worldwide local discovery pins.' },
  'social-media-marketing': { orbit: 1, label: 'Orbit 01 · Brand', tint: '#E5E5E7', ring: false, style: 'social',     tagline: 'Consistent voice & monthly content calendar.' },
  'lead-generation':        { orbit: 1, label: 'Orbit 01 · Growth',tint: '#FF7714', ring: true,  style: 'leads',      tagline: 'Qualified enquiries routed to booked calls.' },
  'real-estate-marketing':  { orbit: 1, label: 'Orbit 01 · Sector',tint: '#FF9442', ring: false, style: 'realestate', tagline: 'Property stories built around site visits.' },
  'content-marketing':      { orbit: 1, label: 'Orbit 01 · Content',tint:'#D4D4D8', ring: false, style: 'content',    tagline: 'Customer questions turned into buyer guides.' },
  'email-marketing':        { orbit: 1, label: 'Orbit 01 · CRM',   tint: '#B8B8C2', ring: false, style: 'email',      tagline: 'Segmented sequences timed to buyer signals.' },
  'graphic-design':         { orbit: 2, label: 'Orbit 02 · Craft', tint: '#FF7714', ring: true,  style: 'graphic',    tagline: 'Vector geometry, type craft & print systems.' },
  'branding':               { orbit: 2, label: 'Orbit 02 · Craft', tint: '#FFFFFF', ring: true,  style: 'brand',      tagline: 'Distinctive marks, typography & visual rules.' },
  'video-editing':          { orbit: 2, label: 'Orbit 02 · Motion',tint: '#FF8A2B', ring: false, style: 'video',      tagline: 'Multi-track pacing, colour grade & sound mix.' },
  'motion-graphics':        { orbit: 2, label: 'Orbit 02 · Motion',tint: '#E4E4E7', ring: true,  style: 'motion',     tagline: 'Keyframe physics & kinetic brand storytelling.' },
  'website-development':    { orbit: 3, label: 'Orbit 03 · Build', tint: '#FFFFFF', ring: true,  style: 'webdev',     tagline: '3D responsive craft from wireframe to launch.' },
  'ecommerce-development':  { orbit: 3, label: 'Orbit 03 · Store', tint: '#FF7714', ring: false, style: 'ecom',       tagline: 'Catalogues, carts & friction-free checkouts.' },
  'landing-pages':          { orbit: 3, label: 'Orbit 03 · Funnel',tint: '#D4D4D8', ring: false, style: 'landing',    tagline: 'Focused pages engineered around one action.' },
  'app-development':        { orbit: 3, label: 'Orbit 03 · Mobile',tint: '#FF9442', ring: true,  style: 'appdev',     tagline: 'Interactive prototypes to release-ready apps.' },
  'software-development':   { orbit: 3, label: 'Orbit 03 · Systems',tint:'#A1A1AA', ring: false, style: 'software',  tagline: 'Custom workflows & internal data dashboards.' },
  'cybersecurity':          { orbit: 3, label: 'Orbit 03 · Shield',tint: '#FF7714', ring: true,  style: 'cyber',      tagline: 'Defensive shields, access control & recovery.' },
  'cloud-it-support':       { orbit: 3, label: 'Orbit 03 · Cloud', tint: '#D4D4D8', ring: false, style: 'cloud',      tagline: 'Organised accounts, syncing & cloud backup.' },
  'ai-automation':          { orbit: 4, label: 'Orbit 04 · AI',    tint: '#FF7714', ring: true,  style: 'aiauto',     tagline: 'Connected workflows with human checkpoints.' },
  'ai-agents':              { orbit: 4, label: 'Orbit 04 · AI',    tint: '#FFFFFF', ring: true,  style: 'aiagent',    tagline: 'Reasoning assistants with human approval.' },
  'ai-chatbots':            { orbit: 4, label: 'Orbit 04 · AI',    tint: '#FF8C36', ring: false, style: 'aichat',     tagline: 'Instant triage with smooth human handover.' },
  'ai-integration':         { orbit: 4, label: 'Orbit 04 · AI',    tint: '#D4D4D8', ring: false, style: 'aiint',      tagline: 'Embedded AI intelligence in existing tools.' },
  'crm-automation':         { orbit: 4, label: 'Orbit 04 · AI',    tint: '#FF7714', ring: true,  style: 'crm',        tagline: 'Pipeline stages, routing & timely follow-up.' }
}

for (const item of catalog) {
  Object.assign(item, planetMeta[item.slug] || { orbit: 1, label: 'Service', tint: '#FF7714', ring: false, style: 'funnel', tagline: item.intro })
}
