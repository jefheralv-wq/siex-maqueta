/**
 * SIE-X · Motor Bilingüe Institucional (Español / English)
 *
 * - Conserva el texto original en español directamente desde el DOM (cero deriva,
 *   SEO intacto en la carga inicial).
 * - Aplica traducciones curadas al inglés (textos, HTML inline, placeholders,
 *   aria-labels, títulos, alt, leyendas de galería, metadatos y mensajes dinámicos).
 * - Persiste la preferencia en localStorage y admite ?lang=en / ?lang=es en la URL.
 * - Expone window.SIEXI18n ({ getLang, setLang, toggleLang, t }) y emite el evento
 *   personalizado `siex:langchange` para todos los módulos interactivos.
 */
(() => {
  'use strict';

  const STORAGE_KEY = 'siex_lang';
  const SUPPORTED = ['es', 'en'];

  const EN = Object.freeze({
    /* Metadatos y entrada */
    'meta.title': 'SIE-X · Macaravita Astrophysical Observatory',
    'meta.description':
      'SIE-X: a territorial development model in Macaravita, Santander, Colombia. Science, education, technology, and innovation driven by Fundación Edbertho Leal Quirós.',
    'meta.ogTitle': 'SIE-X · Science and knowledge at the service of territorial development',
    'meta.ogDescription':
      'A territorial development model born in Macaravita, Santander, Colombia: astrophysical observatory, hybrid planetarium, environmental laboratories, education, and scientific tourism.',
    'meta.ogImageAlt': 'Milky Way and deep sky over Macaravita, Santander, Colombia',
    'meta.twitterTitle': 'SIE-X · Macaravita Astrophysical Observatory',
    'meta.twitterDescription':
      'The future of the territory is born in its people. Science, education, technology, and innovation from Macaravita to the world.',

    'entry.aria': 'SIE-X welcome animation',
    'entry.videoAria': 'Official SIE-X logo animation',
    'entry.welcomeTitleHtml': 'Welcome to <span class="entry-welcome-accent">SIE-X</span>',
    'entry.welcomeSub': 'Macaravita Astrophysical Observatory',
    'entry.closeAria': 'Return to main content',
    'entry.closeTitle': 'Close animation',
    'skip.main': 'Skip to main content',

    /* Encabezado y navegación */
    'brand.aria': 'SIE-X — Home',
    'brand.logoAlt': 'SIE-X Logo',
    'nav.aria': 'Main navigation',
    'nav.inicio': 'Home',
    'nav.porQue': 'Why SIE-X?',
    'nav.construyendo': "What We're Building",
    'nav.territorio': 'Territory',
    'nav.modelo': 'The SIE-X Model',
    'nav.queEs': 'What Is SIE-X',
    'nav.comunidad': 'Community',
    'nav.causas': 'SIE-X Causes',
    'nav.fundador': 'Founder',
    'header.menuAria': 'Open or close sections menu',
    'header.menu': 'Menu',
    'header.introTitle': 'Replay entry animation',
    'header.intro': 'Intro',
    'header.contacto': 'Contact',

    /* Sección 1: Inicio */
    'inicio.eyebrow': 'Home · Macaravita, Santander, Colombia',
    'inicio.title': 'The future of the territory is born in its people.',
    'inicio.subtitle': 'Science, education, technology, and innovation to transform the territory.',
    'inicio.ctaParticipa': 'Join SIE-X',
    'inicio.ctaContacto': 'Institutional contact',
    'inicio.cardAria': 'SIE-X territorial development model',
    'inicio.cardTag': 'Territorial development model',
    'inicio.cardBody':
      'SIE-X is a territorial development model born in Macaravita, Santander, Colombia, seeking to turn local resources, talent, and capabilities into opportunities to transform a region.',
    'inicio.cardObservatory': 'Macaravita Astrophysical Observatory',
    'inicio.kickerLight': 'Integrated proposal for communities',
    'inicio.leadLight':
      'We integrate science, research, education, technology, environmental conservation, and scientific tourism into a proposal that connects knowledge with the needs and opportunities of local communities.',
    'inicio.axesAria': 'Integrated components of SIE-X',
    'inicio.axis1': 'Science',
    'inicio.axis2': 'Research',
    'inicio.axis3': 'Education',
    'inicio.axis4': 'Technology',
    'inicio.axis5': 'Environmental conservation',
    'inicio.axis6': 'Scientific tourism',
    'inicio.visionTag': 'Sustainable development',
    'inicio.visionQuote':
      'We believe that the sustainable development of a territory is neither built from the outside nor limited to major infrastructure works. It is built by empowering its people, generating knowledge, developing capabilities, and creating opportunities that can endure and multiply.',
    'inicio.tag1': 'Empower',
    'inicio.tag2': 'Discover',
    'inicio.tag3': 'Train',
    'inicio.tag4': 'Multiply',

    /* Sección 2: ¿Por qué nace SIE-X? */
    'porque.eyebrow': 'Why was SIE-X born? · García Rovira Province',
    'porque.title': "A region's development begins when it discovers what it is capable of building.",
    'porque.s1Label': 'Rural potential',
    'porque.s1Text':
      'Across many rural regions of Colombia, there are natural resources, human talent, knowledge, traditions, and capabilities that have not yet found enough opportunities to become engines of development.',
    'porque.s2Label': 'Macaravita · García Rovira',
    'porque.s2Text':
      'Macaravita, in the province of García Rovira, is a territory with geographic, environmental, and human conditions that represent an opportunity to build a different experience.',
    'porque.s3Label': 'Connection with knowledge',
    'porque.s3Text':
      'SIE-X was born to connect those capabilities with science, technology, education, and innovation, demonstrating that rural territories can also become hubs for research, knowledge generation, entrepreneurship, and development.',
    'porque.closingAria': 'Commitment to new generations',
    'porque.closingEyebrow': 'Commitment to new generations',
    'porque.closingLead':
      'We do not want new generations to have to leave their territory to find opportunities.',
    'porque.closingEmphasis':
      'We want to help them find reasons to learn, grow, create, and build their future from within it.',
    'porque.horizonsAria': 'Horizons for new generations',
    'porque.h1': 'Learn',
    'porque.h2': 'Grow',
    'porque.h3': 'Create',
    'porque.h4': 'Build the future',

    /* Sección 3: ¿Qué estamos construyendo? */
    'construyendo.eyebrow': 'What are we building?',
    'construyendo.title':
      'A scientific project evolving into an integral territorial development model.',
    'construyendo.subtitle': 'SIE-X integrates components that complement and strengthen one another:',
    'construyendo.tabsAria': 'Integrated components of SIE-X',
    'construyendo.tab1': 'Observatory',
    'construyendo.tab2': 'Planetarium',
    'construyendo.tab3': 'Laboratories',
    'construyendo.tab4': 'Education',
    'construyendo.tab5': 'Scientific tourism',
    'construyendo.stageRoleDesc': 'carousel',
    'construyendo.stageAria': 'Interactive cards of SIE-X components',
    'construyendo.prevAria': 'Previous component',
    'construyendo.nextAria': 'Next component',
    'construyendo.progressAria': 'Component progress',
    'construyendo.autoplayTitle': 'Pause / Resume tour',
    'construyendo.c1Aria': 'Astrophysical observatory',
    'construyendo.c1DotAria': 'Go to Astrophysical observatory',
    'construyendo.c1Badge': 'Astronomy',
    'construyendo.c1Title': 'Astrophysical observatory',
    'construyendo.c1Desc':
      "A space for astronomical observation, scientific research, and harnessing the territory's natural sky conditions.",
    'construyendo.c1Tag1': 'Observation',
    'construyendo.c1Tag2': 'Research',
    'construyendo.c1Tag3': 'Deep sky',
    'construyendo.c2Aria': 'Hybrid planetarium',
    'construyendo.c2DotAria': 'Go to Hybrid planetarium',
    'construyendo.c2Badge': 'Immersion',
    'construyendo.c2Title': 'Hybrid planetarium',
    'construyendo.c2Desc':
      'A venue for scientific outreach, immersive education, and experiences for students, visitors, and communities.',
    'construyendo.c2Tag1': 'Outreach',
    'construyendo.c2Tag2': 'Immersive education',
    'construyendo.c2Tag3': 'Community',
    'construyendo.c3Aria': 'Research laboratories',
    'construyendo.c3DotAria': 'Go to Research laboratories',
    'construyendo.c3Badge': '4 lines',
    'construyendo.c3Title': 'Research laboratories',
    'construyendo.c3Desc':
      'Four lines of work—water, soil, air, and fauna and flora—dedicated to understanding, monitoring, and conserving the environment.',
    'construyendo.c4Aria': 'Education and technological training',
    'construyendo.c4DotAria': 'Go to Education and technological training',
    'construyendo.c4Badge': 'Training',
    'construyendo.c4Title': 'Education and technological training',
    'construyendo.c4Desc':
      'Programs to develop scientific, technological, and digital capabilities, especially among children and youth.',
    'construyendo.c4Tag1': 'Science',
    'construyendo.c4Tag2': 'Technology',
    'construyendo.c4Tag3': 'Children & youth',
    'construyendo.c5Aria': 'Scientific and nature tourism',
    'construyendo.c5DotAria': 'Go to Scientific and nature tourism',
    'construyendo.c5Badge': 'Territory',
    'construyendo.c5Title': 'Scientific and nature tourism',
    'construyendo.c5Desc':
      'An opportunity to connect knowledge, conservation, educational experiences, and the local economy.',
    'construyendo.c5Tag1': 'Conservation',
    'construyendo.c5Tag2': 'Experiences',
    'construyendo.c5Tag3': 'Local economy',
    'construyendo.closingAria': 'Integrated vision of SIE-X components',
    'construyendo.closingHtml':
      "These components are not isolated projects. They belong to a single vision: <strong>generating knowledge, strengthening capabilities</strong>, and turning the territory's potential into development opportunities.",
    'construyendo.closingTag': 'SIE-X Integral Vision',

    /* Sección 4: El territorio como protagonista */
    'territorio.eyebrow': 'The territory as protagonist',
    'territorio.title': 'From Macaravita to the world.',
    'territorio.scaleAria': 'Territorial projection scale',
    'territorio.scaleWorld': 'World',
    'territorio.galleryAria': 'Real photographs of the Macaravita night sky',
    'territorio.photo1Alt': 'Milky Way and deep sky over Macaravita, Santander',
    'territorio.photo1Caption': 'Milky Way and deep sky in Macaravita',
    'territorio.photo1Aria': 'Enlarge photo: Milky Way and deep sky in Macaravita',
    'territorio.photo2Alt': 'Galactic core over the Andean silhouette of Macaravita',
    'territorio.photo2Caption': 'Night horizon and galactic core',
    'territorio.photo2Aria': 'Enlarge photo: Night horizon and galactic core',
    'territorio.photo3Alt': 'Starry Andean night sky observation in Macaravita',
    'territorio.photo3Caption': 'Starry Andean sky',
    'territorio.photo3Aria': 'Enlarge photo: Starry Andean sky',
    'territorio.photo4Alt': 'Moonrise over the mountains of Macaravita at dusk',
    'territorio.photo4Caption': 'Moon over the mountains',
    'territorio.photo4Aria': 'Enlarge photo: Moon over the mountains',
    'territorio.escalasAria': 'SIE-X territorial projection scales',
    'territorio.e1Badge': '01 · Origin',
    'territorio.e1Text':
      'Consolidate the scientific, educational, institutional, and community foundations of the model.',
    'territorio.e2Badge': '02 · Province',
    'territorio.e2Text':
      'Share capabilities, forge connections, and expand opportunities to other municipalities.',
    'territorio.e3Badge': '03 · Region',
    'territorio.e3Text':
      'Integrate universities, companies, institutions, and regional development stakeholders.',
    'territorio.e4Badge': '04 · Country',
    'territorio.e4Text':
      'Position a territorial development experience rooted in science and knowledge.',
    'territorio.e5Title': 'International community',
    'territorio.e5Text':
      'Build relationships of cooperation, research, exchange, and global projection.',
    'territorio.e5Foot': 'Cooperation · Research · Global projection',

    /* Sección 5: El modelo SIE-X */
    'modelo.eyebrow': 'The SIE-X Model',
    'modelo.title': 'A development model from the inside out',
    'modelo.lead':
      'SIE-X proposes a form of territorial development that begins with local capabilities and progressively connects them with regional, national, and international opportunities.',
    'modelo.diagramAria': 'Concentric diagram of inside-out development',
    'modelo.orbit1': 'Local',
    'modelo.orbit2': 'Regional',
    'modelo.orbit3': 'National',
    'modelo.orbit4': 'International',
    'modelo.pKicker': 'Foundations',
    'modelo.pTitle': 'Five principles',
    'modelo.p1Name': 'Territorial identity',
    'modelo.p1Desc': 'Recognizing the value of who we are and what we have.',
    'modelo.p2Name': 'Knowledge generation',
    'modelo.p2Desc': 'Turning science and research into tools for transformation.',
    'modelo.p3Name': 'Capacity building',
    'modelo.p3Desc': 'Training people capable of creating, innovating, and leading.',
    'modelo.p4Name': 'Stakeholder articulation',
    'modelo.p4Desc': 'Connecting community, academia, the public sector, and the private sector.',
    'modelo.p5Name': 'Sustainability and expansion',
    'modelo.p5Desc': 'Generating opportunities that can endure, grow, and be replicated.',
    'modelo.dKicker': 'Operational scope',
    'modelo.dTitle': 'Model dimensions',
    'modelo.tableCaption': 'Dimensions of the SIE-X model and what each develops',
    'modelo.th1': 'Dimension',
    'modelo.th2': 'What it develops',
    'modelo.d1Name': 'Scientific',
    'modelo.d1Desc': 'Research, astronomy, and observation.',
    'modelo.d2Name': 'Educational',
    'modelo.d2Desc': 'Training, vocations, and talent.',
    'modelo.d3Name': 'Technological',
    'modelo.d3Desc': 'Innovation, skills, and solutions.',
    'modelo.d4Name': 'Environmental',
    'modelo.d4Desc': 'Research, monitoring, and conservation.',
    'modelo.d5Name': 'Economic and territorial',
    'modelo.d5Desc': 'Scientific tourism, opportunities, and productive linkages.',

    /* Sección 6: Qué es SIE-X */
    'quees.eyebrow': 'What is SIE-X · Fundación Edbertho Leal Quirós',
    'quees.title': 'SIE-X: science and knowledge at the service of territorial development',
    'quees.kicker1': 'Initiative and purpose',
    'quees.p1':
      'SIE-X is a territorial development initiative driven by Fundación Edbertho Leal Quirós, born in Macaravita, García Rovira Province, Santander, Colombia.',
    'quees.p2':
      "Its purpose is to develop a model that weaves together science, research, education, innovation, technology, environmental conservation, and scientific tourism to turn a territory's capabilities and resources into opportunities for human, social, and economic development.",
    'quees.kicker2': 'Beyond infrastructure',
    'quees.p3':
      'SIE-X starts from a conviction: regions do not need infrastructure alone; they need to develop the capabilities to harness it, manage it, and turn it into sustainable opportunities.',
    'quees.p4':
      'That is why the initiative goes beyond building an astrophysical observatory. While it is one of its foundational components, its true scope lies in articulating a territorial ecosystem that connects scientific infrastructure, talent training, research, community participation, and new economic activities.',
    'quees.visionKicker': 'Strategic horizon',
    'quees.visionTitle': 'Vision',
    'quees.visionText':
      'To consolidate in Macaravita a territorial development model based on knowledge, science, innovation, and community participation, capable of creating opportunities for García Rovira, projecting across Santander and Colombia, and building international cooperation relationships.',
    'quees.misionKicker': 'Operational purpose',
    'quees.misionTitle': 'Mission',
    'quees.misionText':
      'To articulate human, scientific, academic, institutional, and community capabilities to carry out research, education, innovation, conservation, and scientific tourism projects that help transform the conditions and opportunities of our territories.',
    'quees.filoKicker': 'Institutional philosophy',
    'quees.filoTitleHtml': 'Philosophy: <span class="filosofia-heading-accent">From "I" to "We".</span>',
    'quees.filoText':
      'We believe territorial development cannot depend exclusively on a single person, institution, or investment. It requires a community that recognizes its potential, builds trust, develops capabilities, and actively participates in its transformation. We understand partnerships as collaborative relationships among actors who contribute capabilities, knowledge, and opportunities.',
    'quees.filoPillarsAria': 'Principles of the From "I" to "We" philosophy',
    'quees.filoP1': 'Recognize potential',
    'quees.filoP2': 'Build trust',
    'quees.filoP3': 'Develop capabilities',
    'quees.filoP4': 'Participation & partnerships',

    /* Sección 7: Comunidad */
    'comunidad.eyebrow': 'Community · Collective construction',
    'comunidad.title': "SIE-X is yours too. Let's build it together.",
    'comunidad.lead':
      'The future of Macaravita and our region is not a task exclusive to institutions, scientists, or project leaders. It is a collective construction.',
    'comunidad.p1':
      'We want the residents of Macaravita, families, young people, farmers, entrepreneurs, and everyone who feels a bond with this territory to find in SIE-X a space to stay informed, participate, propose, and contribute.',
    'comunidad.p2':
      'We want to listen to the community, share our progress, learn about local initiatives, and build relationships that keep the project connected to the real needs and aspirations of the territory.',
    'comunidad.collageAria': 'Photographs of the Macaravita community',
    'comunidad.photo1Alt': 'Families, children, and residents of Macaravita gathered in the territory',
    'comunidad.photo1Caption': 'Families and community of Macaravita',
    'comunidad.photo1Aria': 'Enlarge photo: Families and community of Macaravita',
    'comunidad.photo2Alt': 'Local residents and leaders walking through the mountains of Macaravita',
    'comunidad.photo2Caption': 'Exploring the territory',
    'comunidad.photo2Aria': 'Enlarge photo: Exploring the territory',
    'comunidad.photo3Alt': 'Community dialogue and planning gathering about SIE-X in Macaravita',
    'comunidad.photo3Caption': 'Dialogue and initiatives',
    'comunidad.photo3Aria': 'Enlarge photo: Dialogue and initiatives',
    'comunidad.findTitle': 'What will you find here?',
    'comunidad.findTag': 'Participation · Information · Proposals',
    'comunidad.f1': 'News and project progress.',
    'comunidad.f2': 'Calendar of activities and gatherings.',
    'comunidad.f3': 'Open calls for children, youth, and adults.',
    'comunidad.f4': 'Stories of people from the region.',
    'comunidad.f5': 'Community initiatives and training opportunities.',
    'comunidad.f6': 'Spaces to submit proposals.',
    'comunidad.proposeKicker': 'Active participation',
    'comunidad.proposeTitle': 'A community that can also propose',
    'comunidad.proposeHtml':
      'Do you have an initiative to improve your rural district? Do you know of a community need that could become a project? Do you have a skill or knowledge you would like to share? <strong>SIE-X wants to hear from you.</strong>',
    'comunidad.proposeCta': 'Share your initiative',
    'comunidad.youthPhotoAlt': 'Children and young students of Macaravita greeting together in community',
    'comunidad.youthPhotoCaption': 'SIE-X Youth Space · Students of Macaravita',
    'comunidad.youthPhotoAria': 'Enlarge photo: Students of Macaravita',
    'comunidad.youthBadge': 'Protagonists of the territory',
    'comunidad.youthTitle': 'SIE-X Youth Space',
    'comunidad.youthText':
      'Young people are protagonists of territorial transformation. We want to bring them closer to science, astronomy, technology, research, and new training opportunities. Here they will find information about research clubs, activities, open calls, and projects.',
    'comunidad.youthTagsAria': 'Areas of SIE-X Youth Space',
    'comunidad.yt1': 'Research clubs',
    'comunidad.yt2': 'Activities',
    'comunidad.yt3': 'Open calls',
    'comunidad.yt4': 'Projects',

    /* Sección 8: Causas SIE-X */
    'causas.eyebrow': 'SIE-X Causes',
    'causas.descriptor': 'Small causes. Great strides for the territory.',
    'causas.title':
      "You don't need to change the world on your own. You can start by helping change a small part of it.",
    'causas.intro1Html':
      '<strong>Every major project is built with many contributions, decisions, and actions.</strong> At SIE-X, we believe great transformations can also begin with small contributions.',
    'causas.intro2':
      'That is why we created this space to present concrete needs and initiatives seeking the backing of people who believe in science, education, youth, and the development of our territories.',
    'causas.intro3':
      'Here you can explore each cause, see what we aim to achieve, how much is needed, and what outcome we expect to reach. You choose the cause you wish to support. We commit to keeping you informed of its progress and results.',
    'causas.demoBadge': 'Illustrative cause card · Not a live campaign',
    'causas.demoTitle': 'Help us bring astronomy closer to more children',
    'causas.demoDetail1Html':
      '<strong>Purpose:</strong> help more children and young people in Macaravita gain access to astronomical observation experiences, learning, and scientific outreach.',
    'causas.demoDetail2Html':
      '<strong>Intended use:</strong> educational materials, teaching resources, and supplies needed for training and stargazing sessions.',
    'causas.demoDisclaimer':
      'Illustrative funding goal: USD 500. Illustrative raised: USD 175. Illustrative progress: 35%. These figures are fictional and only show how information may be presented.',
    'causas.demoPctLabel': 'Illustrative progress',
    'causas.demoMeterAria': 'Illustrative demonstration progress',
    'causas.demoGoalLabel': 'Illustrative goal',
    'causas.demoRaisedLabel': 'Raised',
    'causas.demoRemainingLabel': 'Remaining',
    'causas.demoLockedBtn': 'Online contributions not yet enabled',
    'causas.demoConsultBtn': 'Inquire or express interest',
    'causas.listTitle': 'Potential initial causes',
    'causas.listPill': 'In development · Pending validation',
    'causas.seedStatus': 'In design',
    'causas.seed1': "Let's equip our science club.",
    'causas.seed2': 'Digital opportunities for youth.',
    'causas.seed3': 'A night under the stars.',
    'causas.seed4': "Let's study and protect our waters.",
    'causas.seed5': 'Sowing the future.',
    'causas.seed6': "Let's support our region's talent.",
    'causas.gov1Kicker': 'Transparency standard',
    'causas.gov1Title': 'Mandatory structure for every cause card',
    'causas.s1': 'Name of the cause and plain-language summary.',
    'causas.s2': 'Need to be addressed and beneficiary population.',
    'causas.s3': 'Concrete outcome to be funded.',
    'causas.s4': 'Itemized budget and total funding goal.',
    'causas.s5': 'Amount raised, remaining balance, and last update date.',
    'causas.s6': 'Funding timeframe and execution lead.',
    'causas.s7': 'Authorized mechanism for receiving and administering contributions.',
    'causas.s8': 'Rules for surplus funds, unmet goals, or cancellation of the initiative.',
    'causas.s9': 'Final report with receipts and evidence of execution.',
    'causas.gov2Kicker': 'Governance and legal safeguards',
    'causas.gov2Title': 'Control and compliance conditions',
    'causas.controlText':
      'Before enabling payments, Fundación Edbertho Leal Quirós and its advisors will define and validate: receiving entity, account ownership, accounting treatment, applicable receipts or certificates, applicable tax treatment, data protection, fraud prevention, terms of use, and refund or reallocation rules.',
    'causas.controlHighlight':
      'No tax benefits are announced without prior legal and accounting validation.',
    'causas.controlItHtml':
      '<strong>Controlled technical activation:</strong> online payments will be activated only after receiving written approval from the institutional lead and official details of the payment gateway or financial institution.',

    /* Sección 9: Dr. Edbertho Leal Quirós */
    'fundador.portraitAria': 'Portrait of Dr. Edbertho Leal Quirós',
    'fundador.photoAlt':
      'Dr. Edbertho Leal Quirós, Pure Physicist and Ph.D. in Nuclear Engineering, visionary of SIE-X',
    'fundador.photoCaption':
      'Dr. Edbertho Leal Quirós · Pure Physicist & Ph.D. in Nuclear Engineering',
    'fundador.photoZoomAria': 'Enlarge photo: Dr. Edbertho Leal Quirós',
    'fundador.photoRole': 'Pure Physicist & Ph.D. in Nuclear Engineering',
    'fundador.eyebrow': 'Founder · Visionary of SIE-X',
    'fundador.credsAria': 'Academic credentials and role in SIE-X',
    'fundador.cred1': 'Pure Physicist',
    'fundador.cred2': 'Ph.D. in Nuclear Engineering',
    'fundador.cred3': 'Visionary of SIE-X',
    'fundador.bio':
      "Dr. Edbertho Leal Quirós is one of Colombia's most distinguished international scientists in the fields of plasma physics, nuclear engineering, advanced cryogenics, and observational astrophysics. With a career spanning more than four decades at leading institutions across the United States, Europe, Japan, and Latin America, he conceived SIE-X as a scientific and strategic dream for Colombia: transforming Macaravita, Santander, into a world-class astronomical hub.",
    'fundador.quoteAria': 'Quote by Dr. Edbertho Leal Quirós',
    'fundador.quoteLabel': 'Scientific vision for Colombia',
    'fundador.quote':
      "“Colombia holds in its Andean peaks an unmatched window to the cosmos. SIE-X was born to unite world-class international science with our country's scientific sovereignty and the education of our future generations.”",
    'fundador.trajKicker': 'INTERNATIONAL TRAJECTORY',
    'fundador.trajHeadline': 'DECADES OF SCIENCE',
    'fundador.trajRegions': 'United States · Europe · Japan · Latin America',
    'fundador.trajListAria': 'Academic and research milestones of Dr. Edbertho Leal Quirós',
    'fundador.t1Tag': 'Doctorate',
    'fundador.t1Inst': 'Univ. of Missouri',
    'fundador.t1Degree': 'Ph.D. Nuclear',
    'fundador.t1Meta': 'Doctorate · United States',
    'fundador.t2Tag': "Master's",
    'fundador.t2Degree': 'M.Sc. Physics',
    'fundador.t2Meta': "Master's · Los Angeles, USA",
    'fundador.t3Tag': 'Colombia',
    'fundador.t3Inst': 'Universidad Nacional',
    'fundador.t3Degree': 'Physicist & M.Sc.',
    'fundador.t3Meta': 'Foundational Training · Colombia',
    'fundador.t4Tag': 'Research',
    'fundador.t4Degree': 'Researcher Level III',
    'fundador.t4Meta': 'Research · California, USA',

    /* Sección 10: Contacto (6 formularios) */
    'contacto.eyebrow': 'Contact · SIE-X institutional channels',
    'contacto.title': 'Connect with SIE-X according to your need or proposal',
    'contacto.subtitle':
      'Select the corresponding form to contact Fundación Edbertho Leal Quirós and the Macaravita Astrophysical Observatory team.',
    'contacto.sidebarAria': 'Available contact channels',
    'contacto.directTitle': 'SIE-X direct channel',
    'contacto.tablistAria': 'Required SIE-X forms',
    'contacto.tab1Name': 'General contact',
    'contacto.tab1Hint': 'General inquiries · Consent & antispam',
    'contacto.tab2Name': 'Get involved',
    'contacto.tab2Hint': 'Profile, organization, area & contribution',
    'contacto.tab3Name': 'Propose an initiative',
    'contacto.tab3Hint': 'Community, district, need & population',
    'contacto.tab4Name': 'Partnerships',
    'contacto.tab4Hint': 'Organizations, collaboration & proposal',
    'contacto.tab5Name': 'Press',
    'contacto.tab5Hint': 'Media, journalists, topic & deadline',
    'contacto.tab6Name': 'Newsletter',
    'contacto.tab6Hint': 'Subscription & unsubscribe mechanism',
    'contacto.sidebarLocation': 'Macaravita, García Rovira Province, Santander, Colombia.',
    'contacto.privacyLink': 'View privacy and data notice',

    /* Formulario 01 · Contacto general */
    'f1.kicker': 'Form 01 / 06',
    'f1.title': 'General contact',
    'f1.formTitle': 'General contact',
    'f1.desc': 'Send us your general questions or messages with antispam verification and data consent.',
    'f1.lblNombre': 'Name <span class="siex-req">*</span>',
    'f1.phNombre': 'Your full name',
    'f1.lblCorreo': 'Email address <span class="siex-req">*</span>',
    'f1.phCorreo': 'name@email.com',
    'f1.lblTema': 'Topic <span class="siex-req">*</span>',
    'f1.phTema': 'e.g. Information about SIE-X',
    'f1.lblUbicacion': 'Country / city <span class="siex-req">*</span>',
    'f1.phUbicacion': 'e.g. Colombia · Macaravita',
    'f1.lblMensaje': 'Message <span class="siex-req">*</span>',
    'f1.phMensaje': 'Write your inquiry or message here...',
    'f1.phAntispam': 'Total',
    'f1.refreshAria': 'Generate another antispam challenge',
    'f1.refreshTitle': 'Change math question',
    'f1.consent':
      'I accept the processing of my personal data by Fundación Edbertho Leal Quirós solely to respond to this message.',
    'f1.submit': 'Send message',

    /* Formulario 02 · Participa */
    'f2.kicker': 'Form 02 / 06',
    'f2.title': 'Get involved in SIE-X',
    'f2.formTitle': 'Get involved',
    'f2.desc': 'Tell us about your profile, area of interest, and how you would like to contribute to territorial development.',
    'f2.lblContacto': 'Contact details (name and email/phone) <span class="siex-req">*</span>',
    'f2.phContacto': 'Name · email@domain.com · phone',
    'f2.lblPerfil': 'Profile <span class="siex-req">*</span>',
    'f2.optPerfil0': 'Select your profile',
    'f2.optPerfil1': 'Student / Youth',
    'f2.optPerfil2': 'Teacher / Researcher',
    'f2.optPerfil3': 'Professional / Technician',
    'f2.optPerfil4': 'Community member',
    'f2.optPerfil5': 'Entrepreneur / Productive sector',
    'f2.optPerfil6': 'Volunteer / Other',
    'f2.lblOrg': 'Organization <span class="siex-optional">(or independent)</span>',
    'f2.phOrg': 'Institution, collective, or independent',
    'f2.lblArea': 'Area of interest <span class="siex-req">*</span>',
    'f2.optArea0': 'Select an area',
    'f2.optArea1': 'Astrophysical observatory',
    'f2.optArea2': 'Hybrid planetarium & outreach',
    'f2.optArea3': 'Environmental laboratories',
    'f2.optArea4': 'Education and technological training',
    'f2.optArea5': 'Scientific and nature tourism',
    'f2.optArea6': 'Community and research clubs',
    'f2.lblContrib': 'Type of contribution <span class="siex-req">*</span>',
    'f2.optContrib0': 'Select how you wish to contribute',
    'f2.optContrib1': 'Volunteering',
    'f2.optContrib2': 'Training / Mentoring',
    'f2.optContrib3': 'Scientific or technical research',
    'f2.optContrib4': 'Community outreach or coordination',
    'f2.optContrib5': 'Other contribution',
    'f2.lblPropuesta': 'Proposal <span class="siex-req">*</span>',
    'f2.phPropuesta': 'Describe how you would like to participate or contribute to SIE-X...',
    'f2.consent':
      'I authorize Fundación Edbertho Leal Quirós to contact me and coordinate my participation in SIE-X.',
    'f2.submit': 'Submit application',

    /* Formulario 03 · Propón una iniciativa */
    'f3.kicker': 'Form 03 / 06',
    'f3.title': 'Propose an initiative',
    'f3.formTitle': 'Propose an initiative',
    'f3.desc':
      'Share a community need or initiative from your rural district or municipality to be reviewed with the SIE-X team.',
    'f3.lblNombre': 'Name <span class="siex-req">*</span>',
    'f3.phNombre': 'Your full name',
    'f3.lblVereda': 'Community / rural district <span class="siex-req">*</span>',
    'f3.phVereda': 'e.g. Rural district / town center of Macaravita',
    'f3.lblNecesidad': 'Need <span class="siex-req">*</span>',
    'f3.phNecesidad': 'What challenge or need does it seek to address?',
    'f3.lblPoblacion': 'Population <span class="siex-req">*</span>',
    'f3.phPoblacion': 'e.g. Children, youth, rural families...',
    'f3.lblDescripcion': 'Description <span class="siex-req">*</span>',
    'f3.phDescripcion': 'Explain what the initiative involves and its expected impact...',
    'f3.lblDatos': 'Contact details <span class="siex-req">*</span>',
    'f3.phDatos': 'Email address and/or phone number',
    'f3.consent':
      'I authorize SIE-X and Fundación Edbertho Leal Quirós to review this initiative and contact me for further details.',
    'f3.submit': 'Submit initiative',

    /* Formulario 04 · Alianzas */
    'f4.kicker': 'Form 04 / 06',
    'f4.title': 'Institutional partnerships',
    'f4.formTitle': 'Partnerships',
    'f4.desc':
      'Let us connect capabilities across universities, companies, public institutions, and international cooperation.',
    'f4.lblOrg': 'Organization <span class="siex-req">*</span>',
    'f4.phOrg': 'Name of entity or organization',
    'f4.lblTipo': 'Type of entity <span class="siex-req">*</span>',
    'f4.optTipo0': 'Select entity type',
    'f4.optTipo1': 'University / Research center',
    'f4.optTipo2': 'Company / Private sector',
    'f4.optTipo3': 'Public entity / Government',
    'f4.optTipo4': 'Foundation / Social organization',
    'f4.optTipo5': 'International cooperation',
    'f4.optTipo6': 'Other entity',
    'f4.lblPersona': 'Contact person <span class="siex-req">*</span>',
    'f4.phPersona': 'Name and role',
    'f4.lblArea': 'Area of collaboration <span class="siex-req">*</span>',
    'f4.optArea0': 'Select area',
    'f4.optArea1': 'Scientific research and astronomy',
    'f4.optArea2': 'Education, training, and research clubs',
    'f4.optArea3': 'Technology and innovation',
    'f4.optArea4': 'Environmental conservation and monitoring',
    'f4.optArea5': 'Scientific tourism and productive development',
    'f4.optArea6': 'Technical or financial cooperation',
    'f4.lblPropuesta': 'Proposal <span class="siex-req">*</span>',
    'f4.phPropuesta': 'Describe the collaboration proposal, capabilities, and expected scope...',
    'f4.lblDatos': 'Contact details <span class="siex-req">*</span>',
    'f4.phDatos': 'Institutional email, phone, and country/city',
    'f4.consent':
      'I authorize Fundación Edbertho Leal Quirós to use these details to coordinate partnership conversations.',
    'f4.submit': 'Send partnership proposal',

    /* Formulario 05 · Prensa */
    'f5.kicker': 'Form 05 / 06',
    'f5.title': 'Press and media',
    'f5.formTitle': 'Press',
    'f5.desc': 'Channel for interviews, official press materials, spokespeople, and media coverage of SIE-X.',
    'f5.lblMedio': 'Media outlet <span class="siex-req">*</span>',
    'f5.phMedio': 'e.g. Radio, print, or digital outlet',
    'f5.lblPeriodista': 'Journalist <span class="siex-req">*</span>',
    'f5.phPeriodista': "Journalist's full name",
    'f5.lblContacto': 'Contact <span class="siex-req">*</span>',
    'f5.phContacto': 'Direct email and phone',
    'f5.lblFecha': 'Required date <span class="siex-req">*</span>',
    'f5.lblTema': 'Topic <span class="siex-req">*</span>',
    'f5.phTema': 'e.g. Interview about the Macaravita Astrophysical Observatory',
    'f5.lblSolicitud': 'Request description <span class="siex-req">*</span>',
    'f5.phSolicitud': 'Specify the angle, required format, and proposed schedule...',
    'f5.consent':
      'I authorize the processing of my contact details to handle this press inquiry.',
    'f5.submit': 'Send press request',

    /* Formulario 06 · Boletín */
    'f6.kicker': 'Form 06 / 06',
    'f6.title': 'SIE-X Newsletter',
    'f6.formTitle': 'Newsletter Subscription',
    'f6.desc':
      'Receive news, territorial progress, open calls, and SIE-X results with an unsubscribe option available at any time.',
    'f6.lblCorreo': 'Email address <span class="siex-req">*</span>',
    'f6.phCorreo': 'name@email.com',
    'f6.lblNombre': 'Name <span class="siex-optional">(optional)</span>',
    'f6.phNombre': 'Your name',
    'f6.lblPais': 'Country <span class="siex-optional">(optional)</span>',
    'f6.phPais': 'e.g. Colombia',
    'f6.consent':
      'I consent to receive the SIE-X newsletter sent by Fundación Edbertho Leal Quirós and understand that I can unsubscribe at any time.',
    'f6.submit': 'Subscribe to newsletter',
    'f6.copyRequest': 'Copy request',
    'f6.unsubAria': 'Newsletter unsubscribe mechanism',
    'f6.unsubTitle': 'Newsletter unsubscribe mechanism',
    'f6.unsubNote':
      'Every issue includes a direct unsubscribe link. You can also request immediate removal by entering your email here:',
    'f6.unsubLabel': 'Email address to unsubscribe',
    'f6.unsubPh': 'Registered email to unsubscribe',
    'f6.unsubBtn': 'Request unsubscribe',

    /* Acción compartida */
    'form.copySummary': 'Copy summary',

    /* Modal de privacidad */
    'privacy.title': 'Privacy and Data Processing Notice',
    'privacy.sub': 'Fundación Edbertho Leal Quirós · Base draft subject to legal review',
    'privacy.closeAria': 'Close privacy notice',
    'privacy.p1Html':
      'Personal data submitted through SIE-X forms will be used by <strong>Fundación Edbertho Leal Quirós</strong> solely to respond to inquiries, manage participation requests, community initiatives, partnerships, press inquiries, or newsletter distribution in accordance with Colombian personal data protection law (Law 1581 of 2012).',
    'privacy.p2Html':
      'Data subjects may exercise their rights to access, update, rectify, or delete their data (including unsubscribing from the newsletter) by writing to <a class="contacto-brand-mail" href="mailto:contacto@proyectosiex.org">contacto@proyectosiex.org</a>. This base draft must be replaced with the final Privacy Policy approved by the legal team before production launch.',

    /* Lightbox */
    'lightbox.defaultTitle': 'Macaravita Sky',
    'lightbox.closeAria': 'Close enlarged image',
    'lightbox.prevAria': 'Previous photograph',
    'lightbox.nextAria': 'Next photograph',

    /* Pie de página */
    'footer.title': 'SIE-X · Macaravita Astrophysical Observatory',
    'footer.sub': 'Fundación Edbertho Leal Quirós · Macaravita, Santander, Colombia',
    'footer.privacy': 'Privacy & data',
    'footer.replayIntro': 'Watch entry animation',
  });

  /* Mensajes dinámicos usados por módulos JS en ambos idiomas */
  const DYN = Object.freeze({
    es: Object.freeze({
      'lang.switchAria': 'Cambiar idioma a inglés',
      'lang.switchTitle': 'Cambiar idioma (ES / EN)',
      'carousel.pause': 'Pausar recorrido automático',
      'carousel.resume': 'Activar recorrido automático',
      'causas.paymentsDisabled': 'Pagos deshabilitados · Validación institucional pendiente',
      'causas.gatewayAuthorized': 'Pasarela autorizada: {provider}',
      'causas.gatewayFallback': 'Habilitada',
      'causas.supportCause': 'Apoyar esta causa',
      'form.antispamPrompt': 'Verificación antispam: ¿Cuánto es {a} + {b}?',
      'form.summaryHeader': 'Formulario: {title}',
      'form.defaultTitle': 'Solicitud SIE-X',
      'form.copySuccess': 'Resumen copiado al portapapeles. Puedes enviarlo a {email}.',
      'form.copyError': 'No fue posible copiar automáticamente. Envía tu solicitud a {email}.',
      'form.antispamError': 'La respuesta de verificación antispam no coincide. Intenta nuevamente.',
      'form.postSuccess': 'Tu solicitud fue registrada correctamente. Gracias por escribir a SIE-X.',
      'form.postError': 'No se pudo enviar automáticamente. Usa el correo {email} o copia el resumen.',
      'form.mailtoReady':
        'Se preparó tu envío de "{title}" para {email}. Si usas correo web, también puedes pulsar "Copiar resumen".',
      'form.unsubInvalid': 'Ingresa un correo válido para gestionar la baja del boletín.',
      'form.unsubSubject': 'SIE-X · Solicitud de baja del boletín',
      'form.unsubBody':
        'Solicito la baja inmediata del boletín informativo de SIE-X para el correo: {email}',
      'form.unsubReady': 'Se preparó la solicitud de baja para {email} dirigida a {emailTo}.',
    }),
    en: Object.freeze({
      'lang.switchAria': 'Switch language to Spanish',
      'lang.switchTitle': 'Switch language (ES / EN)',
      'carousel.pause': 'Pause automatic tour',
      'carousel.resume': 'Resume automatic tour',
      'causas.paymentsDisabled': 'Payments disabled · Institutional validation pending',
      'causas.gatewayAuthorized': 'Authorized gateway: {provider}',
      'causas.gatewayFallback': 'Enabled',
      'causas.supportCause': 'Support this cause',
      'form.antispamPrompt': 'Antispam check: What is {a} + {b}?',
      'form.summaryHeader': 'Form: {title}',
      'form.defaultTitle': 'SIE-X Request',
      'form.copySuccess': 'Summary copied to clipboard. You can send it to {email}.',
      'form.copyError': 'Could not copy automatically. Please send your request to {email}.',
      'form.antispamError': 'The antispam check answer does not match. Please try again.',
      'form.postSuccess': 'Your request has been recorded successfully. Thank you for writing to SIE-X.',
      'form.postError': 'Automatic submission failed. Please email {email} or copy the summary.',
      'form.mailtoReady':
        'Your "{title}" draft for {email} is ready. If you use webmail, you can also click "Copy summary".',
      'form.unsubInvalid': 'Please enter a valid email address to unsubscribe from the newsletter.',
      'form.unsubSubject': 'SIE-X · Newsletter unsubscribe request',
      'form.unsubBody':
        'I request immediate removal from the SIE-X newsletter for the email address: {email}',
      'form.unsubReady': 'The unsubscribe request for {email} addressed to {emailTo} is ready.',
    }),
  });

  const ATTR_BINDINGS = [
    ['data-i18n-placeholder', 'placeholder'],
    ['data-i18n-aria-label', 'aria-label'],
    ['data-i18n-title', 'title'],
    ['data-i18n-alt', 'alt'],
    ['data-i18n-sky-alt', 'data-sky-alt'],
    ['data-i18n-sky-caption', 'data-sky-caption'],
    ['data-i18n-form-title', 'data-form-title'],
    ['data-i18n-roledescription', 'aria-roledescription'],
  ];

  const originals = {
    meta: {},
    text: new Map(),
    html: new Map(),
    attrs: new Map(),
  };

  let currentLang = 'es';
  let snapshotTaken = false;

  function captureSpanishOriginals() {
    if (snapshotTaken) return;
    snapshotTaken = true;

    originals.meta.title = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const ogLocale = document.querySelector('meta[property="og:locale"]');
    const ogTitle = document.querySelector('meta[property="og:title"]');
    const ogDesc = document.querySelector('meta[property="og:description"]');
    const ogImgAlt = document.querySelector('meta[property="og:image:alt"]');
    const twTitle = document.querySelector('meta[name="twitter:title"]');
    const twDesc = document.querySelector('meta[name="twitter:description"]');

    if (metaDesc) originals.meta.description = metaDesc.getAttribute('content') || '';
    if (ogLocale) originals.meta.ogLocale = ogLocale.getAttribute('content') || 'es_CO';
    if (ogTitle) originals.meta.ogTitle = ogTitle.getAttribute('content') || '';
    if (ogDesc) originals.meta.ogDescription = ogDesc.getAttribute('content') || '';
    if (ogImgAlt) originals.meta.ogImageAlt = ogImgAlt.getAttribute('content') || '';
    if (twTitle) originals.meta.twitterTitle = twTitle.getAttribute('content') || '';
    if (twDesc) originals.meta.twitterDescription = twDesc.getAttribute('content') || '';

    document.querySelectorAll('[data-i18n]').forEach((el) => {
      originals.text.set(el, el.textContent);
    });

    document.querySelectorAll('[data-i18n-html]').forEach((el) => {
      originals.html.set(el, el.innerHTML);
    });

    ATTR_BINDINGS.forEach(([dataAttr, targetAttr]) => {
      document.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
        if (!originals.attrs.has(el)) originals.attrs.set(el, {});
        originals.attrs.get(el)[targetAttr] = el.getAttribute(targetAttr) || '';
      });
    });
  }

  function updateMeta(lang) {
    const isEn = lang === 'en';
    document.documentElement.lang = lang;
    document.title = isEn ? EN['meta.title'] : originals.meta.title;

    const pairs = [
      ['meta[name="description"]', isEn ? EN['meta.description'] : originals.meta.description],
      ['meta[property="og:locale"]', isEn ? 'en_US' : originals.meta.ogLocale],
      ['meta[property="og:title"]', isEn ? EN['meta.ogTitle'] : originals.meta.ogTitle],
      ['meta[property="og:description"]', isEn ? EN['meta.ogDescription'] : originals.meta.ogDescription],
      ['meta[property="og:image:alt"]', isEn ? EN['meta.ogImageAlt'] : originals.meta.ogImageAlt],
      ['meta[name="twitter:title"]', isEn ? EN['meta.twitterTitle'] : originals.meta.twitterTitle],
      ['meta[name="twitter:description"]', isEn ? EN['meta.twitterDescription'] : originals.meta.twitterDescription],
    ];

    pairs.forEach(([selector, val]) => {
      if (typeof val !== 'string') return;
      const node = document.querySelector(selector);
      if (node) node.setAttribute('content', val);
    });
  }

  function syncSwitchControl(lang) {
    const btn = document.getElementById('btn-lang-switch');
    if (!btn) return;
    const isEn = lang === 'en';
    btn.setAttribute('aria-checked', String(isEn));
    btn.setAttribute('aria-label', t('lang.switchAria'));
    btn.setAttribute('title', t('lang.switchTitle'));
  }

  function applyDOMTranslations(lang) {
    captureSpanishOriginals();
    const isEn = lang === 'en';

    originals.text.forEach((esVal, el) => {
      const key = el.getAttribute('data-i18n');
      if (isEn && key && Object.prototype.hasOwnProperty.call(EN, key)) {
        el.textContent = EN[key];
      } else {
        el.textContent = esVal;
      }
    });

    originals.html.forEach((esHtml, el) => {
      const key = el.getAttribute('data-i18n-html');
      if (isEn && key && Object.prototype.hasOwnProperty.call(EN, key)) {
        el.innerHTML = EN[key];
      } else {
        el.innerHTML = esHtml;
      }
    });

    ATTR_BINDINGS.forEach(([dataAttr, targetAttr]) => {
      document.querySelectorAll(`[${dataAttr}]`).forEach((el) => {
        const key = el.getAttribute(dataAttr);
        const origMap = originals.attrs.get(el) || {};
        if (isEn && key && Object.prototype.hasOwnProperty.call(EN, key)) {
          el.setAttribute(targetAttr, EN[key]);
        } else if (Object.prototype.hasOwnProperty.call(origMap, targetAttr)) {
          el.setAttribute(targetAttr, origMap[targetAttr]);
        }
      });
    });

    updateMeta(lang);
    syncSwitchControl(lang);
  }

  function t(key, params) {
    const dict = DYN[currentLang] || DYN.es;
    let template =
      (dict && Object.prototype.hasOwnProperty.call(dict, key) && dict[key]) ||
      (DYN.es && Object.prototype.hasOwnProperty.call(DYN.es, key) && DYN.es[key]) ||
      key;
    if (params && typeof template === 'string') {
      Object.keys(params).forEach((k) => {
        template = template.replace(new RegExp(`\\{${k}\\}`, 'g'), String(params[k]));
      });
    }
    return template;
  }

  function persistLang(lang) {
    try {
      window.localStorage.setItem(STORAGE_KEY, lang);
    } catch (_) {}
  }

  function resolveInitialLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlLang = (params.get('lang') || '').toLowerCase();
      if (SUPPORTED.includes(urlLang)) return urlLang;
    } catch (_) {}

    try {
      const saved = (window.localStorage.getItem(STORAGE_KEY) || '').toLowerCase();
      if (SUPPORTED.includes(saved)) return saved;
    } catch (_) {}

    return 'es';
  }

  function setLang(nextLang, options = {}) {
    const { persist = true } = options;
    const normalized = SUPPORTED.includes(nextLang) ? nextLang : 'es';
    currentLang = normalized;
    if (persist) persistLang(normalized);
    applyDOMTranslations(normalized);
    window.dispatchEvent(new CustomEvent('siex:langchange', { detail: { lang: normalized } }));
    return normalized;
  }

  function toggleLang() {
    return setLang(currentLang === 'es' ? 'en' : 'es');
  }

  window.SIEXI18n = Object.freeze({
    getLang: () => currentLang,
    setLang,
    toggleLang,
    t,
  });

  function init() {
    captureSpanishOriginals();

    const switchBtn = document.getElementById('btn-lang-switch');
    if (switchBtn) {
      switchBtn.addEventListener('click', () => {
        toggleLang();
      });
    }

    const initial = resolveInitialLang();
    setLang(initial, { persist: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init, { once: true });
  } else {
    init();
  }
})();
