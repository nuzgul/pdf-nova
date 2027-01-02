import type { SampleSet } from '../templates';

/**
 * Ready-made sample content of the 48 Create PDF templates (English). Every person, company, address and number is
 * fictional (example.com mail, 555-01xx phone numbers). Body syntax: see `contentHint` in the create messages.
 */
const samples: SampleSet = {
  'letter-classic': {
    title: 'Jordan Ellis',
    subtitle: 'jordan.ellis@example.com | +1 555 0142 | Riverton, OR',
    body: `14 March 2026

Hiring Team
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Dear Hiring Team,

I am writing to apply for the Data Analyst position advertised on your careers page. With three years of experience turning raw operational data into clear, decision-ready reports, I would welcome the chance to join Brightline's analytics team.

In my current role at Coastal Freight Co., I built a weekly performance dashboard that cut reporting time by 40% and helped regional managers spot delivery delays two days earlier. I work comfortably with SQL, Python and modern BI tools, and I enjoy explaining findings to people who do not live in spreadsheets.

What draws me to Brightline is your focus on practical, measurable results for small businesses. I would bring the same care for accuracy and clarity to your clients.

Thank you for considering my application. I would be glad to discuss how my experience could support your team.

Sincerely,`,
  },
  'letter-business': {
    title: 'Morgan Avery',
    subtitle: 'Harbor & Pine Interiors | 48 Market Street, Lakeview | hello@example.com | +1 555 0178',
    body: `2 April 2026

Ms. Dana Whitfield
Purchasing Manager
Oakline Furniture Supply
75 Industrial Way
Lakeview, CA 90000

Subject: Confirmation of our supply agreement

Dear Ms. Whitfield,

Thank you for meeting with our team last week. I am pleased to confirm that Harbor & Pine Interiors will move forward with Oakline as our preferred supplier of solid-wood furniture from 1 May 2026.

As discussed, the agreement covers:
- Quarterly orders of at least 60 pieces from your Heritage and Linea collections
- Delivery within 21 days of each purchase order, including assembly on site
- A 12% trade discount and payment terms of 30 days from invoice

Our operations lead, Chris Patel, will send the first purchase order and the delivery schedule by 20 April. Please let me know if any detail needs adjusting before we sign the final contract.

We look forward to a long and successful partnership.

Kind regards,`,
  },
  'letter-minimal': {
    title: 'Sam Rivera',
    subtitle: 'sam.rivera@example.com | +1 555 0123',
    body: `9 May 2026

Dear Ms. Okafor,

Thank you for taking the time to meet with me yesterday about the Customer Success Manager role. I enjoyed learning how your team supports new clients during their first ninety days, and our conversation about onboarding playbooks gave me plenty to think about.

I am even more enthusiastic about the role after our discussion. My experience leading a team of four support specialists, and raising our satisfaction score from 82% to 94%, fits closely with the goals you described.

Please do not hesitate to contact me if you need any further information. I look forward to hearing from you.

With thanks,`,
  },
  'letter-complaint': {
    title: 'Taylor Brooks',
    subtitle: '16 Cedar Court, Lakeview, CA 90000 | taylor.brooks@example.com | +1 555 0131',
    body: `22 April 2026

Customer Relations
Oakline Home Store
75 Industrial Way
Lakeview, CA 90000

> Re: Order 48213 of 3 April 2026 – damaged dining table

Dear Customer Relations Team,

I am writing about the oak dining table (model Linea 180) delivered to my home on 18 April. When the delivery team unpacked it, we found a deep crack across the tabletop and a loose rear leg. I took photos at the time and the driver noted the damage on the delivery slip.

I paid $1,240.00 for this table and expected it to arrive in perfect condition. I would therefore ask you to either:
1. Replace the table with an undamaged one within 14 days, or
2. Refund the full purchase price, including the $60.00 delivery fee.

I have attached copies of my receipt, the delivery slip and the photos. Please reply by 6 May 2026 so we can resolve this quickly.

Yours faithfully,`,
  },
  'letter-resignation': {
    title: 'Casey Morgan',
    subtitle: 'casey.morgan@example.com | +1 555 0119',
    body: `30 June 2026

Mr. Daniel Reyes
Head of Marketing
Brightline Analytics
200 Harbor Road
Riverton, OR 97000

Dear Daniel,

Please accept this letter as formal notice of my resignation from my position as Marketing Coordinator. In line with my four-week notice period, my last working day will be 28 July 2026.

I am grateful for the opportunities I have had over the past three years, especially the chance to lead our first product launch campaign and to mentor two new team members.

To make the transition as smooth as possible, I will document my current projects, hand over the campaign calendar and help train my replacement during the coming weeks.

Thank you again for your support and guidance. I wish you and the team continued success.

Best regards,`,
  },
  'letter-executive': {
    title: 'Elena Marsh',
    subtitle:
      'Marsh & Cole Advisory | 1 Example Plaza, Suite 400, Lakeview | elena.marsh@example.com | +1 555 0190',
    body: `6 May 2026

Mr. Victor Lang
Chief Executive Officer
Fieldstone Logistics Ltd.
9 Example Road
Lakeview, CA 90000

Dear Mr. Lang,

Thank you for inviting Marsh & Cole Advisory to support Fieldstone's growth plans. Following our discussions with your leadership team, I am pleased to present our proposal for a twelve-week operational review.

Our engagement would focus on three outcomes:
- A clear map of your warehouse and dispatch costs, by region and by client
- A prioritised plan to reduce delivery times by at least 15%
- A dashboard your managers can use every week, built on your existing data

> Investment: $48,000 in three monthly instalments, with a 10% fee reduction if the agreed savings are not reached within six months.

Our team of three senior consultants can start on 1 June 2026. I would be delighted to walk you through the detailed plan at your convenience.

With kind regards,`,
  },
  'letter-recommendation': {
    title: 'Adrian Whitlock',
    subtitle: 'Professor of Economics | Westbrook University | a.whitlock@example.com | +1 555 0104',
    body: `12 January 2026

Admissions Committee
Graduate School of Public Policy
Northfield Institute

Dear Members of the Committee,

It is my pleasure to recommend Mia Laurent for your Master's programme in Public Policy. I have known Mia for three years, first as a student in my Development Economics seminar and later as my research assistant.

Mia stands out for her curiosity and her discipline. For our study of microfinance in rural communities, she cleaned and analysed a dataset of more than 9,000 household surveys, and her careful checks uncovered a sampling error that the rest of the team had missed. Her final thesis on access to credit for small farmers received the highest grade in her year.

Beyond her academic ability, Mia is generous with her time. She organised a weekly study group for first-year students and represented her classmates on the faculty council.

I recommend Mia without reservation. She will be an outstanding member of your programme, and I would be happy to answer any questions you may have.

Yours sincerely,`,
  },
  'letter-sidebar': {
    title: 'Riley Chen',
    subtitle: 'Brand Designer | riley.chen@example.com | +1 555 0165 | portfolio.example.com | Portland, OR',
    body: `# Highlights
- 7 years in brand design
- 40+ identities launched
- Figma, Adobe CC, Webflow

# Languages
- English [100%]
- Spanish [70%]
---
18 May 2026

Creative Director
Studio North
140 River Street
Portland, OR 97000

Dear Creative Director,

I was excited to see that Studio North is looking for a Senior Brand Designer. Your recent identity for the Riverside Food Market, with its hand-drawn lettering and warm palette, is exactly the kind of work I love to create.

For the past seven years I have designed brand identities for independent shops, restaurants and young technology companies. At Harbor & Pine Digital I led the rebrand of a regional bakery chain, from first sketches to packaging and signage, which helped raise their online sales by 35% in one year.

I enjoy working closely with clients, presenting ideas clearly and turning feedback into stronger concepts. I would love to bring that energy to your team.

You can see a selection of my work at portfolio.example.com. Thank you for your time and consideration.

Warm regards,`,
  },
  'letter-notice': {
    title: 'Jamie Fowler',
    subtitle:
      'Property Manager, Oakridge Residences | 75 Example Avenue, Lakeview | rentals@example.com | +1 555 0110',
    body: `1 April 2026

Ms. Hannah Lee
Apartment 4B, Oakridge Residences
75 Example Avenue
Lakeview, CA 90000

# Lease renewal and rent adjustment

Dear Ms. Lee,

Your current lease for Apartment 4B ends on 30 June 2026. We are happy to offer you a renewal for a further twelve months, from 1 July 2026 to 30 June 2027, on the following terms:

| Item | Current | From 1 July 2026 |
| Monthly rent | $1,450.00 | $1,495.00 |
| Parking space | $60.00 | $60.00 |
| Total per month | $1,510.00 | $1,555.00 |

The adjustment reflects increased building insurance and maintenance costs. All other terms of your lease remain unchanged.

> Please confirm your renewal by signing and returning the enclosed agreement by 31 May 2026.

If you have any questions, or if you plan to move out, please contact our office. Thank you for being a valued resident of Oakridge.

Sincerely,`,
  },
  'letter-pitch': {
    title: 'Noa Bennett',
    subtitle: 'Independent Photographer | noa@example.com | +1 555 0137 | noabennett.example.com',
    body: `3 March 2026

Ms. Lucia Romero
Founder, Oakridge Coffee Roasters
310 Market Street
Lakeview, CA 90000

# Let's tell your coffee story

Dear Lucia,

I have been a regular at your Market Street café for two years, and every visit reminds me how much care goes into each cup. I would love to help you share that story with the people who have not discovered you yet.

I am a food and lifestyle photographer, and I would like to propose a spring photo series for your new website and social channels:
- 40 edited photos of your team, your roasting process and your signature drinks
- 6 short vertical videos ready for Instagram and TikTok
- One half-day shoot at the café, planned around your quiet hours

> Introductory offer: $1,200 for the full series, with all photos licensed for your own marketing for two years.

I would be happy to show you my recent work for local bakeries and restaurants over a coffee next week.

All the best,`,
  },
  'letter-legal': {
    title: 'Chris Donovan',
    subtitle:
      'Operations Manager, Fieldstone Logistics Ltd. | 9 Example Road, Lakeview | legal@example.com | +1 555 0188',
    body: `15 September 2026

Brightwater Cleaning Services
Accounts Department
48 Example Street
Lakeview, CA 90000

# Notice of termination of service agreement

Dear Sir or Madam,

We refer to the office cleaning agreement between Fieldstone Logistics Ltd. and Brightwater Cleaning Services dated 1 February 2024 (the "Agreement").

In accordance with clause 11.2 of the Agreement, we hereby give you notice that we are terminating the Agreement.

> Effective date of termination: 31 October 2026. The notice period of 45 days required by the Agreement is respected.

Until the effective date, we ask that you:
1. Continue to provide the services in full, as set out in Schedule A
2. Return all access cards and keys to our reception by 31 October 2026
3. Send your final invoice no later than 15 November 2026

Please confirm receipt of this notice in writing. We thank you for your services over the past two years.

Yours faithfully,`,
  },
  'letter-gratitude': {
    title: 'Isabel Moreau',
    subtitle: 'Founder, Atelier Lumen | hello@example.com | +1 555 0156 | Lakeview',
    body: `20 December 2026

Mr. and Mrs. Hartley
22 Willow Lane
Lakeview, CA 90000

Dear Emma and Thomas,

As this year comes to a close, I wanted to thank you personally for trusting Atelier Lumen with the renovation of your home.

From our first walk-through in February to the final styling day in October, it was a pleasure to work with you. Your openness to new ideas, from the deep green kitchen to the reading corner under the stairs, made this one of our favourite projects of the year.

Please find enclosed a small gift for your new living room, along with the care guide for your oak floors and linen curtains.

If there is ever anything we can help with, we will always be happy to hear from you. Wishing you a warm and joyful holiday season in your new home.

With heartfelt thanks,`,
  },

  'resume-classic': {
    title: 'Daniel Price',
    subtitle: 'Financial Analyst | daniel.price@example.com | +1 555 0147 | Chicago, IL',
    body: `# Profile
Detail-oriented financial analyst with five years of experience in budgeting, forecasting and variance analysis for mid-sized manufacturing companies. Known for clear reporting and a reliable month-end close.

# Experience
## Senior Financial Analyst, Granite Ridge Manufacturing | 2022 – Present
- Own the $48M annual budget of four plants and present monthly variance reports to the CFO
- Rebuilt the forecasting model, cutting forecast error from 9% to 4%
- Automated 30 recurring reports with Power BI and SQL, saving 20 hours a month
## Financial Analyst, Alder & Finch Consulting | 2019 – 2022
- Built financial models for 15+ client projects in retail and logistics
- Supported due diligence for two acquisitions worth $120M in total

# Education
## B.Sc. Finance, Westbrook University | 2015 – 2019
Graduated with honours; president of the Investment Club.

# Skills
Financial modelling · Forecasting · Excel (advanced) · Power BI · SQL · SAP · IFRS

# Certifications
CFA Level II candidate · Financial Modeling & Valuation Analyst (FMVA)`,
  },
  'resume-modern': {
    title: 'Priya Nair',
    subtitle: 'Software Engineer | priya.nair@example.com | +1 555 0128 | github.com/example | Austin, TX',
    body: `# Summary
Full-stack software engineer with four years of experience building fast, accessible web applications with TypeScript, React and Node.js. Enjoys clean architecture, good tests and shipping small improvements every week.

# Experience
## Software Engineer, Lumen Works | 2023 – Present
- Rebuilt the customer dashboard in React and TypeScript, improving load time by 45%
- Designed a REST and webhook API used by 300+ partner integrations
- Introduced end-to-end tests with Playwright, reducing production bugs by a third
## Junior Developer, Brightline Analytics | 2021 – 2023
- Developed internal tools for data import and reporting with Node.js and PostgreSQL
- Mentored two interns and wrote the team's onboarding guide

# Projects
## Open-source contributor, Example UI Kit | 2022 – Present
Maintainer of the date picker and table components (1,200+ stars).

# Skills
- Languages: TypeScript, JavaScript, Python, SQL
- Frameworks: React, Next.js, Node.js, Express
- Tools: PostgreSQL, Docker, AWS, GitHub Actions, Playwright

# Education
## B.Sc. Computer Science, Westbrook University | 2017 – 2021`,
  },
  'resume-graduate': {
    title: 'Lena Fischer',
    subtitle: 'Environmental Science Graduate | lena.fischer@example.com | +1 555 0151 | Seattle, WA',
    body: `# Skills
- Data analysis [85%]
- GIS mapping [75%]
- Field research [80%]
- Report writing [90%]

# Languages
- English (native)
- German (fluent)
- French (basic)

# Interests
Hiking, wildlife photography, volunteering at the city community garden.
---
# Profile
Motivated environmental science graduate with hands-on field research experience and strong data skills. Looking for an entry-level role in sustainability consulting or environmental monitoring.

# Education
## B.Sc. Environmental Science, Westbrook University | 2022 – 2026
- Thesis: "Urban tree cover and summer temperatures in Seattle neighbourhoods" (grade A)
- Relevant courses: Ecology, Statistics, GIS, Environmental Policy

# Experience
## Research Intern, Green Valley Conservation Trust | Summer 2025
- Collected and analysed water quality samples from 12 river sites
- Created maps in QGIS for the trust's annual report
## Student Ambassador, Westbrook University | 2023 – 2025
- Led campus tours for prospective students and their families

# Projects
## Campus Waste Audit | 2024
Coordinated a team of 8 students; our recommendations reduced landfill waste by 18%.`,
  },
  'resume-sales': {
    title: 'Marcus Reed',
    subtitle: 'Sales Manager | marcus.reed@example.com | +1 555 0170 | Denver, CO',
    body: `# Profile
Results-driven sales manager with eight years of B2B experience in software and office equipment. Builds motivated teams, clear pipelines and long-term client relationships.

# Key achievements
- Grew regional revenue from $3.2M to $5.1M in two years
- Ranked top regional manager three quarters in a row
- Cut average sales cycle from 74 to 51 days with a new qualification process

# Experience
## Regional Sales Manager, Oakline Office Systems | 2021 – Present
- Lead a team of 9 account executives covering five states
- Introduced weekly pipeline reviews and a shared CRM dashboard
- Negotiated framework agreements with 12 enterprise clients
## Senior Account Executive, Brightline Software | 2017 – 2021
- Exceeded annual quota every year, reaching 132% in 2020
- Opened 40 new accounts in the education and healthcare sectors

# Education
## B.A. Business Administration, Northfield University | 2013 – 2017

# Skills
Team leadership · Negotiation · Salesforce · Forecasting · Key account management · Public speaking`,
  },
  'resume-nurse': {
    title: 'Grace Thompson, RN',
    subtitle: 'Registered Nurse | grace.thompson@example.com | +1 555 0115 | Portland, OR',
    body: `# Profile
Compassionate registered nurse with six years of experience in emergency and medical-surgical care. Calm under pressure, attentive to detail and committed to patient education and safety.

# Experience
## Emergency Department Nurse, Riverside General Hospital | 2022 – Present
- Triage and treat 25–30 patients per shift in a 40-bed emergency department
- Precept new graduate nurses and lead monthly sepsis training sessions
- Helped reduce average door-to-doctor time by 18 minutes
## Medical-Surgical Nurse, Lakeview Community Hospital | 2020 – 2022
- Cared for up to 6 post-operative patients per shift
- Updated the unit's patient discharge leaflets in plain language

# Education
## Bachelor of Science in Nursing, Westbrook University | 2016 – 2020

# Licenses and certifications
- Registered Nurse, State of Oregon (licence no. RN-000000)
- Basic Life Support (BLS) and Advanced Cardiac Life Support (ACLS)
- Trauma Nursing Core Course (TNCC)

# Skills
Patient assessment · IV therapy · Wound care · Electronic health records · Patient education`,
  },
  'resume-executive': {
    title: 'Victoria Hayes',
    subtitle:
      'Operations Director | victoria.hayes@example.com | +1 555 0193 | linkedin.com/in/example | Boston, MA',
    body: `# Expertise
- Operations strategy [95%]
- Supply chain [90%]
- P&L management [85%]
- Change leadership [90%]

# Languages
- English [100%]
- French [70%]

# Education
MBA, Northfield Business School
B.Sc. Industrial Engineering, Westbrook University
---
# Profile
Operations executive with 15 years of experience leading distribution and manufacturing networks. Turns complex operations into simple, measurable systems and builds teams that keep improving them.

# Experience
## Director of Operations, Fieldstone Logistics | 2020 – Present
- Lead 6 distribution centres, 850 employees and a $210M operating budget
- Cut cost per order by 22% through network redesign and automation
- Launched a safety programme that halved lost-time incidents in two years
## Head of Supply Chain, Granite Ridge Manufacturing | 2015 – 2020
- Consolidated 40 suppliers into 12 strategic partners, saving $6.5M a year
- Introduced sales and operations planning across four plants
## Operations Manager, Oakline Office Systems | 2011 – 2015
- Managed the central warehouse and a fleet of 30 vehicles

# Board and recognition
- Board member, Regional Logistics Association (2022 – Present)
- "Operations Leader of the Year", Example Supply Chain Awards 2024`,
  },
  'resume-designer': {
    title: 'Ava Lindqvist',
    subtitle: 'Product Designer | ava.lindqvist@example.com | +1 555 0162 | ava.example.com',
    body: `# Skills
- UX research [90%]
- Interaction design [100%]
- Visual design [80%]
- Prototyping [90%]
- Design systems [80%]

# Tools
Figma, FigJam, Framer, Adobe Illustrator, Maze, Notion

# Languages
- English [100%]
- Swedish [100%]
- German [60%]
---
# About me
Product designer with six years of experience creating calm, accessible apps for finance and health. I like to start with real users, test early and keep designs simple enough to build quickly.

# Experience
## Senior Product Designer, Lumen Health | 2023 – Present
- Redesigned the appointment booking flow, raising completion from 61% to 84%
- Built the company design system with 120 components used by 4 product teams
## Product Designer, Brightline Banking | 2020 – 2023
- Designed the budgeting feature used by 250,000 monthly active users
- Ran 40+ usability tests and shared insights in monthly reviews

# Selected projects
## Calm Money app | 2024
A personal finance app for first-time savers; featured in the Example Design Awards.
## Clinic check-in kiosk | 2023
Touch-screen check-in for 30 clinics, designed with elderly patients in mind.

# Education
## B.A. Interaction Design, Northfield School of Design | 2014 – 2018`,
  },
  'resume-tech': {
    title: 'Omar Haddad',
    subtitle:
      'Engineering Lead, Data Platforms | omar.haddad@example.com | +1 555 0179 | github.com/example | Toronto',
    body: `# Impact
! 12 | engineers led across two teams
! 99.95% | platform uptime in 2025
! -40% | cloud costs in one year

# Skills
- Python [95%]
- SQL and dbt [90%]
- Kafka and Spark [85%]
- AWS and Terraform [80%]

# Certifications
- AWS Solutions Architect
- Kubernetes Administrator
---
# Profile
Engineering lead with nine years of experience building reliable data platforms. Combines hands-on architecture work with coaching engineers and turning business questions into robust pipelines.

# Experience
## Engineering Lead, Brightline Analytics | 2022 – Present
- Lead two teams building the real-time analytics platform behind 30 client dashboards
- Migrated 200 batch jobs to streaming with Kafka, cutting data delay from hours to seconds
- Introduced on-call runbooks and error budgets, reaching 99.95% uptime
## Senior Data Engineer, Fieldstone Logistics | 2018 – 2022
- Designed the company data warehouse on Snowflake and dbt
- Built route optimisation pipelines that saved 1.2 million km a year
## Data Engineer, Granite Ridge Manufacturing | 2016 – 2018
- Connected factory sensors to a central data lake for predictive maintenance

# Open source
## Maintainer, example-etl | 2019 – Present
A lightweight Python library for data validation with 3,000+ stars.

# Education
## M.Sc. Computer Science, Northfield University | 2014 – 2016`,
  },
  'resume-elegant': {
    title: 'Sophie Laurent',
    subtitle: 'Marketing Manager | sophie.laurent@example.com | +1 555 0144 | New York, NY',
    body: `# Expertise
- Brand strategy [90%]
- Content marketing [95%]
- Paid media [80%]
- Analytics [75%]

# Education
## MA Marketing, Northfield University
2016 – 2018
## BA Communications, Westbrook University
2012 – 2016

# Languages
- English [100%]
- French [100%]
- Italian [60%]
---
# Profile
Marketing manager with nine years of experience in beauty and lifestyle brands. Combines creative storytelling with careful measurement to grow loyal audiences and profitable campaigns.

# Experience
## Marketing Manager, Maison Clair Cosmetics | 2021 – Present
- Lead a team of six and an annual budget of $3.4M across 12 markets
- Launched the "Skin First" campaign, reaching 18 million people and lifting sales by 27%
- Built the brand's first loyalty programme, now with 140,000 members
## Senior Brand Specialist, Atelier Lumen | 2018 – 2021
- Managed influencer partnerships with 60+ creators
- Grew newsletter subscribers from 20,000 to 95,000

# Achievements
- Example Marketing Awards 2024 – Best Integrated Campaign
- Speaker at the Northfield Brand Summit 2025`,
  },
  'resume-bold': {
    title: 'Ethan Brooks',
    subtitle: 'Senior Project Manager, PMP | ethan.brooks@example.com | +1 555 0186 | Phoenix, AZ',
    body: `# Core skills
- Agile delivery [95%]
- Stakeholder management [90%]
- Budget control [85%]
- Risk management [85%]

# Certifications
- PMP, Project Management Institute
- Certified ScrumMaster
- PRINCE2 Practitioner

# Tools
Jira, Confluence, MS Project, Smartsheet, Power BI
---
# Profile
Senior project manager with ten years of experience delivering software and infrastructure projects on time and on budget. Brings structure to complex programmes and keeps teams focused on outcomes.

# Experience
## Senior Project Manager, Fieldstone Logistics | 2021 – Present
- Delivered a $9M warehouse automation programme across 4 sites, two weeks early
- Coordinated 5 vendors and 60 team members with a single integrated plan
- Introduced monthly benefit reviews, confirming $2.3M in annual savings
## Project Manager, Brightline Software | 2017 – 2021
- Led 14 client implementations of the company's ERP product
- Raised customer satisfaction after go-live from 7.1 to 8.8 out of 10
## Project Coordinator, Granite Ridge Manufacturing | 2015 – 2017
- Supported the roll-out of a new quality system in three plants

# Education
## B.Sc. Business and Information Systems, Westbrook University | 2011 – 2015`,
  },
  'resume-teacher': {
    title: 'Helen Carter',
    subtitle: 'Secondary School Teacher, Mathematics | helen.carter@example.com | +1 555 0108 | Madison, WI',
    body: `# Profile
Enthusiastic mathematics teacher with eight years of experience in secondary schools. Makes abstract ideas concrete with real-life examples, clear routines and plenty of encouragement.

# Teaching experience
## Mathematics Teacher, Lakeside High School | 2020 – Present
- Teach algebra, geometry and statistics to classes of 25–30 students aged 13 to 18
- Raised the pass rate in the final state exam from 78% to 91%
- Coordinate the after-school maths club and the regional maths olympiad team
## Mathematics Teacher, Riverside Middle School | 2017 – 2020
- Designed a project-based unit on budgeting now used by the whole department

> Awarded "Teacher of the Year" by the Lakeside Parents' Association in 2024.

# Education
## M.Ed. Mathematics Education, Westbrook University | 2015 – 2017
## B.Sc. Mathematics, Westbrook University | 2011 – 2015

# Skills
- Differentiated instruction [90%]
- Classroom technology [80%]
- Assessment design [90%]
- Parent communication [100%]`,
  },
  'resume-architect': {
    title: 'Julien Moreau',
    subtitle: 'Architect | julien.moreau@example.com | +1 555 0153 | moreau.example.com | San Francisco, CA',
    body: `# Skills
- Concept design [95%]
- Sustainable design [90%]
- Planning permits [80%]
- Site supervision [85%]

# Software
Revit, AutoCAD, Rhino, SketchUp, Enscape, Adobe CC

# Languages
- English [100%]
- French [100%]
- Spanish [50%]
---
# Profile
Licensed architect with eleven years of experience in residential and cultural projects. Designs light-filled, low-energy buildings that respect their surroundings and their budgets.

# Experience
## Project Architect, Linea Architects | 2019 – Present
- Lead architect for a 48-unit timber housing project certified Passive House
- Manage design teams of 4–6 and coordinate engineers and contractors
- Won 3 of 5 design competitions entered since 2021
## Architect, Studio North | 2014 – 2019
- Designed the Riverside Library extension, completed on budget in 2018
- Prepared planning applications for 20+ private homes

# Selected projects
## Riverside Library extension | 2018
New 1,200 m² reading wing with a green roof and natural ventilation.
## Cedar Court Housing | 2024
48 affordable homes in cross-laminated timber.

# Education
## Master of Architecture, Northfield School of Design | 2011 – 2013`,
  },

  'report-business': {
    title: 'Customer Retention Review',
    subtitle:
      'Findings and recommendations | Prepared for the leadership team | Strategy Office | March 2026',
    body: `# Executive summary
Customer retention fell from 88% to 81% over the last four quarters. Most of the decline comes from small business customers in their first year. This report explains the causes and proposes four actions to bring retention back above 87% by the end of 2026.

# Key findings
| Segment | Customers | Retention 2024 | Retention 2025 |
| Enterprise | 120 | 95% | 94% |
| Mid-market | 640 | 90% | 87% |
| Small business | 2,350 | 85% | 76% |

- Two thirds of lost small business customers never completed onboarding
- Support response times doubled during the peak season in November
- Customers who use three or more features renew 2.4 times more often

> Improving onboarding for small business customers is the fastest way to raise overall retention.

# Recommendations
1. Launch a guided 30-day onboarding programme for new small business customers
2. Add two seasonal support agents for October to December
3. Offer in-app tips that introduce one new feature each week
4. Review retention results monthly with the leadership team

# Next steps
The Strategy Office will present a detailed plan and budget at the April leadership meeting.`,
  },
  'report-status': {
    title: 'Website Relaunch – Project Status',
    subtitle: 'Status report no. 6 | Reporting period: 1–15 April 2026 | Project manager: Ethan Brooks',
    body: `# Summary
! On track | Overall status
! 62% | Budget used
! 7 of 11 | Milestones completed

The project remains on schedule for launch on 2 June. Design and content are complete; development of the checkout is one week behind plan but can be recovered within the testing phase.

# Milestones
| Milestone | Owner | Due | Status |
| Design system approved | Ava L. | 6 March | Done |
| Content migration | Sam R. | 3 April | Done |
| Checkout integration | Priya N. | 17 April | Delayed |
| User acceptance testing | Ethan B. | 8 May | Planned |
| Launch | Ethan B. | 2 June | Planned |

# Risks and issues
> Payment provider sandbox access arrived late. Mitigation: two developers moved to checkout work until 24 April.

- Translation of product pages into Spanish needs final review
- Load testing must be booked with the hosting partner by 25 April`,
  },
  'report-minutes': {
    title: 'Product Team Weekly Meeting',
    subtitle: 'Minutes | 12 March 2026, 10:00–11:00 | Room 3B and online',
    body: `# Attendees
Ava Lindqvist (chair), Priya Nair, Omar Haddad, Sam Rivera, Grace Thompson (minutes)
Apologies: Marcus Reed

# Agenda
1. Review of last week's actions
2. Mobile app release 3.2
3. Customer feedback from the March survey
4. Any other business

# Discussion
## Mobile app release 3.2
Priya reported that all features are complete. Two minor bugs remain in the offline mode. The team agreed to fix them before the release rather than postpone them.
## Customer feedback
Sam presented the March survey: 412 responses, satisfaction 4.3 out of 5. The most requested improvement is a dark theme, followed by faster search.

# Decisions
- Release 3.2 will ship on 19 March after the two bug fixes
- Dark theme will be added to the roadmap for the second quarter

# Action items
| Action | Owner | Due |
| Fix the offline sync bugs | Priya Nair | 16 March |
| Prepare release notes | Sam Rivera | 18 March |
| Draft the dark theme specification | Ava Lindqvist | 26 March |
| Share survey results with support | Grace Thompson | 15 March |

Next meeting: 19 March 2026, 10:00, Room 3B.`,
  },
  'report-research': {
    title: 'Remote Work and Team Communication',
    subtitle:
      'A survey of 240 employees in small companies | R. Okafor and L. Brandt, Westbrook University | Working paper, February 2026',
    body: `> Abstract. This paper examines how remote and hybrid work affect communication in companies with fewer than 50 employees. Based on a survey of 240 employees in 31 companies, we find that teams with fixed weekly meeting rhythms report higher clarity and lower stress, regardless of how many days they work remotely.

# Introduction
Since 2020, many small companies have adopted remote or hybrid work. Most research focuses on large organisations, yet small teams often lack formal communication processes. This study asks which practices help small teams stay aligned.

# Method
We surveyed 240 employees between September and November 2025. Respondents rated communication clarity, workload and stress on a five-point scale. We grouped teams by their share of remote work and by their meeting practices.

# Results
| Work pattern | Respondents | Clarity (1–5) | Stress (1–5) |
| Fully on site | 64 | 3.9 | 2.8 |
| Hybrid, fixed rhythm | 98 | 4.2 | 2.5 |
| Hybrid, no rhythm | 47 | 3.3 | 3.4 |
| Fully remote | 31 | 3.8 | 2.7 |

Teams with a fixed weekly rhythm reported the highest clarity and the lowest stress. The share of remote days had a smaller effect than the presence of regular team meetings.`,
  },
  'report-kpi': {
    title: 'Monthly KPI Report – March 2026',
    subtitle: 'E-commerce performance | Prepared by the Analytics team | 4 April 2026',
    body: `# Highlights
! $412,800 | Revenue (+8% vs Feb)
! 3.1% | Conversion rate
! $68.40 | Average order value
! 4.6 / 5 | Customer rating

# Sales by channel
| Channel | Orders | Revenue | Change |
| Online store | 4,210 | $287,960 | +11% |
| Marketplace | 1,380 | $86,400 | +4% |
| Wholesale | 125 | $38,440 | -2% |
| Total | 5,715 | $412,800 | +8% |

# Website
| Metric | February | March |
| Sessions | 172,400 | 184,300 |
| Bounce rate | 41% | 38% |
| Mobile share | 64% | 66% |

# Comments
- Spring collection launch drove a strong second half of the month
- Wholesale was lower because one large customer delayed its order to April
- Returns stayed stable at 6.2% of orders`,
  },
  'report-annual': {
    title: 'Annual Report 2025',
    subtitle: 'Growing together, responsibly | Lumen Works Ltd. | Published April 2026',
    body: `# A message from our CEO
2025 was a year of steady, responsible growth. We welcomed 1,200 new customers, opened our second office and reduced our carbon footprint for the third year in a row. I want to thank our team, our customers and our partners for their trust.

! $18.4M | Revenue (+21%)
! 3,900 | Active customers
! 142 | Employees
! -18% | CO2 emissions per employee

# Financial highlights
| (in thousands of dollars) | 2024 | 2025 | Change |
| Revenue | 15,200 | 18,400 | +21% |
| Gross profit | 9,880 | 12,150 | +23% |
| Operating profit | 1,940 | 2,760 | +42% |
| Net profit | 1,410 | 2,030 | +44% |
| Cash at year end | 4,300 | 5,850 | +36% |

# Our year in review
## Customers
- Launched self-service onboarding, used by 70% of new customers
- Customer satisfaction rose from 4.4 to 4.6 out of 5
## People
- Opened our new office in Riverton and hired 31 colleagues
- Every employee completed at least 40 hours of training
## Planet
- 100% renewable electricity in both offices
- Replaced 60% of business flights with rail travel

> We will invest 5% of our profit every year in training, local communities and climate projects.

# Outlook for 2026
We expect revenue growth of 15–18%, driven by our new analytics product and expansion into two neighbouring regions. We will continue to invest in our people and keep our commitment to reach net zero emissions by 2030.`,
  },
  'report-proposal': {
    title: 'Website Redesign Proposal',
    subtitle:
      'Prepared for Fieldstone Logistics | Harbor & Pine Digital | Proposal no. 2026-018 | 2 April 2026',
    body: `# Overview
Fieldstone's website is the first place new clients and job applicants meet your company. Today it is slow on mobile, hard to update and does not reflect the quality of your service. We propose a complete redesign that makes your site fast, clear and easy for your team to maintain.

# Scope and timeline
| Phase | Deliverables | Duration |
| Discovery | Interviews, analytics review, site map | 2 weeks |
| Design | Visual identity update, page designs, prototype | 4 weeks |
| Build | Content management system, pages, forms | 5 weeks |
| Launch | Testing, training, go-live support | 1 week |

# Investment
| Item | Amount |
| Discovery and design | $14,500 |
| Development | $21,000 |
| Training and launch support | $2,500 |
| Total (excluding tax) | $38,000 |

> Payment: 40% on signature, 40% at design approval, 20% at launch.

# Why Harbor & Pine
! 120+ | websites launched
! 4.9 / 5 | average client rating
! 12 | logistics clients`,
  },
  'report-quarterly': {
    title: 'Q1 2026 Business Review',
    subtitle:
      'Quarterly results and priorities | Brightline Analytics | Prepared for the board, 15 April 2026',
    body: `# Quarter at a glance
! $4.6M | Revenue (+14% YoY)
! 118% | Net revenue retention
! 37 | New clients
! 92% | Projects on time

# Results by product
| Product | Q1 2025 | Q1 2026 | Change |
| Analytics Cloud | $2.10M | $2.55M | +21% |
| Data Services | $1.30M | $1.42M | +9% |
| Training | $0.64M | $0.63M | -2% |
| Total | $4.04M | $4.60M | +14% |

# What went well
- Our largest-ever contract, a three-year agreement with a regional retailer
- Average time to first dashboard reduced from 21 to 12 days
- Employee engagement score rose to 8.1 out of 10

# What needs attention
- Training revenue is flat; we will move courses online in Q2
- Hiring for two senior data engineer roles is behind plan

> Priority for Q2: launch the self-service connector library and reach $5M in quarterly revenue.

# Priorities for Q2
1. Launch the connector library on 15 May
2. Fill the two senior engineering roles
3. Start the partner programme with three consulting firms`,
  },
  'report-whitepaper': {
    title: 'The Practical Guide to a Paperless Office',
    subtitle: 'White paper for small and medium-sized businesses | Lumen Works Research | May 2026',
    body: `# Why paper still costs more than you think
A typical office worker prints around 10,000 pages a year. Beyond paper and ink, printed documents take time to file, search and share. Our analysis of 50 small businesses shows that moving to digital documents saves an average of 3.5 hours per employee every week.

! 3.5 h | saved per employee each week
! 62% | fewer printed pages after one year
! 9 months | average payback period

# Five steps to a paperless office
1. Map the documents you create, receive and keep
2. Choose one shared, secure place for every type of document
3. Scan your archive in batches, starting with the most used files
4. Replace paper signatures and forms with digital ones
5. Train your team and review your progress every quarter

> Start with one process, such as supplier invoices, and expand once your team sees the benefit.

# Common obstacles
| Obstacle | How to overcome it |
| "We need paper for legal reasons" | Most documents can be kept digitally; check local retention rules |
| Old habits | Name a champion in each team and celebrate quick wins |
| Security concerns | Use encryption, access rights and regular backups |

# Conclusion
Going paperless is not a single project but a series of small, practical changes. Businesses that start now will work faster, save money and protect their information better.`,
  },
  'report-marketing': {
    title: 'Spring Campaign Marketing Plan',
    subtitle: 'Launch of the Linea outdoor collection | Oakline Home Store | March – May 2026',
    body: `# Objectives
! $250K | campaign revenue target
! 15,000 | new newsletter subscribers
! 4.5x | target return on ad spend

# Target audience
Homeowners aged 28 to 45 who live in suburban areas, enjoy hosting friends and look for durable, well-designed outdoor furniture at a fair price.

# Key message
> "Your garden, your second living room." Durable furniture, designed for long summer evenings.

# Channels and budget
| Channel | Activity | Budget |
| Social media | Reels, carousels and creator partnerships | $18,000 |
| Search ads | Product and brand campaigns | $12,000 |
| Email | 6 newsletters and a welcome series | $2,500 |
| In store | Displays and a launch weekend event | $7,500 |
| Total | | $40,000 |

# Timeline
## Teaser phase | 1 – 21 March
- Behind-the-scenes content from the design studio
## Launch | 22 March – 30 April
- Launch weekend event in three stores, paid campaigns go live
## Sustain | May
- Customer photos, reviews and a summer hosting guide

# Measuring success
We will report weekly on revenue, ad spend and subscribers, and adjust budgets between channels every two weeks.`,
  },
  'report-casestudy': {
    title: 'Case Study: Cutting Delivery Times by 30%',
    subtitle: 'How Fieldstone Logistics modernised its dispatch | Brightline Analytics | 2026',
    body: `! -30% | average delivery time
! 1.2M km | saved every year
! 6 weeks | from kick-off to go-live

# The client
Fieldstone Logistics delivers furniture and appliances for 40 retailers from six distribution centres. Its dispatchers planned routes manually every evening using spreadsheets.

# The challenge
- Routes were planned in 3 hours every evening, often late into the night
- Trucks were only 68% full on average
- Customers received a delivery window of a full day

# The solution
Brightline connected Fieldstone's order system to a route optimisation engine and built a simple planning screen for dispatchers. Routes are now proposed automatically in minutes and dispatchers only review exceptions.

# The results
| Measure | Before | After |
| Planning time per evening | 3 hours | 25 minutes |
| Average truck load | 68% | 86% |
| Delivery window | Full day | 2 hours |
| Average delivery time | 2.7 days | 1.9 days |

> "We now plan in minutes what used to take us all evening, and our customers love the two-hour delivery window." – Victoria Hayes, Director of Operations, Fieldstone Logistics`,
  },
  'report-board': {
    title: 'Board Executive Summary',
    subtitle: 'Quarter ending 31 March 2026 | Prepared by the Office of the CEO | Confidential',
    body: `# Highlights
! $18.9M | Quarterly revenue
! 24.5% | EBITDA margin
! $6.2M | Cash position

# Financial performance
| (in millions of dollars) | Budget | Actual | Variance |
| Revenue | 18.0 | 18.9 | +0.9 |
| Operating costs | 13.8 | 14.3 | -0.5 |
| EBITDA | 4.2 | 4.6 | +0.4 |
| Capital expenditure | 1.5 | 1.1 | +0.4 |

# Strategic progress
- New distribution centre in Riverton opened on schedule in February
- Customer churn fell to 1.8% per month, the lowest in three years
- Digital invoicing now covers 85% of customers

# Decisions requested from the board
1. Approve a capital budget of $3.2M for warehouse automation in 2026
2. Approve the appointment of an independent auditor for the next three years
3. Note the updated risk register

> Key risk: fuel prices rose 12% during the quarter. Hedging covers 60% of expected use until December.`,
  },

  'invoice-freelance': {
    title: 'Riley Chen Design',
    subtitle: '22 Example Lane, Portland, OR 97000 | riley.chen@example.com | +1 555 0165',
    body: '',
    invoice: {
      number: '2026-014',
      currency: 'USD',
      issueDate: '3 March 2026',
      dueDate: '17 March 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Oakridge Coffee Roasters\nAttn: Lucia Romero\n310 Market Street\nLakeview, CA 90000',
      notes:
        'Payment by bank transfer within 14 days.\nExample Bank · Account 000-123456-7 · Reference 2026-014\nThank you for your business!',
      items: [
        { description: 'Logo design – final files in all formats', quantity: 1, price: 1200 },
        { description: 'Brand guidelines (24 pages)', quantity: 1, price: 850 },
        { description: 'Coffee bag label design', quantity: 3, price: 240 },
        { description: 'Extra revision rounds (hours)', quantity: 4, price: 65 },
      ],
    },
  },
  'invoice-consulting': {
    title: 'Avery Strategy Consulting',
    subtitle: '1 Example Plaza, Suite 210, Lakeview, CA 90000 | billing@example.com | Tax ID 00-0000000',
    body: '',
    invoice: {
      number: 'ASC-0042',
      currency: 'USD',
      issueDate: '31 March 2026',
      dueDate: '30 April 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Fieldstone Logistics Ltd.\nAttn: Victor Lang, CEO\n9 Example Road\nLakeview, CA 90000',
      notes:
        'Hours as per the attached timesheet for March 2026.\nPayment within 30 days by bank transfer to Example Bank, account 000-765432-1.',
      items: [
        { description: 'Strategy workshop with leadership team (hours)', quantity: 6, price: 150 },
        { description: 'Market and competitor analysis (hours)', quantity: 14, price: 150 },
        { description: 'Report writing and presentation (hours)', quantity: 5.5, price: 150 },
        { description: 'Travel expenses (receipts attached)', quantity: 1, price: 186.4 },
      ],
    },
  },
  'invoice-product': {
    title: 'Greenleaf Home Goods',
    subtitle: '88 Example Boulevard, Riverton, OR 97000 | orders@example.com | +1 555 0102',
    body: '',
    invoice: {
      number: 'GL-10387',
      currency: 'USD',
      issueDate: '12 April 2026',
      dueDate: '26 April 2026',
      taxRate: 8,
      discount: 5,
      billTo: 'The Corner Pantry\nAttn: Mei Tanaka\n14 Harbor Street\nRiverton, OR 97000',
      notes:
        'Goods remain our property until paid in full.\nReturns accepted within 30 days in original packaging.',
      items: [
        { description: 'Stoneware mug set (4 pieces)', quantity: 24, price: 18.5 },
        { description: 'Linen napkins, pack of 4', quantity: 30, price: 12 },
        { description: 'Bamboo serving board, large', quantity: 12, price: 34 },
        { description: 'Glass storage jar, 1 litre', quantity: 48, price: 6.75 },
      ],
    },
  },
  'invoice-services': {
    title: 'Brightwater Plumbing & Heating',
    subtitle:
      '48 Example Street, Lakeview, CA 90000 | service@example.com | +1 555 0133 | Licence no. 000000',
    body: '',
    invoice: {
      number: 'BW-2291',
      currency: 'USD',
      issueDate: '8 February 2026',
      dueDate: 'Due on receipt',
      taxRate: 7.5,
      discount: 0,
      billTo: 'Hannah Lee\nApartment 4B, Oakridge Residences\n75 Example Avenue\nLakeview, CA 90000',
      notes:
        'Parts are covered by a 12-month warranty; labour by a 90-day warranty.\nWe accept card, cash or bank transfer.',
      items: [
        { description: 'Emergency call-out fee', quantity: 1, price: 85 },
        { description: 'Labour – boiler repair (hours)', quantity: 2.5, price: 70 },
        { description: 'Replacement pressure valve', quantity: 1, price: 48.9 },
        { description: 'Radiator bleeding and system check', quantity: 1, price: 40 },
      ],
    },
  },
  'invoice-classic': {
    title: 'Hale & Partners Bookkeeping',
    subtitle: '5 Example Square, Madison, WI 53000 | accounts@example.com | +1 555 0106',
    body: '',
    invoice: {
      number: '000318',
      currency: 'USD',
      issueDate: '1 May 2026',
      dueDate: '15 May 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nAttn: Dr. Paul Okafor\n120 Lake Road\nMadison, WI 53000',
      notes: 'Thank you for your continued trust.\nPlease include the invoice number with your payment.',
      items: [
        { description: 'Monthly bookkeeping – April 2026', quantity: 1, price: 450 },
        { description: 'Payroll processing (employees)', quantity: 9, price: 18 },
        { description: 'Quarterly sales tax return', quantity: 1, price: 120 },
      ],
    },
  },
  'invoice-agency': {
    title: 'Lumen Works Agency',
    subtitle:
      '200 Harbor Road, Riverton, OR 97000 | finance@example.com | +1 555 0197 | lumenworks.example.com',
    body: '',
    invoice: {
      number: 'LW-2026-041',
      currency: 'USD',
      issueDate: '1 April 2026',
      dueDate: '15 April 2026',
      taxRate: 0,
      discount: 0,
      billTo:
        'Maison Clair Cosmetics\nAttn: Sophie Laurent, Marketing Manager\n500 Example Avenue, Floor 12\nNew York, NY 10000',
      notes:
        'Retainer period: April 2026. Ad spend is invoiced at cost, with receipts in the monthly report.\nPayment within 14 days to Example Bank, account 000-246810-3.',
      items: [
        { description: 'Monthly retainer – content and social media', quantity: 1, price: 4800 },
        { description: 'Paid media management (Meta and Google)', quantity: 1, price: 1500 },
        { description: 'Product photography day', quantity: 1, price: 1650 },
        { description: 'Ad spend – April (pass-through)', quantity: 1, price: 6200 },
        { description: 'Monthly performance report', quantity: 1, price: 0 },
      ],
    },
  },
  'invoice-quote': {
    title: 'Fieldstone Builders',
    subtitle: '9 Example Road, Lakeview, CA 90000 | quotes@example.com | +1 555 0181 | Licence no. 000000',
    body: '',
    invoice: {
      number: 'Q-2026-077',
      currency: 'USD',
      issueDate: '14 April 2026',
      dueDate: '14 May 2026',
      taxRate: 10,
      discount: 0,
      billTo: 'Emma and Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        '> Terms: 30% deposit on acceptance, 40% at completion of the frame, 30% on handover. Work can start within three weeks of acceptance.\nPrices include materials and waste removal. Any extra work will be quoted separately before it starts.',
      items: [
        { description: 'Site preparation and excavation', quantity: 1, price: 3200 },
        { description: 'Concrete foundation (m²)', quantity: 28, price: 145 },
        { description: 'Timber frame and insulation (m²)', quantity: 28, price: 310 },
        { description: 'Roofing with skylight', quantity: 1, price: 5400 },
        { description: 'Electrical installation', quantity: 1, price: 2850 },
        { description: 'Interior finishing and painting (m²)', quantity: 28, price: 95 },
      ],
    },
  },
  'invoice-photo': {
    title: 'Noa Bennett Photography',
    subtitle: 'noa@example.com | +1 555 0137 | noabennett.example.com',
    body: '',
    invoice: {
      number: 'NB-0612',
      currency: 'USD',
      issueDate: '20 June 2026',
      dueDate: '4 July 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emily Carter and James Wood\n7 Orchard Road\nLakeview, CA 90000',
      notes:
        'Wedding of 13 June 2026. Your online gallery will stay available for 12 months.\nWith warm wishes for your new life together!',
      items: [
        { description: 'Full-day wedding coverage (10 hours)', quantity: 1, price: 2400 },
        { description: 'Second photographer', quantity: 1, price: 600 },
        { description: 'Edited online gallery (500+ photos)', quantity: 1, price: 0 },
        { description: 'Linen-bound photo album, 30 pages', quantity: 1, price: 480 },
      ],
    },
  },
  'invoice-it': {
    title: 'Brightline IT Services',
    subtitle: '200 Harbor Road, Riverton, OR 97000 | support@example.com | +1 555 0174',
    body: '',
    invoice: {
      number: 'BIT-5530',
      currency: 'USD',
      issueDate: '1 June 2026',
      dueDate: '1 July 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Lakeside Dental Clinic\nAttn: Practice Manager\n120 Lake Road\nMadison, WI 53000',
      notes:
        'Service period: June 2026. Support hours: Monday to Friday, 8:00 to 18:00.\nPayment by direct debit on the due date.',
      items: [
        { description: 'Managed IT support (per device)', quantity: 25, price: 32 },
        { description: 'Office software licences (per user)', quantity: 18, price: 12.5 },
        { description: 'Cloud backup storage (per TB)', quantity: 2, price: 45 },
        { description: 'On-site visit – network upgrade (hours)', quantity: 3, price: 95 },
        { description: 'Firewall security subscription', quantity: 1, price: 60 },
      ],
    },
  },
  'invoice-legal': {
    title: 'Whitlock & Hale Advisors',
    subtitle: '1 Example Plaza, Suite 900, Boston, MA 02000 | accounts@example.com | +1 555 0109',
    body: '',
    invoice: {
      number: 'WH-26-0193',
      currency: 'USD',
      issueDate: '30 April 2026',
      dueDate: '30 May 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Granite Ridge Manufacturing\nAttn: Legal Department\n400 Example Parkway\nChicago, IL 60000',
      notes:
        'Matter: supplier contract renegotiation (ref. GR-2026-07).\nDetailed time records are available on request.',
      items: [
        { description: 'Contract review and redlining (hours)', quantity: 7.5, price: 280 },
        { description: 'Negotiation meetings (hours)', quantity: 4, price: 280 },
        { description: 'Legal research memorandum', quantity: 1, price: 950 },
        { description: 'Filing and courier costs', quantity: 1, price: 64.5 },
      ],
    },
  },
  'invoice-wholesale': {
    title: 'Greenleaf Wholesale',
    subtitle:
      '88 Example Boulevard, Riverton, OR 97000 | trade@example.com | +1 555 0102 | Trade account TA-2201',
    body: '',
    invoice: {
      number: 'GW-77814',
      currency: 'USD',
      issueDate: '5 May 2026',
      dueDate: '4 June 2026',
      taxRate: 0,
      discount: 10,
      billTo: 'Oakline Home Store\nAttn: Purchasing\n75 Industrial Way\nLakeview, CA 90000',
      notes:
        'Trade discount of 10% applied. Delivery by pallet within 5 working days.\nResale certificate on file: no sales tax charged.',
      items: [
        { description: 'Stoneware dinner plate, set of 6 (SKU SW-206)', quantity: 40, price: 42 },
        { description: 'Linen tablecloth 140 x 240 cm (SKU LN-240)', quantity: 60, price: 28.5 },
        { description: 'Glass carafe 1 litre (SKU GC-100)', quantity: 120, price: 9.8 },
        { description: 'Bamboo cutlery set (SKU BC-024)', quantity: 80, price: 15.25 },
        { description: 'Pallet delivery', quantity: 2, price: 95 },
      ],
    },
  },
  'invoice-interior': {
    title: 'Atelier Lumen Interiors',
    subtitle: '14 Example Mews, Lakeview, CA 90000 | hello@example.com | +1 555 0156',
    body: '',
    invoice: {
      number: 'AL-2026-09',
      currency: 'USD',
      issueDate: '15 October 2026',
      dueDate: '29 October 2026',
      taxRate: 0,
      discount: 0,
      billTo: 'Emma and Thomas Hartley\n22 Willow Lane\nLakeview, CA 90000',
      notes:
        'It was a pleasure designing your home with you.\nPayment by bank transfer to Example Bank, account 000-112233-4.',
      items: [
        { description: 'Interior design concept and mood boards', quantity: 1, price: 2800 },
        { description: 'Furniture and lighting sourcing (fee)', quantity: 1, price: 1900 },
        { description: 'Project management (hours)', quantity: 22, price: 85 },
        { description: 'Styling day with accessories', quantity: 1, price: 750 },
      ],
    },
  },
};

// The ATS-safe resume (Resume Builder) shows the classic one-column sample: same content, plainer design.
samples['resume-ats'] = samples['resume-classic'];

export default samples;
