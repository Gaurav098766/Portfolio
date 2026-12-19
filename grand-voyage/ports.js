import {milestones} from './career.js'
export const email='gaurav1223344@gmail.com'
export const github='https://github.com/Gaurav098766'
export const linkedin='https://www.linkedin.com/in/gaurav-sharma-8a69b0212/'
export const ports=[
  {
    slug:'origin',name:'Origin Island',x:12,y:68,title:'Meet Gaurav',company:'Daman, India',stat:'3+ years',unit:'of hands-on engineering experience',
    summary:'I’m Gaurav Sharma, a backend and AI engineer. I build systems that turn marketing data into answers, reports and timely alerts.',
    detail:'While studying at PDEU, I built course registration APIs at AVIPL and cloud services at Minfy. At infoAnalytica, I scaled data extraction for Shopify and WooCommerce. Today I build AI and reporting systems at LayerFive.',
    tags:['Python','FastAPI','Django','AWS'],steps:milestones.map(([,org])=>org),
    notes:milestones.map(([date,,role,copy])=>date+' · '+role+'. '+copy.replace(/<\/?b>/g,''))
  },
  {
    slug:'automaton',name:'Automaton Island',x:32,y:58,title:'Marketing intelligence agent',company:'LayerFive',stat:'39+ tools',unit:'across 8 skills',
    problem:'A marketer asking “Did higher ad spend lead to more sales?” needed figures from separate ad, sales and visitor reports. Each follow-up meant lining up those numbers again.',
    built:'As the sole engineer on the project, I built a LangChain agent for 5+ clients. It switches skills as the conversation changes and picks tools from a registry. I used Pydantic to validate the text, charts, tables and actions that stream back over server-sent events.',
    more:'The eight skills cover questions about ad performance, sales, visitors and dashboards. For example, a conversation can move from comparing ad spend to checking orders. The tool registry lets the agent switch data sources without starting a new chat.',
    tags:['LangChain','Pydantic','SSE'],steps:['Ad spend','Sales trend','Conversion'],
    notes:['Advertising → Google Ads + Meta → $320 + $180 = $500 in spend.','Sales → compare two periods → $2,000 to $2,400, a 20% increase.','Visitors + sales → 60 orders across 2,000 sessions → 3% conversion.']
  },
  {
    slug:'signal',name:'Signal Island',x:45,y:55,title:'Notification platform',company:'LayerFive',stat:'5,000+',unit:'notifications for 93 client accounts',
    problem:'Seven product modules needed to send 35 types of alerts. Each alert had to reach the right people in the right account, through channels they had chosen.',
    built:'I built one dispatch API that checks account membership, role defaults and individual preferences. It generates self-hosted Novu workflows from PostgreSQL event definitions and logs every delivery. Scheduled announcements and daily AI recommendations use the same API.',
    more:'Users can choose in-app, email, Slack or direct messages and unsubscribe in one click. I also connected recommendations to a project management tool I built. Tasks can link to a campaign, ad set or individual ad, with custom fields, role-based visibility and a history of changes.',
    tags:['Novu','PostgreSQL','Python'],steps:['Event','Recipients','Delivery'],
    notes:['A product module supplies an account, an event type and the payload.','The dispatcher resolves account members, then applies role defaults and individual preferences.','The selected channels receive the event and each delivery is logged.']
  },
  {
    slug:'harbour',name:'Industrial Harbour',x:61,y:54,title:'Ad data ingestion',company:'LayerFive',stat:'5 integrations',unit:'serving 7 clients',
    problem:'Each ad platform needed its own custom code. Syncs running at the same time created a bottleneck, and conversions reported after the initial pull went missing.',
    built:'I replaced the custom pullers with a self-hosted Airbyte pipeline. I made connections configurable, staggered syncs and added a queue that lets interrupted jobs resume. Repeatable SQL updates recover late conversions without duplicating rows. Spend matched the old pipeline within about 1%.',
    more:'I set up OAuth connections for sources including Google Ads, Meta, Bing and GA4. I also built a separate server-side path for sending conversion events to Meta through Stape Signals Gateway.',
    tags:['Airbyte','SQL','OAuth'],steps:['Connect','Sync','Rebuild'],
    notes:['Connecting a client provisions the source and connection. Reconnecting reuses both, while disconnecting pauses the sync.','A poller tracks job status. A claim-and-release queue lets a worker resume after interruption.','Incremental windows revisit late conversions. Repeatable SQL upserts rebuild six reporting levels without duplicating rows.']
  },
  {
    slug:'clockwork',name:'Clockwork Kingdom',x:75,y:40,title:'Performance Reporting',company:'LayerFive',stat:'~500 metrics',unit:'from 9 data sources',
    problem:'Clients needed custom metrics across commerce, ad and analytics data. Averaging campaign returns gave the wrong overall return when campaigns had different budgets.',
    built:'I built a report builder for 12+ clients. My formula compiler generates SQL that recalculates ratios from group totals. Reports support custom dimensions, time zone comparisons and variance against plan. I also built the dashboard backend for seven widget types and per-user sharing.',
    more:'Users can define rules to group results and compare periods or years. They can arrange KPI cards, AI insights and top creatives on a dashboard, then choose who can see it.',
    tags:['SQL','GA4','Shopify'],steps:['Campaign A','Campaign B','Combined'],
    notes:['$300 revenue ÷ $100 ad spend = 3× return.','$400 revenue ÷ $200 ad spend = 2× return.','The compiler divides total revenue by total spend. $700 ÷ $300 = 2.33× return. Averaging the two ratios would give 2.5×.']
  },
  {
    slug:'library',name:'Sunken Library',x:52,y:34,title:'ImmunoRAG',company:'Open source',stat:'148 papers',unit:'on cancer immunotherapy',
    problem:'Finding papers on cancer immunotherapy is different from counting publications or tracing which drugs target which cells. Each question needs a different way to look up evidence.',
    built:'I built a LangGraph assistant that routes questions to literature search, SQL, a Neo4j graph or a live API. For papers, I combined vector and BM25 keyword rankings with reciprocal rank fusion. PostgreSQL filters the metadata, and Redis caches live results.',
    more:'The system runs on an 8 GB machine using only the CPU. I used BGE-small embeddings in Qdrant alongside BM25. A reader can filter by journal, publication year or section, or ask for FDA adverse event records.',
    tags:['LangGraph','Qdrant','Neo4j','Redis'],repo:'ImmunoRAG',steps:['Find papers','Count papers','Trace links','Live data'],
    notes:['A literature question runs hybrid search over the indexed papers and combines the two rankings.','A question about publication counts routes to a structured SQL query over metadata.','A relationship question follows Neo4j edges between drugs, targets and cell types.','A request for current drug-safety records routes to the live API tool and checks the cache first.']
  },
  {
    slug:'coral',name:'Coral Archives',x:34,y:36,title:'Reviewer matching',company:'Open source',stat:'Keyphrases',unit:'for manuscript review',
    problem:'An editor needs to find reviewers who know the specific subject of a submission. Comparing a new manuscript with every candidate’s publication history by hand takes time.',
    built:'I built a FastAPI service that extracts keyphrases from the manuscript and each reviewer’s published work. I used KeyBERT on titles and abstracts, then scored each pair of papers by dividing the number of shared phrases by the number of distinct phrases. I rank each reviewer by their mean score.',
    more:'The service stores manuscripts, reviewers and their publications in PostgreSQL. The example uses one publication per reviewer to show how the Jaccard score changes with the phrases in each paper.',
    tags:['FastAPI','KeyBERT','PostgreSQL'],repo:'manuscript',steps:['Manuscript','Reviewer A','Reviewer B'],
    notes:['Sample phrases extracted from a submission include “language models”, “retrieval” and “ranking”.','A paper on retrieval and ranking shares two of three distinct phrases. Its score is 2/3.','A paper on ranking and image classification shares one of four distinct phrases. Its score is 1/4, so reviewer A ranks higher.']
  },
  {
    slug:'forge',name:'Volcanic Forge',x:16,y:35,title:'Python at scale',company:'infoAnalytica',stat:'57% lower',unit:'WooCommerce EC2 costs',
    problem:'Shopify and WooCommerce extraction jobs spent much of their time waiting on network requests. The team also needed to see which scripts had run and check the quality of the data.',
    built:'At infoAnalytica, I combined multiprocessing and aiohttp for Shopify, cutting EC2 costs by 30%. For WooCommerce, asyncio and aiohttp cut EC2 costs by 57% and memory use by 83%. I built a Next.js monitoring dashboard with three-hour data refreshes and a file-based GPT-4o pipeline. Batch runs cost up to 50% less in tokens.',
    more:'I built a Chrome extension and FastAPI services with RabbitMQ for domain submissions. Celery and Redis ran Python and JavaScript jobs across 44 Django modules. I used Jenkins and Docker Compose for EC2 deployments and sent error alerts to Teams.',
    tags:['asyncio','aiohttp','Celery','Redis'],steps:['WooCommerce EC2','Memory','GPT-4o','Shopify EC2'],
    notes:['For every 100 units of WooCommerce EC2 cost, the new extractor used 43.','WooCommerce memory use fell from 100 to 17 units.','Batch inference reduced GPT-4o token costs by up to half compared with synchronous runs.','Shopify EC2 cost fell from 100 to 70 units with concurrent requests and multiprocessing.']
  },
  {
    slug:'citadel',name:'Sky Citadel',x:67,y:18,title:'Cloud services',company:'Minfy',stat:'20% better',unit:'MongoDB storage efficiency',
    problem:'The services needed to authenticate users and route real-time replies to the correct connection. When someone disconnected, the system had to remove their connection record.',
    built:'During my Minfy internship, I built a stateless TypeScript authentication service, deployed it in Docker on Amazon EKS and monitored it with Datadog. I built a WebSocket API with Lambda and DynamoDB to track connections and send replies. I also improved MongoDB storage efficiency by 20% through data model changes.',
    more:'API Gateway routes connection, message and disconnection events to Lambda. A connection ID in DynamoDB tells the handler where to send a reply. Removing the ID on disconnect keeps stale connections out of the table.',
    tags:['TypeScript','AWS','Docker','DynamoDB'],repo:'aws-websocket-API',steps:['Connect','Message','Disconnect'],
    notes:['A WebSocket connection gets an ID that a handler can store in DynamoDB.','A Lambda handler can use the connection ID to send a response to a connected client.','A disconnect handler removes the stale connection record.']
  },
  {
    slug:'treasure',name:'Treasure Island',x:87,y:19,title:'Get in touch',company:'Gaurav Sharma',stat:'Daman, India',unit:'Backend & AI engineer',
    summary:'Have an idea for a project, a role or a technical question? Send me a note. I’d love to hear what you’re building.',
    detail:'',tags:[],steps:[],notes:[]
  }
]
