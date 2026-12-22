/* =====================================================================
   Ryan Jian: single source of truth for the whole site.
   Every page renders from window.RJ. Add or edit entries here only.
   Schema is documented in README.md.

   Inline tokens inside any text field:
     {p:person-id}         hover card for a person in RJ.people
     {p:person-id|Label}   same, with custom link text
     {o:org-id} / {o:org-id|Label}   hover card for an org in RJ.orgs
   ===================================================================== */
(function () {
  'use strict';

  var profile = {
    name: 'Ryan Jian',
    focus: 'I build medical devices, medical robots, and brain-computer interfaces.',
    school: 'Troy High School',
    program: 'Engineering Pathway',
    city: 'SoCal',
    classOf: '2028',
    field: 'Bioengineering',
    email: 'ryan.huskyboy@gmail.com',
    languages: ['English', 'Mandarin', 'Taiwanese (limited working proficiency)'],
    updated: 'November 2026',
    links: [
      { label: 'GitHub', url: 'https://github.com/RJ2020bro' },
      { label: 'Project Emotif (live)', url: 'https://rj2020bro.github.io/emotif/' },
      { label: 'BioShip (live)', url: 'https://rj2020bro.github.io/bioship/' },
      { label: 'LinkedIn', url: 'https://linkedin.com/in/ryan-jian' },
      /* TODO(Ryan): replace the two null urls below with your channel links,
         e.g. 'https://www.youtube.com/@YOUR_HANDLE' and 'https://www.instagram.com/YOUR_HANDLE'.
         Links with url:null render as "link soon" everywhere. */
      { label: 'YouTube', url: null, todo: true },
      { label: 'Instagram', url: null, todo: true }
    ]
  };

  /* Categories: label and the CSS custom property used for its color dot. */
  var categories = {
    research:    { label: 'Research' },
    engineering: { label: 'Engineering' },
    leadership:  { label: 'Leadership' },
    service:     { label: 'Service' },
    music:       { label: 'Music' },
    athletics:   { label: 'Athletics' },
    award:       { label: 'Awards' },
    publication: { label: 'Publications' },
    academics:   { label: 'Academics' },
    conference:  { label: 'Conferences' },
    travel:      { label: 'Travel' }
  };

  var people = {
    'xiwei-wu':       { name: 'Dr. Xiwei Wu', role: 'Research mentor, City of Hope', note: 'Designed the overall Visium HD project, provided the data, notebooks, and nucleus segmentation, and reviews my results.' },
    'tasha-barr':     { name: 'Dr. Tasha Barr', role: 'University Lab Partners', note: 'Guided Team Renata. Teammates did the wet-lab work under her guidance.' },
    'silavong':       { name: 'Mrs. Hanyin Silavong', role: 'OCSEF advisor, Troy High School', note: 'Advised the robotic swarm project for the Orange County Science and Engineering Fair.' },
    'avinash-lee':    { name: 'Avinash Lee', role: 'Teammate, The Breathing Ground', note: 'NASA Space Apps Challenge 2026.' },
    'tsz-liang':      { name: 'Tsz Liang', role: 'Teammate, The Breathing Ground', note: 'NASA Space Apps Challenge 2026.' },
    'ismail-churaev': { name: 'Ismail Churaev', role: 'Teammate, The Breathing Ground', note: 'NASA Space Apps Challenge 2026.' },
    'daniel-li':      { name: 'Daniel Li', role: 'Teammate, The Breathing Ground', note: 'NASA Space Apps Challenge 2026.' },
    'pratheek-danam': { name: 'Pratheek Danam', role: 'Teammate, The Breathing Ground', note: 'NASA Space Apps Challenge 2026.' },
    'brooke-li':      { name: 'Brooke Li', role: 'Co-organizer, LA Tech Week Hackathon', note: 'Co-organized and co-hosted the hackathon, Oct 2026.' },
    'tsz-steven-liang': { name: 'Tsz Steven Liang', role: 'Co-organizer, LA Tech Week Hackathon', note: 'Co-organized and co-hosted the hackathon, Oct 2026.' }
  };

  var orgs = {
    'city-of-hope': { name: 'City of Hope', note: 'Duarte, California. Where I work on Visium HD spatial transcriptomics of lung adenocarcinoma.' },
    'flexiv':       { name: 'Flexiv Robotics', note: 'Robotics company in Silicon Valley. Robotics intern, Jul–Aug 2026.' },
    'ulp':          { name: 'University Lab Partners', note: 'California. Home of iGEM Team Renata.' },
    'igem':         { name: 'iGEM', note: 'The international Genetically Engineered Machine competition. Team Renata earned a Silver Medal at the 2026 Grand Jamboree.' },
    'nss':          { name: 'National Space Society', note: 'Runs the Space Settlement Design Contest. Our team placed first.' },
    'rec':          { name: 'REC Foundation', note: 'Runs the Aerial Drone Competition. National First Place Coding Award.' },
    'space-apps':   { name: 'NASA International Space Apps Challenge', note: '2026 Chino Hills local event, "Dancing with the SARs" challenge.' },
    'robosub':      { name: 'RoboSub', note: 'Autonomous submarine competition. Semifinalist in 2025 and 2026.' },
    'science-club': { name: 'The Science Club', note: 'Student organization I co-founded in Nov 2024. 500+ students in California and Washington.' },
    'iexplore':     { name: 'iExplore', note: 'Music outreach. Monthly piano concerts at senior living homes.' },
    'tweb':         { name: 'TWEB', note: 'Troy Web Development Club, a student web studio. President since Oct 2025. The club was founded in 2023.' },
    'neurotendrils':{ name: 'NeuroTendrils', note: '501(c)(3) nonprofit I founded in Mar 2025. Raised $20,000 for free, open BCI tools.' },
    'troy':         { name: 'Troy High School', note: 'SoCal. Engineering Pathway, Class of 2028.' },
    'ocsef':        { name: 'Orange County Science and Engineering Fair', note: 'Biomedical Engineering Honorable Mention in 2026; competing again in 2027.' },
    'aimi':         { name: 'Stanford AIMI', note: 'Two-week virtual summer research program, Session B, July 6–17, 2026.' }
  };

  /* -------------------------------------------------------------------
     ENTRIES. Dates: 'YYYY-MM' or 'YYYY'. end: 'present', a date, or null
     (single moment). start:null means undated. Optional fields:
     when (display override), status ('ongoing'|'planned'|'pending'|
     'upcoming'|'in preparation'|'submitted'), project (project id),
     level ('school'|'regional'|'state'|'national'|'international', only
     where a source states it), place (award placement), field (award
     group), page (preferred page for jump links).
     ------------------------------------------------------------------- */
  var entries = [
    /* ----- Research ----- */
    { id: 'emotif', title: 'Project Emotif', org: 'Independent research', role: 'Independent researcher, brain-computer interface',
      start: '2025', end: 'present', category: ['research', 'engineering'], project: 'emotif', page: 'research',
      tags: ['EEG', 'BCI', 'signal processing', 'machine learning', 'closed loop', 'Unreal Engine 5', 'JavaScript', 'Python'],
      summary: 'I designed and built a closed-loop EEG system that reads emotional state from a 5-channel consumer headset, after measuring and removing the blink and jaw-muscle signals that fool most decoders. Then I tested what consumer-EEG emotion decoders actually learn: with the face removed, every model fell to chance on games it had not seen, so most published accuracy reflects the stimulus, not the emotion.',
      details: [
        'Per-window cleaning: every 2-second window measures blink and jaw activity at each electrode (AF3, AF4, T7, T8, Pz on an Emotiv Insight) and regresses out what that activity explains.',
        'On 28 held-out GAMEEMO participants, the face\'s share of decoder output fell from 29–36% to 6–9% while valence and arousal stayed above chance within games.',
        'Cross-stimulus test: trained on one pair of games and tested on another with the same labels, every decoder (linear, tree, and neural network) fell to chance, valence AUC 0.63–0.79 within games versus 0.47–0.50 across (permutation p = 0.58). A bigger network gained 10 points within games and nothing across them.',
        'Closed-loop audit: a small injected jaw clench changed the world\'s weather in 67% of windows with the standard pipeline, 38% after cleaning, and 25% brain-only (all 28 people, p = 1.5e-8).',
        'Audited published claims that EEG detects depression with over 90% accuracy: on new people, depression, anxiety, and sleepiness were at chance from the brain alone, and letting one person\'s windows into both training and test inflated results to 82–92%.',
        'Built a closed-loop 3D world (browser, and Unreal Engine 5 over OSC) whose light and weather follow the decoded state, with a sham control, and Emotif Voyage, a 360° VR version where calming down is how you clear each stage.'
      ],
      numbers: ['5 channels', '28 held-out participants', '29–36% to 6–9% face share', 'AUC 0.79 → 0.50 on unseen games', '13 of 17, p = 0.002', '93.4% artifact detector', '1e-8 agreement'],
     
      links: [{ label: 'Open live (built-in simulator, no headset needed)', url: 'https://rj2020bro.github.io/emotif/' }, { label: 'Source on GitHub', url: 'https://github.com/RJ2020bro/emotif' }, { label: 'Emotif Voyage (VR)', url: 'https://rj2020bro.github.io/emotif-voyage/' }], people: [], featured: true },

    { id: 'emotif-voyage', title: 'Emotif Voyage', org: 'Project Emotif', role: 'Creator and developer',
      start: '2026-11', end: 'present', category: ['engineering', 'research'], project: 'emotif-voyage', page: 'projects',
      tags: ['VR', 'WebXR', 'three.js', 'TypeScript', 'EEG', 'neurofeedback'],
      summary: 'A 360° VR sailing world driven by the brain-only Emotif decoder. You stand on the deck of a ship, and the sea, sky, and weather are built from your brain state every two seconds. Seas of stress, anxiety, anger, or low mood become stages you clear only by calming down.',
      details: [
        'Runs in the browser and in VR headsets through WebXR (Meta Quest, Apple Vision Pro), with a simulated mind when no headset is connected.',
        'Regulation stages: a headwind holds the ship until a calm meter fills, which only moves while decoded calm is above an adaptive personal bar, with a 6-breaths-per-minute pace in the swell.',
        'Brain-only control: sustained focus steers and relaxing trims sail; control freezes whenever the face is active, so blinking or clenching does nothing.',
        'A yoked sham control replays a recorded session so pacing and stages stay real while the link to the live brain is cut.',
        'A logbook records seconds per stage and exports CSV, so each session is a measured record of how fast you regulate.'
      ],
      numbers: ['360° VR', '12 sea traditions', 'yoked sham control'],
      links: [{ label: 'Open live', url: 'https://rj2020bro.github.io/emotif-voyage/' }, { label: 'Source on GitHub', url: 'https://github.com/RJ2020bro/emotif-voyage' }], people: [], featured: false },

    { id: 'emotif-study', title: 'Emotif human study', org: 'Project Emotif', role: 'Principal investigator (student)',
      start: '2026', end: 'present', when: 'Fall 2026 – present', status: 'ongoing', category: ['research'], project: 'emotif', page: 'research',
      tags: ['IRB-reviewed', 'pre-registered', 'OSF', 'human subjects'],
      summary: 'I designed and am running a pre-registered (OSF), IRB-reviewed study with 20 participants: a 28-minute personal calibration for six states, a closed-loop session versus sham, and optional 14 days of 3-minute check-ins.',
      details: [
        'Calibration covers six states: calm, stress, anxiety, anger, low mood, and drowsiness.',
        'A state is shown live only if it beats 199 label shuffles on a round it never saw, with a face-only reference as a control.',
        'My AP Biology teacher reviewed my IRB materials.'
      ],
      numbers: ['20 participants', '28-minute calibration', '6 states', '199 label shuffles', '14 days of 3-minute check-ins'],
      links: [], people: [], featured: false },

    { id: 'emotif-phase2', title: 'Emotif phase 2: measuring the face directly', org: 'Project Emotif', role: 'Independent researcher',
      start: '2027', end: null, when: 'Planned for 2027', status: 'planned', category: ['research'], project: 'emotif', page: 'research',
      tags: ['EOG', 'EMG', 'hardware', 'stress'],
      summary: 'Next, I plan to add low-cost EOG (eye) and EMG (jaw) reference channels to the headset so the face\'s share of the decoder is measured against ground truth instead of estimated from the EEG alone, starting with within-person stress.',
      details: ['Any extra amplifier touching a person will run on battery only, with the laptop unplugged from mains during recording.', 'Research proposal for MIT THINK Scholars, January 2027.'],
      numbers: [], links: [], people: [], featured: false },

    { id: 'coh', title: 'Single-cell reconstruction of Visium HD spatial transcriptomics', org: '{o:city-of-hope}', role: 'Research student, mentored by {p:xiwei-wu}',
      start: '2026-07', end: 'present', status: 'ongoing', category: ['research'], page: 'research',
      tags: ['spatial transcriptomics', 'Visium HD', 'Scanpy', 'TensorFlow', 'StarDist', 'bin2cell', 'lung adenocarcinoma', 'CD8 T cells'],
      summary: 'I rebuilt 202,312 single cells from a Visium HD scan of a human lung adenocarcinoma section, filtered to about 172,750, to map where cytotoxic CD8 T cells sit relative to tumor cells across tumor grades. Infiltration turned out patchy, not broad, and I flagged a likely signal-spillover artifact that needs a sensitivity test.',
      details: [
        'Built the Python analysis environment (Scanpy, TensorFlow, StarDist, bin2cell) and paired my mentor\'s StarDist nucleus segmentation with bin2cell to reconstruct cells.',
        'Ran pathology registration and reference annotation against the LuCA lung cell atlas, which filtered the data to about 172,750 cells.',
        'CD8 T cells sat a median of 14 micrometers from the nearest tumor cell in G2 tumor versus 37 micrometers in G3.',
        'At a median of 70 UMIs per cell, exhaustion markers such as PDCD1 and CTLA4 cannot be measured per cell, so I moved that analysis to neighborhood-level pseudobulk.',
        'Found 2,199 CD8 T cell candidates close to tumor, while most tumor cells had no CD8 cell nearby: focal, not broad, infiltration.',
        'Traced a cross-platform cell-count mismatch to floating-point drift between operating systems.',
        'Flagged a likely bin-spillover artifact (the tumor marker CEACAM5 enriched in myeloid cells near tumor) and designed a sensitivity test to separate it from real biology.',
        'Ran everything on an 8 GB laptop. A manuscript is in preparation with my mentor.'
      ],
      numbers: ['202,312 cells', 'about 172,750 after filtering', 'median 70 UMIs', '14 µm vs 37 µm', '25 µm'],
      links: [], people: ['xiwei-wu'], featured: true },

    { id: 'swarm', title: 'Bioresorbable robotic swarm for intravascular surgery', org: 'Independent research, {o:troy}', role: 'Independent researcher',
      start: '2025-11', end: '2026-03', category: ['research', 'engineering'], project: 'swarm', page: 'research',
      tags: ['medical robotics', 'origami', 'Kresling', 'SOFA', 'finite element', 'bioresorbable'],
      summary: 'I designed small Kresling origami robots for work inside blood vessels that dissolve after use, so the patient never needs a second procedure to remove them. I built a SOFA finite element digital twin checked against Stanford\'s EchoNet-Dynamic heart data, and the project earned a Biomedical Engineering Honorable Mention at OCSEF 2026.',
      details: [
        'In the simulation, a soybean oil core raised the frame\'s radial blocking force 1,600%, from about 0.05 N to 0.841 N.',
        'Built a finite element digital twin in SOFA driven by Stanford\'s EchoNet-Dynamic heart data at up to 180 BPM; vectorizing the 100-robot swarm controller cut lag from 142 ms to 18 ms per frame, and the swarm tracked its path within 0.145 mm.',
        'Advised by {p:silavong}.'
      ],
      numbers: ['+1,600% simulated rigidity', '0.841 N radial force (simulated)', '142 → 18 ms per frame'],
      links: [], people: ['silavong'], featured: true },

    { id: 'nss', title: 'The Ad Astra Project: space settlement design', org: '{o:nss} Space Settlement Design Contest', role: 'Co-author; designed docking, launch, and healthcare systems',
      start: '2025-12', end: '2026-07', category: ['engineering', 'research'], project: 'nss', page: 'research',
      tags: ['systems design', 'aerospace', 'technical writing'],
      summary: 'I co-authored a 50-page design paper for a 10,000-resident settlement and designed its docking, launch, and spacecraft storage systems, a dual-arm stabilizer, a magnetic rail launch, and the healthcare and society systems. It won First Place, and we presented it at ISDC 2026.',
      details: ['First Place. Presented at the International Space Development Conference 2026.'],
      numbers: ['50-page paper', '10,000 residents'], links: [], people: [], featured: true },

    { id: 'flexiv', title: 'Robotics internship', org: '{o:flexiv}', role: 'Robotics intern, Silicon Valley',
      start: '2026-07', end: '2026-08', when: 'Jul–Aug 2026', category: ['engineering', 'research'], page: 'research',
      tags: ['robotics', 'sensor characterization', 'MuJoCo', '3D printing', 'SDK'],
      summary: 'I characterized commercial tactile force sensors for robotic manipulation with repeated load tests (repeatability, drift, hysteresis, uniformity) and wrote a formal characterization report. I also wrote SDK data-logging scripts, 3D-printed custom mounts, simulated bipedal walking in MuJoCo, and mounted and tested robots on a gantry alongside interns from Carnegie Mellon and Johns Hopkins.',
      details: [
        'Ran repeated load tests covering repeatability, drift, hysteresis, and uniformity, and wrote a formal characterization report.',
        'Designed and 3D-printed custom sensor mounts.',
        'Wrote SDK scripts to log live sensor data.',
        'Simulated bipedal walking in MuJoCo and set up robots on a gantry with college interns.',
        'The specific sensors are confidential, so I describe only the methods.'
      ],
      numbers: [], links: [], people: [], featured: false },

    { id: 'breathing', title: 'The Breathing Ground', org: '{o:space-apps}', role: 'Team lead, team of 6',
      start: '2026-10', end: '2026-11', when: 'Oct–Nov 2026; event Nov 14–15', status: 'pending', category: ['engineering', 'research', 'leadership'], project: 'breathing', page: 'projects',
      tags: ['NISAR', 'radar', 'remote sensing', 'React', 'MapLibre', 'Python', 'hackathon'],
      summary: 'I led a 6-person team that built an interactive map separating seasonal ground motion from long-term subsidence in California\'s San Joaquin Valley, using the first year of NISAR L-band radar. Our results agreed with 13 GPS stations within about 1.8 cm.',
      details: [
        'Processed 26 NISAR passes and validated against 13 GPS stations, agreeing within about 1.8 cm.',
        'I led the team as integrator, set the data formats and team decisions, and built the web application. Teammates processed the radar and GPS data.',
        'Team: {p:avinash-lee}, {p:tsz-liang}, {p:ismail-churaev}, {p:daniel-li}, {p:pratheek-danam}, and me.',
        'Built for the "Dancing with the SARs" challenge at the Chino Hills local event, Nov 14–15, 2026.'
      ],
      numbers: ['26 passes', '13 GPS stations', 'about 1.8 cm', '6-person team'],
      links: [], people: ['avinash-lee', 'tsz-liang', 'ismail-churaev', 'daniel-li', 'pratheek-danam'], featured: true },

    { id: 'renata', title: 'iGEM Team Renata', org: '{o:ulp}, California', role: 'Human Practices',
      start: '2026', end: '2026-11', category: ['research'], page: 'research',
      tags: ['synthetic biology', 'iGEM', 'Human Practices', 'gut microbiome'],
      summary: 'I did Human Practices for iGEM Team Renata, which engineered a probiotic expressing a sulfonation operon to detoxify secondary bile acids in post-cholecystectomy syndrome. I ran a family science outreach event at Soka University, and the team won an iGEM Silver Medal and the IMPOWER Best Course Research Award.',
      details: [
        'Team Renata earned a Silver Medal at the iGEM Grand Jamboree 2026, and won the IMPOWER Best Course Research Award.',
        'My Human Practices work included a family science outreach event at Soka University and an outreach session at Troy High School.',
        'Teammates did the wet-lab work under {p:tasha-barr}\'s guidance; my contribution was Human Practices.',
        'Separate from the Stanford iGEM summer program.'
      ],
      numbers: [], links: [], people: ['tasha-barr'], featured: false },

    { id: 'stanford-igem', title: 'Stanford iGEM summer program', org: 'Stanford iGEM', role: 'Student researcher',
      start: '2026-07', end: null, category: ['research', 'academics'], page: 'research',
      tags: ['synthetic biology', 'genetic circuits'],
      summary: 'In the July 2026 Stanford iGEM summer program, I co-wrote a research proposal applying genetic circuit design to a biomedical problem, alongside workshops on AI and synthetic biology with Stanford faculty.',
      details: ['Selected from more than 4,000 applicants.', 'Heard iGEM co-founder Dr. Drew Endy (Stanford Bioengineering) speak as a guest speaker.'], numbers: [], links: [], people: [], featured: false },

    { id: 'aimi', title: 'Pneumonia detection and segmentation on chest X-rays', org: '{o:aimi}', role: 'Summer research intern, two-week virtual program',
      start: '2026-07', end: '2026-07', category: ['research'], page: 'research',
      tags: ['medical imaging', 'deep learning', 'ResNet-18', 'Faster R-CNN', 'MedSAM', 'bias audit'],
      summary: 'In Stanford AIMI\'s two-week virtual program (Session B, July 6–17, 2026), I worked on an 8-person team to build a pipeline that finds and outlines pneumonia on chest X-rays (ResNet-18, Faster R-CNN, MedSAM). We audited it for bias by age, sex, and imaging view and presented fixes to our mentors.',
      details: ['Pipeline: ResNet-18 classification with data augmentation, Faster R-CNN detection, MedSAM segmentation.', 'Designed a multimodal model pairing ResNet-50 image features with ClinicalBERT radiologist-report features, which raised validation accuracy.', 'Tested vision-language models for zero-shot classification using clinical prompt engineering.', 'Audited bias across age, sex, and imaging view; proposed threshold tuning, subgroup reporting, and hospital-specific fine-tuning, and presented to Stanford mentors and industry experts.'],
      numbers: ['8-person team'], links: [], people: [], featured: false },

    { id: 'leukemia', title: 'Leukemia blood smear classifier on NVIDIA Jetson', org: 'NVIDIA Deep Learning Institute project', role: 'Independent project',
      start: '2024-06', end: '2024-08', when: 'Summer 2024, before 9th grade', category: ['research', 'engineering'], project: 'leukemia', page: 'research',
      tags: ['deep learning', 'ResNet', 'NVIDIA Jetson', 'medical imaging', 'edge AI'],
      summary: 'Before 9th grade, I trained a ResNet classifier for leukemia blood smear images and deployed it on an NVIDIA Jetson as an NVIDIA Deep Learning Institute project. It earned my NVIDIA Jetson AI Specialist Certification in August 2024.',
      details: [], numbers: [], links: [{ label: 'Source on GitHub', url: 'https://github.com/RJ2020bro/Jetson-nano-project' }], people: [], featured: false },

    { id: 'ocsef-2027', title: 'OCSEF 2027 with Project Emotif', org: '{o:ocsef}', role: 'Competitor',
      start: '2027', end: null, status: 'planned', when: '2027, in preparation', category: ['research'], project: 'emotif', page: 'research',
      tags: ['science fair'], summary: 'After a Biomedical Engineering Honorable Mention in 2026, I am competing at OCSEF again in 2027 with Project Emotif, on the path to the California State Science Fair and ISEF.',
      details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Engineering builds ----- */
    { id: 'neurotendrils', title: 'NeuroTendrils', org: '{o:neurotendrils}, 501(c)(3)', role: 'Founder and CEO',
      start: '2025-03', end: 'present', category: ['engineering', 'leadership', 'service'], project: 'neurotendrils', page: 'projects',
      tags: ['nonprofit', 'open source', 'BCI', 'Rust', 'Tauri', 'React', 'TypeScript', 'Python', 'SCCNet'],
      summary: 'I founded this 501(c)(3) in March 2025 and raised $20,000 for free, open BCI tools and received an AWS grant. I lead the teams building the NeuroTendrils Suite: EEG cleaning, local model training, a shared data registry, a classroom app, and a safety-gated brain-to-robot-arm demo.',
      details: [
        'NeuroFlow (EEG cleaning), NeuroStudio (local ML workspace that trains SCCNet), NeuroTendrils Hub (shared data registry), NeuroLearn (education app with classroom kits).',
        'Desktop app: Rust/Tauri shell, React/TypeScript interface, Python sidecar. Data never leaves the user\'s computer.',
        '100+ automated tests.'
      ],
      numbers: ['$20,000 raised', 'AWS grant', '100+ automated tests'],
      links: [], people: [], featured: true },

    { id: 'aw-aws', title: 'AWS grant, NeuroTendrils', org: 'Amazon Web Services', role: 'Founder and CEO', start: '2026', end: null, category: ['award','engineering','leadership'], page: 'awards', tags: ['grant','nonprofit'], summary: 'NeuroTendrils received an AWS grant supporting its work on accessible brain-computer interface tools. Exact grant program and amount are not listed.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'cac-2026', title: 'Congressional App Challenge 2026 (CA-46)', org: 'Congressional App Challenge', role: 'Entrant',
      start: '2026', end: null, when: 'Fall 2026', category: ['engineering'], project: 'neurotendrils', page: 'projects',
      tags: ['competition', 'desktop app'],
      summary: 'I entered the NeuroTendrils desktop app in the 2026 Congressional App Challenge (CA-46). Its demo lets an EEG decoder move a robot arm only when a confidence threshold, prediction agreement, cooldown, and emergency stop all allow it.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'bioship', title: 'BioShip', org: 'Independent build', role: 'Creator, designer, and lead developer',
      start: '2026', end: null, category: ['engineering', 'service'], project: 'bioship', page: 'projects',
      tags: ['education', 'three.js', 'Firebase', 'JavaScript', 'game', 'USABO', 'AP Biology'],
      summary: 'I created and designed a free 3D ocean-voyage study game for USABO and AP Biology and wrote all 1,225 original questions across 30 islands. It has 1v1 duels, ranked modes, and a live leaderboard, and is released as an installable web app.',
      details: ['I created and designed the game and wrote all 1,225 questions, and coded it with Claude Code.', 'Built in three.js: 30 islands across 10 seas, with myth-based guardians, sea bosses, and 120 collectible loot pieces.', 'Easy, Medium, and Hard difficulty, Hardcore and Ranked modes, 1v1 duels by game code, and a Firebase leaderboard.', 'Questions come from per-topic shuffled decks with balanced answer lengths, so the longest option is never a giveaway.', 'Packaged as an installable web app, with Electron, Capacitor, and Steam builds.'], numbers: ['1,225 questions', '30 islands', '10 seas'],
      links: [{ label: 'Play BioShip', url: 'https://rj2020bro.github.io/bioship/' }, { label: 'Source on GitHub', url: 'https://github.com/RJ2020bro/bioship' }], people: [], featured: true },

    { id: 'robosub', title: 'RoboSub', org: '{o:robosub}', role: 'Software and build specialist',
      start: '2024-11', end: '2026-07', category: ['engineering'], project: 'robosub', page: 'projects',
      tags: ['computer vision', 'autonomy', 'underwater robotics', 'ZED 2i'],
      summary: 'As software and build specialist, I programmed computer vision for a $40,000+ autonomous submarine and did build work on the vehicle. Our team was a semifinalist in 2025 and 2026, against teams from Stanford, UCLA, UC Berkeley, Duke, Carnegie Mellon, Cornell, and IIT Bombay.',
      details: ['Programmed computer vision with ZED 2i stereo cameras.', 'On the team from November 2024 to July 2026.'], numbers: ['$40,000+ vehicle', '2x semifinalist'], links: [], people: [], featured: true },

    { id: 'drone', title: 'REC Foundation Aerial Drone Competition', org: '{o:rec}', role: 'Drone programmer',
      start: '2024-10', end: '2026-05', category: ['engineering'], project: 'drone', page: 'projects',
      tags: ['autonomous flight', 'programming', 'drones'],
      summary: 'I wrote the autonomous flight logic for the Troy NJROTC competition drone. It earned the National First Place Coding Award (May 2026) and the Skills and Teamwork Mission titles in San Diego (2026), and we were two-time National Qualifiers, including the 2025 National JROTC All-Service Aerial Drone Championship.',
      details: [], numbers: ['2x National Qualifier'], links: [], people: [], featured: true },

    { id: 'cyberpatriot', title: 'CyberPatriot, Platinum Division', org: 'CyberPatriot', role: 'Competitor',
      start: '2024', end: '2025', place: 'Semifinalist', field: 'computing', category: ['engineering', 'award'], page: 'awards',
      tags: ['cybersecurity'], summary: 'I competed in the CyberPatriot cybersecurity competition and reached the Platinum Division semifinals in the 2024–2025 season, my 9th-grade year.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'ocsefhacks', title: 'Grand Prize, OCSEFHacks, Advanced Category', org: 'OCSEFHacks', role: 'Competitor',
      start: '2026', end: null, place: 'Grand Prize', field: 'computing', category: ['award', 'engineering'], page: 'awards',
      tags: ['hackathon'], summary: 'Our team built a dashboard with an indoor and outdoor comparison and a live sensor reading at OCSEFHacks, and it won the Grand Prize in the Advanced Category in 2026.',
      details: [], numbers: [], links: [], people: [], featured: true },

    /* ----- Awards ----- */
    { id: 'aw-nss', title: 'First Place, NSS Space Settlement Design Contest', org: '{o:nss}', role: 'Co-author',
      start: '2026', end: null, place: '1st', field: 'engineering', category: ['award', 'engineering'], project: 'nss', page: 'awards',
      tags: ['aerospace', 'design contest'], summary: 'Our team\'s Ad Astra Project, a 50-page design for a 10,000-resident space settlement, placed first. I designed its docking, launch, and healthcare systems, and we presented it at ISDC 2026 in McLean, Virginia.',
      details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-rec-coding', title: 'National First Place Coding Award', org: '{o:rec} Aerial Drone Competition', role: 'Drone programmer',
      start: '2026-05', end: null, place: '1st', level: 'national', field: 'engineering', category: ['award', 'engineering'], project: 'drone', page: 'awards',
      tags: ['drones', 'coding'], summary: 'A national award for the autonomous flight logic I wrote as drone programmer for the Troy NJROTC team in the REC Foundation Aerial Drone Competition, May 2026.',
      details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-sd-skills', title: 'Skills Mission Champion, City of San Diego Aerial Drone Competition', org: 'City of San Diego aerial drone competition, with Troy NJROTC', role: 'Drone programmer',
      start: '2026', end: null, place: 'Champion', field: 'engineering', category: ['award', 'engineering'], project: 'drone', page: 'awards',
      tags: ['drones', 'NJROTC'], summary: 'Our Troy NJROTC drone team won the Skills Mission at the 2026 City of San Diego Aerial Drone Competition. I was the team\'s drone programmer and wrote its autonomous flight logic.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-sd-teamwork', title: 'Teamwork Mission Champion, City of San Diego Aerial Drone Competition', org: 'City of San Diego aerial drone competition, with Troy NJROTC', role: 'Drone programmer',
      start: '2026', end: null, place: 'Champion', field: 'engineering', category: ['award', 'engineering'], project: 'drone', page: 'awards',
      tags: ['drones', 'NJROTC'], summary: 'Our Troy NJROTC drone team won the Teamwork Mission at the 2026 City of San Diego Aerial Drone Competition. I was the team\'s drone programmer and wrote its autonomous flight logic.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-rec-qual', title: 'National Qualifier, two times', org: '{o:rec} Aerial Drone Competition', role: 'Drone programmer',
      start: '2025', end: '2026', when: 'First in spring 2025', place: '2x', level: 'national', field: 'engineering', category: ['award', 'engineering'], project: 'drone', page: 'awards',
      tags: ['drones'], summary: 'Our Troy NJROTC drone team qualified for nationals twice, first in spring 2025 for the National JROTC All-Service Aerial Drone Championship. I wrote the team\'s autonomous flight logic.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-igem', title: 'Silver Medal, iGEM Grand Jamboree 2026', org: '{o:igem}, with Team Renata', role: 'Human Practices',
      start: '2026', end: null, when: 'Fall 2026', place: 'Silver', level: 'international', field: 'science', category: ['award', 'research'], page: 'awards',
      tags: ['synthetic biology'], summary: 'Team Renata won a Silver Medal at the 2026 iGEM Grand Jamboree for a probiotic engineered to detoxify secondary bile acids in post-cholecystectomy syndrome. I did the team\'s Human Practices, including a family science outreach event at Soka University.',
      details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-impower', title: 'IMPOWER Best Course Research Award', org: 'IMPOWER program, with Team Renata', role: 'Human Practices',
      start: '2026', end: null, when: '2026', place: 'Winner', field: 'science', category: ['award', 'research'], page: 'awards',
      tags: ['synthetic biology', 'iGEM'], summary: 'Team Renata won the IMPOWER Best Course Research Award for its engineered probiotic. I did Human Practices for the team, including the family science outreach event at Soka University.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-ocsef', title: 'Biomedical Engineering Honorable Mention, OCSEF', org: '{o:ocsef}', role: 'Competitor',
      start: '2026-03', end: null, place: 'HM', field: 'science', category: ['award', 'research'], project: 'swarm', page: 'awards',
      tags: ['science fair'], summary: 'My bioresorbable robotic swarm for intravascular surgery earned a Biomedical Engineering Honorable Mention at the Orange County Science and Engineering Fair in March 2026.',
      details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-robosub-2025', title: 'Semifinalist, RoboSub 2025', org: '{o:robosub}', role: 'Software and build specialist',
      start: '2025', end: null, place: 'Semifinal', field: 'engineering', category: ['award', 'engineering'], project: 'robosub', page: 'awards',
      tags: ['robotics'], summary: 'Our autonomous submarine reached the RoboSub semifinals in 2025, my first season on the team. My part was the computer vision software and build work.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-robosub-2026', title: 'Semifinalist, RoboSub 2026', org: '{o:robosub}', role: 'Software and build specialist',
      start: '2026', end: null, when: 'Summer 2026', place: 'Semifinal', field: 'engineering', category: ['award', 'engineering'], project: 'robosub', page: 'awards',
      tags: ['robotics'], summary: 'A second straight RoboSub semifinal in July 2026, against teams from Stanford, UC Berkeley, Duke, and Cornell. I programmed the vehicle\'s computer vision and did build work.', details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-nvidia', title: 'NVIDIA Jetson AI Specialist Certification', org: 'NVIDIA', role: 'Independent project',
      start: '2024-08', end: null, place: 'Certified', field: 'computing', category: ['award', 'academics'], project: 'leukemia', page: 'awards',
      tags: ['edge AI', 'certification'], summary: 'I earned the certification in August 2024 by training a ResNet classifier for leukemia blood smear images and deploying it on an NVIDIA Jetson.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-techfair', title: 'Chosen for Troy\'s prospective student event', org: '{o:tweb}', role: 'President',
      start: '2026', end: null, place: 'Selected', level: 'school', field: 'computing', category: ['award', 'leadership'], project: 'tweb', page: 'awards',
      tags: ['club'], summary: 'TWEB is chosen every year for Troy\'s prospective student event, out of 125 clubs. I have led the club as president since October 2025.',
      details: [], numbers: ['125 clubs'], links: [], people: [], featured: false },

    { id: 'aw-swim-2025', title: 'Scholar Athlete Award and Athletic Award, 2025', org: 'Troy Swim and Dive', role: 'Swimmer',
      start: '2025', end: null, place: '2 awards', field: 'athletics', category: ['award', 'athletics'], page: 'awards',
      tags: ['swimming'], summary: 'I received both the Scholar Athlete Award and the Athletic Award on the Troy High School Swim and Dive team in my freshman season, 2025.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-swim-2026', title: 'Scholar Athlete Award and Athletic Award, 2026', org: 'Troy Swim and Dive', role: 'Swimmer',
      start: '2026', end: null, place: '2 awards', field: 'athletics', category: ['award', 'athletics'], page: 'awards',
      tags: ['swimming'], summary: 'I received the Scholar Athlete Award and the Athletic Award again in my sophomore season, 2026, on the Troy High School Swim and Dive team.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-crestview', title: 'Crestview League winner', org: 'Troy Swim and Dive', role: 'Team member',
      start: null, end: null, when: '2024–2026 seasons', place: 'League', field: 'athletics', category: ['award', 'athletics'], page: 'awards',
      tags: ['swimming'], summary: 'I swam for the Troy High School Swim and Dive team that won the Crestview League, across my 2024–2026 seasons on the team.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-barum', title: '2nd Place, Barum Piano Competition', org: 'Barum Music Foundation', role: 'Pianist',
      start: '2026', end: null, place: '2nd', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'competition'], summary: 'I placed second at the 2026 Barum Piano Competition, run by the Barum Music Foundation, after twelve years of classical piano study.', details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-theme', title: '1st Place, MTAC Orange County Theme Festival 2025', org: 'MTAC Orange County Theme Festival', role: 'Pianist',
      start: '2025', end: null, place: '1st', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'competition'], summary: 'I won first place at the 2025 MTAC Orange County Theme Festival playing Liebesleid in the Kreisler–Rachmaninoff piano transcription.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-theme-2026', title: '1st Place, MTAC Orange County Theme Festival 2026', org: 'MTAC Orange County Theme Festival', role: 'Pianist',
      start: '2026', end: null, place: '1st', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'competition'], summary: 'I won first place at the 2026 MTAC Orange County Theme Festival playing the third movement of Beethoven\'s Appassionata Sonata, my second straight win there.', details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'aw-turner', title: '1st Place, Robert Turner Concerto Competition', org: 'Robert Turner Concerto Competition', role: 'Pianist',
      start: null, end: null, place: '1st', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'concerto'], summary: 'I won first place in the Robert Turner Concerto Competition as a piano soloist, then rehearsed with a chamber orchestra for the winners concert.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-mtac-oc', title: '2nd Place, MTAC Orange County Concerto Competition', org: 'MTAC Orange County', role: 'Pianist',
      start: null, end: null, place: '2nd', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'concerto'], summary: 'I placed second as a piano soloist in the Orange County Concerto Competition of the Music Teachers\' Association of California (MTAC).', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-mtac-sd', title: 'Honorable Mention, MTAC San Diego Concerto Competition', org: 'MTAC San Diego', role: 'Pianist',
      start: null, end: null, place: 'HM', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'concerto'], summary: 'I earned an Honorable Mention as a piano soloist in the San Diego Concerto Competition of the Music Teachers\' Association of California (MTAC).', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-bach', title: 'Honorable Mention, MTAC Bach Festival', org: 'MTAC', role: 'Pianist',
      start: null, end: null, place: 'HM', field: 'music', category: ['award', 'music'], page: 'music',
      tags: ['piano', 'Bach'], summary: 'I earned an Honorable Mention at the Bach Festival of the Music Teachers\' Association of California (MTAC), performing Bach on piano.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'aw-csf', title: 'California Scholarship Federation', org: 'California Scholarship Federation', role: 'Member',
      start: null, end: null, place: 'Member', field: 'academics', category: ['award', 'academics'], page: 'academics',
      tags: ['academics'], summary: 'I am a member of the California Scholarship Federation, the statewide academic honor society, with a 4.75 weighted and 3.92 unweighted GPA.', details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Music ----- */
    { id: 'rach2', title: 'Rachmaninoff Piano Concerto No. 2, third movement', org: 'With orchestra', role: 'Selected soloist',
      start: '2026', end: '2027', when: '2026–27 season', status: 'upcoming', category: ['music'], page: 'music',
      tags: ['piano', 'concerto', 'orchestra', 'Rachmaninoff'],
      summary: 'I was selected as soloist to perform the third movement of Rachmaninoff\'s Piano Concerto No. 2 with orchestra in the 2026–27 season, and I am preparing it now.',
      details: [], numbers: [], links: [], people: [], featured: true },

    { id: 'piano', title: 'Classical piano', org: 'Private study', role: 'Pianist, 12 years',
      start: null, end: 'present', when: '12 years', category: ['music'], page: 'music',
      tags: ['piano', 'classical'], summary: 'I have studied classical piano for 12 years: concerto competitions (1st Place, Robert Turner; 2nd Place, Barum 2026), festivals, two solo concerts at California Baptist University, and teaching piano at school.',
      details: [], numbers: ['12 years'], links: [], people: [], featured: false },

    { id: 'cbu', title: 'Two solo concerts at California Baptist University', org: 'California Baptist University', role: 'Soloist',
      start: null, end: null, category: ['music'], page: 'music',
      tags: ['piano', 'recital'], summary: 'I gave two solo piano concerts at California Baptist University, in addition to my competition performances.', details: [], numbers: ['2 solo concerts'], links: [], people: [], featured: false },

    { id: 'piano-teaching', title: 'Piano teaching', org: '{o:troy}', role: 'Teacher',
      start: null, end: 'present', category: ['music', 'service'], page: 'music',
      tags: ['piano', 'teaching'], summary: 'I teach piano on campus at Troy High School, passing on what I have learned in 12 years of classical training.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'iexplore', title: 'iExplore', org: '{o:iexplore}, music outreach', role: 'Vice President',
      start: '2025', end: 'present', when: 'Since 2024–25 (9th grade)', category: ['leadership', 'service', 'music'], page: 'leadership',
      tags: ['music outreach', 'senior living', 'concerts'],
      summary: 'As Vice President of iExplore, I organize monthly piano concerts at senior living homes in three partner locations, 100+ hours a year. I founded branches in Eastvale and at OCSA and am planning Troy\'s first piano competition.',
      details: ['Founded branches in Eastvale and at OCSA.', 'Planning Troy\'s first piano competition.'],
      numbers: ['3 partner locations', '100+ hours a year', 'monthly concerts'], links: [], people: [], featured: false },

    { id: 'iexplore-branches', title: 'New iExplore branches in Eastvale and at OCSA', org: '{o:iexplore}', role: 'Founder of both branches',
      start: null, end: null, category: ['leadership', 'service', 'music'], page: 'leadership',
      tags: ['music outreach'], summary: 'I founded two new branches of iExplore, the music outreach program that brings monthly piano concerts to senior living homes: one in Eastvale and one at OCSA.', details: [], numbers: ['2 branches'], links: [], people: [], featured: false },

    { id: 'iexplore-competition', title: 'Troy\'s first piano competition', org: '{o:iexplore}', role: 'Organizer',
      start: null, end: null, status: 'planned', when: 'In planning', category: ['leadership', 'music'], page: 'music',
      tags: ['piano', 'competition'], summary: 'Through iExplore, I am planning Troy High School\'s first piano competition, building on the monthly senior home concerts I organize as Vice President.', details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Leadership and service ----- */
    { id: 'tweb', title: 'TWEB, Troy Web Development Club', org: '{o:tweb}', role: 'President',
      start: '2025-10', end: 'present', category: ['leadership', 'engineering', 'service'], project: 'tweb', page: 'leadership',
      tags: ['web development', 'club', 'student studio', 'teaching'],
      summary: 'As president since Oct 2025, I turned TWEB (founded 2023) into a student web studio that builds paid sites for clubs, nonprofits, and local businesses. We signed 23 new clients in fall 2026, and I wrote the club\'s constitution and curriculum and teach weekly coding lessons.',
      details: [
        'Current builds: a flipbook digital archive of Orange County High School Wrestling Association history; The Science Club (thescienceclub.org); Roots and Roads, an OCSA club sharing immigrant stories; a local crystal and bracelet shop; and Troy\'s Key Club, Leo Club, Anime Club, Chinese Culture Club, VSA, Car Club, GeoGuessr Club, and Learning League.',
        'Past sites: Troy Dermatology Club, A Friend in Me, and Act of Kindness.',
        'Run as a studio: project teams build each commissioned site on a shared Firebase backend, and a Project Lead reviews all code before launch.',
        'Wrote the club\'s constitution and officer system, a Foundations-to-Builder curriculum, and a levels-and-hours system that takes members from their first HTML page to Developer and Project Lead.',
        'Teach weekly web development, coding, and AI lessons, and take members to hackathons.',
        'President since Oct 2025. The club was founded in 2023.',
        'Chosen every year since 2023 for Troy\'s prospective student event, out of 125 clubs.',
        'Meets in Room 411 every other Thursday.',
        'Organizing Troy Hack, our first school-wide hackathon.'
      ],
      numbers: ['23 new clients', '125 clubs'], links: [{ label: 'Club site: troy-clubs.web.app', url: 'https://troy-clubs.web.app' }], people: [], featured: true },

    { id: 'tweb-wrestling', title: 'Digital archive for the OC High School Wrestling Association', org: '{o:tweb}', role: 'President and builder',
      start: '2026', end: null, when: 'Fall 2026', category: ['engineering', 'service'], project: 'tweb', page: 'projects',
      tags: ['web development', 'archive', 'client work'],
      summary: 'As TWEB president, I built a digital archive for the Orange County High School Wrestling Association, one of the 23 client commissions the club signed in fall 2026.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'tweb-hack', title: 'Troy Hack', org: '{o:tweb}', role: 'Organizer',
      start: '2026', end: '2027', when: 'Winter 2026–27, in planning', status: 'planned', category: ['leadership'], project: 'tweb', page: 'leadership',
      tags: ['hackathon'], summary: 'I am organizing Troy Hack (the TWEB Mini-Hack), our first school-wide hackathon, planned for winter 2026–27 through the Troy Web Development Club.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'la-tech-week', title: 'LA Tech Week Hackathon', org: 'LA Tech Week', role: 'Co-organizer and host, with {p:brooke-li} and {p:tsz-steven-liang}',
      start: '2026-10', end: null, category: ['leadership'], page: 'leadership',
      tags: ['hackathon', 'event', 'transportation'],
      summary: 'With two classmates, I applied to host an official LA Tech Week hackathon in Oct 2026 and built it around the Los Angeles traffic crisis. We co-hosted the event, and Partiful RSVPs hit full capacity.',
      details: [], numbers: ['full capacity'], links: [], people: ['brooke-li', 'tsz-steven-liang'], featured: false },

    { id: 'science-club', title: 'The Science Club', org: '{o:science-club}', role: 'Co-founder, COO, and Biomedical Engineering Group Lead',
      start: '2024-11', end: 'present', category: ['leadership', 'service'], page: 'leadership',
      tags: ['STEM outreach', 'science bowls', 'mentoring'],
      summary: 'I co-founded The Science Club in Nov 2024 and, as COO, run weekly meetings for 500+ students in California and Washington. I organize the National Biology Bowl and National Astronomy Bowl and lead the Biomedical Engineering Group.',
      details: [
        'Host weekly national meetings; raised engagement 15%.',
        'Run regional rounds of the bowls in Seattle and Southern California.',
        'Oversee the club\'s YouTube channel and member book publishing.',
        'Coach science fair research groups.',
        'Helped members publish books on Amazon and pitch the AI Life Guardian project to VCs.',
        'Gave a TEDx talk in the Seattle area through the club.'
      ],
      numbers: ['500+ students', '2 states', '2 national bowls'], links: [], people: [], featured: false },

    { id: 'bowls', title: 'National Biology Bowl and National Astronomy Bowl', org: '{o:science-club}', role: 'Organizer',
      start: null, end: 'present', when: 'Since 2024–25', category: ['leadership', 'service'], page: 'leadership',
      tags: ['science bowls', 'competition'], summary: 'Through The Science Club, I organize two national student competitions, the National Biology Bowl and the National Astronomy Bowl, since 2024–25.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'tedx', title: 'TEDx talk, Seattle area', org: '{o:science-club}', role: 'Speaker',
      start: null, end: null, category: ['conference', 'leadership'], page: 'leadership',
      tags: ['talk', 'public speaking'], summary: 'I gave a TEDx talk in the Seattle area through The Science Club, the student organization I co-founded that runs weekly meetings for 500+ students in California and Washington.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'mentoring', title: 'Mentoring Science Club members', org: '{o:science-club}', role: 'Biomedical Engineering Group Lead',
      start: null, end: 'present', category: ['service', 'leadership'], page: 'leadership',
      tags: ['mentoring', 'science fair'], summary: 'As Biomedical Engineering Group Lead, I coach Science Club science fair research groups, and I helped members publish books on Amazon and pitch the AI Life Guardian project to VCs.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'njrotc', title: 'NJROTC', org: '{o:troy}', role: 'Petty Officer Second Class',
      start: '2024', end: '2026', category: ['leadership'], page: 'leadership',
      tags: ['NJROTC'], summary: 'I served in Troy High School\'s Navy Junior ROTC unit from 2024 to 2026, reaching Petty Officer Second Class, and programmed the unit\'s competition drone.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'channel', title: 'YouTube and Instagram channel', org: 'Self-published', role: 'Creator',
      start: '2026', end: 'present', category: ['leadership'], page: 'about',
      tags: ['video', 'media', 'science communication'], summary: 'I make YouTube and Instagram videos documenting my engineering and research projects, starting in 2026. Channel links are coming soon.',
      details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Athletics ----- */
    { id: 'swim', title: 'Troy High School Swim and Dive', org: '{o:troy}', role: 'Swimmer',
      start: '2024', end: '2026', category: ['athletics'], page: 'about',
      tags: ['swimming'], summary: 'I swam for Troy High School Swim and Dive from 2024 to 2026 and earned the Scholar Athlete Award and the Athletic Award in both 2025 and 2026. The team won the Crestview League.',
      details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Publications and submissions ----- */
    { id: 'pub-embc', title: 'What do consumer-EEG emotion decoders learn?', org: 'IEEE EMBC 2027', role: 'Author',
      start: '2026', end: null, status: 'in preparation', when: 'In preparation', category: ['publication', 'research'], project: 'emotif', page: 'research',
      tags: ['paper'], summary: 'My full paper on what consumer-EEG emotion decoders actually learn (facial muscle, stimulus identity, and data leakage), with a face-audited closed loop and a reporting checklist, is in preparation for IEEE EMBC 2027, with an arXiv preprint planned.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'pub-jei', title: 'Emotif human study manuscript', org: 'Journal of Emerging Investigators', role: 'Author',
      start: '2026', end: null, status: 'in preparation', when: 'In preparation', category: ['publication', 'research'], project: 'emotif', page: 'research',
      tags: ['paper'], summary: 'I am writing up the pre-registered, IRB-reviewed 20-participant Emotif human study (personal calibration, then closed loop versus sham) for the Journal of Emerging Investigators.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'pub-coh', title: 'City of Hope Visium HD manuscript', org: '{o:city-of-hope}', role: 'Co-author, with my mentor',
      start: '2026', end: null, status: 'in preparation', when: 'In preparation', category: ['publication', 'research'], page: 'research',
      tags: ['paper'], summary: 'I am co-authoring a manuscript with my mentor {p:xiwei-wu} on single-cell reconstruction of Visium HD lung adenocarcinoma data and where CD8 T cells sit relative to tumor cells.', details: [], numbers: [], links: [], people: ['xiwei-wu'], featured: false },

    { id: 'pub-jshs', title: 'Junior Science and Humanities Symposium, Project Emotif', org: 'JSHS, Southern California', role: 'Author',
      start: '2026', end: null, status: 'in progress', when: 'Fall 2026', category: ['publication', 'research'], page: 'research',
      tags: ['paper', 'science fair'], summary: 'I registered for the Junior Science and Humanities Symposium, Southern California region, and submitted a research summary on Project Emotif in fall 2026. The full paper is in progress.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'pub-nss', title: 'Space settlement design paper', org: '{o:nss} Space Settlement Design Contest', role: 'Co-author',
      start: '2026', end: null, category: ['publication', 'engineering'], project: 'nss', page: 'projects',
      tags: ['design paper'], summary: 'I co-wrote the 50-page Ad Astra Project design paper for a 10,000-resident space settlement, covering the docking, launch, and healthcare systems I designed. It won First Place in the NSS contest.', details: [], numbers: ['50 pages'], links: [], people: [], featured: false },

    /* ----- Conferences ----- */
    { id: 'isdc', title: 'International Space Development Conference 2026', org: 'ISDC, Hilton McLean Tysons Corner, McLean, VA', role: 'Presenter',
      start: '2026-06', end: null, when: 'June 4–7, 2026', category: ['conference'], project: 'nss', page: 'projects',
      tags: ['aerospace', 'presentation'], summary: 'Our team presented The Ad Astra Project, our First Place space settlement design, at the International Space Development Conference, June 4–7, 2026, in McLean, Virginia.', details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'jamboree', title: 'iGEM Grand Jamboree 2026', org: '{o:igem}', role: 'Team Renata, Human Practices',
      start: '2026', end: null, when: 'Fall 2026', category: ['conference', 'research'], page: 'research',
      tags: ['synthetic biology'], summary: 'Team Renata presented its proof-of-concept probiotic for detoxifying secondary bile acids at the 2026 iGEM Grand Jamboree and earned a Silver Medal. My part was Human Practices, including outreach at Soka University.', details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Academics ----- */
    { id: 'troy', title: 'Troy High School, Engineering Pathway', org: '{o:troy}', role: 'Student, Class of 2028',
      start: '2024', end: '2028', category: ['academics'], page: 'academics',
      tags: ['school'], summary: 'I am in Troy High School\'s Engineering Pathway in SoCal, Class of 2028, with a 4.75 weighted and 3.92 unweighted GPA.',
      details: [], numbers: ['4.75', '3.92'], links: [], people: [], featured: false },

    { id: 'sat', title: 'SAT 1510', org: 'College Board', role: '',
      start: '2026-08', end: null, when: 'Aug 22, 2026', category: ['academics'], page: 'academics',
      tags: ['test'], summary: 'Scored 1510 on August 22, 2026.', details: [], numbers: ['1510'], links: [], people: [], featured: false },

    { id: 'ap-exams', title: 'AP exams', org: 'College Board', role: '',
      start: null, end: null, category: ['academics'], page: 'academics',
      tags: ['AP'], summary: '5 in Computer Science A, Computer Science Principles, Precalculus, and World History: Modern.',
      details: [], numbers: [], links: [], people: [], featured: false },

    { id: 'courses-2026', title: 'Junior-year courses', org: '{o:troy}', role: '',
      start: '2026', end: '2027', when: '2026–27', status: 'ongoing', category: ['academics'], page: 'academics',
      tags: ['coursework'], summary: 'AP Calculus BC, AP Physics 1, AP Biology, AP Chinese Language and Culture, AP U.S. History, A Level English Language, A Level Design and Technology.',
      details: [], numbers: [], links: [], people: [], featured: false },

    /* ----- Travel ----- */
    { id: 'travel-2025', title: 'China and Taiwan', org: 'Travel', role: '',
      start: '2025', end: null, when: 'Summer 2025', category: ['travel'], page: 'about',
      tags: ['travel'], summary: 'Traveled to China and Taiwan the summer before 10th grade, alongside swim training, hiking, and piano.',
      details: [], numbers: [], links: [], people: [], featured: false }
  ];

  /* -------------------------------------------------------------------
     RESEARCH page sections (order = page order). Each refers to an entry.
     figures: ids rendered by assets/figures.js
     ------------------------------------------------------------------- */
  var research = [
    { id: 'emotif', short: 'Emotif', field: 'Neural engineering',
      question: 'Consumer EEG headsets are marketed as able to read emotion, but their electrodes sit on the forehead and temples, where blink and jaw-muscle signals are many times larger than brain activity and also change with emotion. I asked how much of consumer-EEG emotion decoding is actually the face, whether emotion can still be decoded once the face is removed, and whether a calibrated 5-channel headset can tell one person\'s own states apart from brain activity alone.',
      methods: [
        'In each 2-second window, the pipeline measures blink and jaw-muscle activity at every electrode (AF3, AF4, T7, T8, Pz on an Emotiv Insight) and regresses out everything that activity explains, so the decoder sees only residual brain signal.',
        'Subject-independent evaluation: testing only on people never seen in training, using public datasets (GAMEEMO; Muse recordings; stress recorded with an Emotiv Insight; PHQ-9 depression, GAD-7 anxiety, and sleepiness data).',
        'Redesigned artifact subspace reconstruction (ASR) to work with very few electrodes, and trained a learned artifact detector.',
        'One model that works on any headset layout by mapping electrodes to 17 scalp regions.',
        'Every algorithm implemented twice, in Python and in browser JavaScript, and verified to agree within 1e-8 across 7 automated test suites.',
        'A closed-loop 3D environment: light, haze, clouds, wind, and weather follow the decoded state, and what grows on each new piece of land is set by the state when it appears, so the landscape becomes a map of the session. A sham condition that ignores the brain is the control, and the same stream drives an Unreal Engine 5 scene over OSC. Rendering is photosafe (WCAG 2.3.1) and accessible (WCAG 2.1 AA).'
      ],
      results: [
        'On 28 held-out GAMEEMO participants, the face\'s share of decoder output fell from 29–36% to 6–9%, while valence and arousal decoding stayed above chance within games (0.569 and 0.564 per 2-second window; 0.655 and 0.642 over 30 seconds).',
        'Cross-stimulus test: trained on one pair of GAMEEMO games and tested on another pair with the same labels, every decoder (logistic regression, trees, and a neural network) fell to chance, valence AUC 0.63–0.79 within games versus 0.47–0.50 across (permutation p = 0.58). A bigger network gained 10 points within games and nothing across them, so most of the within-game accuracy reflects which game was playing.',
        'Closed-loop audit: a small injected jaw clench changed the world\'s weather in 67% of windows with the standard pipeline, 38% after cleaning, and 25% brain-only (all 28 people, p = 1.5e-8).',
        'Within a person, brain-only output detected stress: higher for a horror video than relaxing music in 13 of 17 people (Wilcoxon p = 0.002). Unlike the standard decoder, it did not simply track elapsed time.',
        'Between people, depression, anxiety, and sleepiness were at chance from the brain alone. The standard decoder\'s best result was about half face, and letting one person\'s windows into both training and test inflated the same data to 82–92%.',
        'Live ASR repair cut error 13–29% with no data dropped. The learned artifact detector reached 93.4% accuracy.'
      ],
      status: 'Because states are consistent within a person but not across people, I designed a 28-minute personal calibration for six states (calm, stress, anxiety, anger, low mood, drowsiness). Each state is shown live only if it beats 199 label shuffles on a round it never saw, with a face-only reference as a control. After IRB review, I am running a pre-registered (OSF) study with 20 participants. The artifact audit is being prepared for IEEE EMBC 2027, and the human study for the Journal of Emerging Investigators.',
      next: 'Next, I plan to replicate the cross-stimulus test on DREAMER and FACED, submit the paper to IEEE EMBC 2027, and add low-cost EOG and EMG reference channels so the face\'s remaining share can be measured against ground truth instead of estimated.',
      tools: ['Python', 'JavaScript', 'Emotiv Insight', 'ASR', 'Unreal Engine 5', 'OSC', 'OSF', 'Wilcoxon and permutation tests'],
      collaborators: 'Self-directed, at home with my own headset. I conceived the questions, designed the methods and study, wrote the code, and ran every analysis. My AP Biology teacher reviewed my IRB materials. I used AI coding assistants as tools while writing and debugging software; the research design, analysis decisions, and interpretation are my own.',
      figures: ['emotif-pipeline', 'emotif-faceshare', 'emotif-stress', 'emotif-leak'] },

    { id: 'coh', short: 'City of Hope', field: 'Computational biology',
      question: 'Visium HD measures gene expression on a grid of 2-micrometer squares, smaller than a cell, so cells must be computationally reconstructed before asking biological questions. Working with a human lung cancer section, the project asks where cytotoxic CD8 T cells sit relative to tumor cells, whether that differs between tumor grades (G2 vs. G3), and how reliable reconstructed cells are for this kind of analysis.',
      methods: [
        'Built the Python analysis environment (Scanpy, TensorFlow, StarDist, bin2cell).',
        'Used my mentor\'s StarDist nucleus segmentation of the H&E image with bin2cell to reconstruct 202,312 cells.',
        'Ran the pathology-registration and reference-annotation workflow (LuCA lung cell atlas reference), which filtered the data to about 172,750 cells.',
        'Analyzed quality control, immune-hot and immune-cold neighborhoods, and per-cell nearest-neighbor distances between CD8 T cells and tumor cells.',
        'Identified a cross-platform reproducibility mismatch in cell counts, traced to floating-point drift between operating systems, and flagged a likely signal-spillover artifact: tumor and lung marker genes appearing in nearby immune cells.'
      ],
      results: [
        'Reconstructed cells had a median of 70 UMIs: enough for broad cell typing, too sparse to measure immune-exhaustion markers per cell, so that analysis has to happen at the neighborhood level.',
        'CD8 T cells sat a median of 14 micrometers from the nearest tumor cell in G2 tumor versus 37 micrometers in G3. The difference held when restricted to cells with direct CD8 or T-cell gene support.',
        'From the tumor\'s side, both grades looked alike: most tumor cells had no CD8 cell within 25 micrometers, pointing to patchy rather than broad infiltration.',
        'Because this is a single tissue section, the results are hypothesis-generating.'
      ],
      status: 'Ongoing. Next is a bin-expansion sensitivity test for spillover. A manuscript is in preparation with my mentor.',
      tools: ['Python', 'Scanpy', 'TensorFlow', 'StarDist', 'bin2cell', 'LuCA atlas', 'Visium HD'],
      collaborators: 'Mentored by {p:xiwei-wu}, who designed the overall project, provided the Visium HD data, analysis notebooks, and the nucleus segmentation my laptop could not run, and reviews my results. I ran the analysis on an 8 GB laptop.',
      figures: ['coh-funnel', 'coh-distance'] },

    { id: 'swarm', short: 'Robotic swarm', field: 'Medical robotics',
      question: 'Intravascular devices usually have to be pulled back out. Could a swarm of small robots do their work inside a blood vessel and then dissolve, so the patient never needs a second procedure? A soft, resorbable body is weak, so the structure still has to hold its shape against the vessel wall.',
      methods: [
        'Designed a 10 mm Kresling origami unit in Onshape, with a silk fibroin shell and a soybean oil core to stiffen it.',
        'Built a finite element digital twin in SOFA and vectorized the 100-robot swarm controller with NumPy (142 ms to 18 ms per frame).',
        'Drove the vessel wall with heart motion from the Stanford EchoNet-Dynamic dataset at up to 180 BPM.'
      ],
      results: [
        'In simulation, the soybean oil core raised radial blocking force 1,600%, from about 0.05 N to 0.841 N; tracking error was 0.145 mm over 100 trials. No physical prototype yet.',
        'Biomedical Engineering Honorable Mention at the Orange County Science and Engineering Fair, March 2026.'
      ],
      status: 'Complete (Nov 2025 – Mar 2026).',
      tools: ['SOFA', 'finite element modeling', 'origami design', 'EchoNet-Dynamic'],
      collaborators: 'Independent project at home and at Troy High School, advised by {p:silavong}.',
      figures: ['kresling', 'swarm-workflow'] },

    { id: 'nss', short: 'Ad Astra settlement', field: 'Aerospace and systems engineering',
      question: 'What would a permanent settlement of 10,000 people need so ships can arrive, depart, and be stored safely, and so its residents stay healthy and its community works?',
      methods: [
        'Designed the docking, launch, and spacecraft storage systems.',
        'Designed a six-degree-of-freedom dual-arm stabilizer and a magnetic rail launch.',
        'Designed the healthcare and society systems.',
        'Co-wrote the 50-page design paper with my team.'
      ],
      results: ['First Place, National Space Society Space Settlement Design Contest.', 'Presented at the International Space Development Conference 2026.'],
      status: 'Complete (Dec 2025 – Jul 2026).',
      tools: ['systems design', 'technical writing'],
      collaborators: 'A team effort. The systems listed above were mine; co-authors wrote the rest of the paper.',
      figures: ['nss-systems'] },

    { id: 'flexiv', short: 'Flexiv', field: 'Robotics, mechanical engineering',
      question: 'How do commercial tactile force sensors behave under repeated load, and how should they be mounted and logged for robotic manipulation?',
      methods: [
        'Repeated load testing for repeatability, drift, hysteresis, and uniformity.',
        'Designed and 3D-printed custom mounts.',
        'Wrote SDK scripts to log live sensor data.',
        'Simulated bipedal walking in MuJoCo, and set up robots on a gantry with college interns.'
      ],
      results: ['Wrote a formal characterization report.'],
      status: 'Complete (Jul–Aug 2026). The sensors tested are confidential, so I describe only the methods.',
      tools: ['MuJoCo', '3D printing', 'robot SDK', 'Python'],
      collaborators: 'Robotics intern at {o:flexiv}, Silicon Valley.',
      figures: ['flexiv-rig'] },

    { id: 'breathing', short: 'Breathing Ground', field: 'Earth science, remote sensing',
      question: 'Groundwater pumping makes the San Joaquin Valley floor sink, but the ground also rises and falls every season. A single radar measurement mixes the two. Can the first year of NISAR radar separate seasonal motion from long-term subsidence?',
      methods: [
        'Processed the first year of NISAR L-band radar (26 passes) in Python.',
        'Separated seasonal ground motion from the long-term trend.',
        'Validated against 13 GPS stations.',
        'Built an interactive web map (React, MapLibre) with seasonal and long-term layers.'
      ],
      results: ['Agreement with the GPS stations within about 1.8 cm.'],
      status: 'Submitted at the Chino Hills local event, Nov 14–15, 2026.',
      tools: ['Python', 'xarray', 'rasterio', 'h5py', 'React', 'MapLibre'],
      collaborators: 'I led a 6-person team as integrator, set the data formats and team decisions, and built the web application. Teammates {p:avinash-lee}, {p:tsz-liang}, {p:ismail-churaev}, {p:daniel-li}, and {p:pratheek-danam} processed the radar and GPS data.',
      figures: ['breathing'] },

    { id: 'renata', short: 'Team Renata', field: 'Synthetic biology',
      question: 'Can an engineered probiotic expressing a sulfonation operon detoxify secondary bile acids in post-cholecystectomy syndrome?',
      methods: ['Team wet-lab work built the engineered probiotic.', 'My role was Human Practices: I led the team\'s outreach, including a family science outreach event at Soka University.'],
      results: ['Proof-of-concept probiotic presented at the iGEM Grand Jamboree 2026.', 'Silver Medal.', 'IMPOWER Best Course Research Award.'],
      status: 'Complete (2026).',
      tools: ['Human Practices', 'synthetic biology'],
      collaborators: 'iGEM Team Renata with {o:ulp}. Teammates did the wet lab under {p:tasha-barr}\'s guidance.',
      figures: ['renata'] },

    { id: 'stanford-igem', short: 'Stanford iGEM', field: 'Synthetic biology',
      question: 'How could a genetic circuit be designed to address a biomedical problem?',
      methods: ['Co-authored a research proposal applying genetic circuit design to a medical problem.', 'Workshops on AI and synthetic biology.'],
      results: ['A co-authored genetic circuit design proposal.'],
      status: 'Complete (Jul 2026).',
      tools: ['genetic circuit design'], collaborators: 'Summer program team.', figures: [] },

    { id: 'aimi', short: 'Pneumonia AI', field: 'Medical imaging AI',
      question: 'Can a pipeline find and outline pneumonia on chest X-rays, and does it work equally well across patients?',
      methods: ['ResNet-18 classification, Faster R-CNN detection, and MedSAM segmentation.', 'Bias audit by age, sex, and imaging view.'],
      results: ['Presented fixes to our mentors.'],
      status: 'Complete (Jun 2026, two-week virtual program).',
      tools: ['ResNet-18', 'Faster R-CNN', 'MedSAM'], collaborators: 'An 8-person team.', figures: ['aimi'] },

    { id: 'leukemia', short: 'Leukemia classifier', field: 'Medical imaging',
      question: 'Can a deep learning model classify leukemia blood smear images on a small edge device?',
      methods: ['Trained a ResNet classifier on blood smear images.', 'Deployed it on an NVIDIA Jetson.'],
      results: ['NVIDIA Jetson AI Specialist Certification, August 2024.'],
      status: 'Complete (summer 2024, before 9th grade).',
      tools: ['ResNet', 'NVIDIA Jetson'], collaborators: 'Independent NVIDIA Deep Learning Institute project.', figures: ['leukemia'] }
  ];

  /* -------------------------------------------------------------------
     PROJECT detail pages: project.html?id=<id>. Order = prev/next order.
     ------------------------------------------------------------------- */
  var projects = [
    { id: 'neurotendrils', entry: 'neurotendrils', title: 'NeuroTendrils Suite', kicker: '501(c)(3) nonprofit · Mar 2025 – present',
      summary: 'Free, open brain-computer interface tools that take EEG from raw recording to a trained model to a safely gated robot arm, without data leaving the user\'s computer.',
      problem: 'BCI research tools are scattered and hard to set up, and EEG is personal data that should not have to leave the user\'s computer. Connecting a decoder to hardware without safeguards is risky, and results are hard to reproduce across labs and classrooms.',
      built: ['<b>NeuroFlow</b>, an EEG cleaning app.', '<b>NeuroStudio</b>, a local machine-learning workspace that trains SCCNet.', '<b>NeuroTendrils Hub</b>, a shared data registry for reproducible research.', '<b>NeuroLearn</b>, an education app with classroom kits.', 'A desktop app (Rust/Tauri shell, React/TypeScript interface, Python sidecar) with an EEG-to-AI-to-robot-arm pipeline gated by confidence threshold, prediction agreement, cooldown, and emergency stop.'],
      results: ['NeuroTendrils is a 501(c)(3) that raised $20,000 for free, open BCI tools.', 'Fully offline data handling and 100+ automated tests.', 'Entered in the 2026 Congressional App Challenge (CA-46).'],
      mine: 'I founded the nonprofit, serve as CEO, and lead the teams building the Suite.',
      tools: ['Rust', 'Tauri', 'React', 'TypeScript', 'Python', 'SCCNet'], figures: ['nt-arch', 'safety-gate'],
      links: [{ label: 'Source', url: 'https://github.com/NeuroTendrils/suite', kind: 'source' }] },

    { id: 'emotif', entry: 'emotif', title: 'Emotif closed-loop system', kicker: 'Independent research · 2025 – present',
      summary: 'The engineering side of Project Emotif: a per-window artifact cleaner, a layout-independent decoder, and a 3D world that grows from the decoded state.',
      problem: 'Consumer EEG headsets pick up blinks and jaw-muscle activity more strongly than brain activity. A decoder trained on that data can look accurate while it is mostly reading the face.',
      built: ['A per-window cleaner that measures blink and jaw activity at each electrode and regresses it out before decoding.', 'ASR redesigned for headsets with very few electrodes, plus a learned artifact detector.', 'One model that accepts any headset layout, mapped onto 17 scalp regions.', 'Every algorithm written twice, in Python and in browser JavaScript, with 7 test suites checking that both agree within 1e-8.', 'A closed-loop 3D world (browser, and Unreal Engine 5 over OSC) whose light, haze, clouds, wind, weather, and growth follow the decoded state, with a sham-control condition. Photosafe (WCAG 2.3.1) and accessible (WCAG 2.1 AA).'],
      results: ['Face share of decoder output cut from 29–36% to 6–9% on 28 unseen people.', 'Every decoder fell to chance on games it had not seen (valence AUC 0.63–0.79 within games, 0.47–0.50 across), so most consumer-EEG emotion accuracy reflects the stimulus.', 'A jaw clench moved the closed-loop world in 67% of windows with the standard pipeline and 25% brain-only (28/28 people, p = 1.5e-8).', 'Live ASR repair cut error 13–29% with no data dropped; artifact detector 93.4% accurate.', 'Now running in a pre-registered, IRB-reviewed 20-person study.'],
      mine: 'All of it: design, code, analysis, and study.',
      tools: ['Python', 'JavaScript', 'Unreal Engine 5', 'OSC', 'Emotiv Insight'], figures: ['eeg', 'emotif-pipeline'], links: [{ label: 'Open live', url: 'https://rj2020bro.github.io/emotif/', kind: 'live' }, { label: 'Source', url: 'https://github.com/RJ2020bro/emotif', kind: 'source' }], research: 'emotif' },

    { id: 'emotif-voyage', entry: 'emotif-voyage', title: 'Emotif Voyage', kicker: 'VR neurofeedback · Nov 2026 – present',
      summary: 'A 360° VR sailing world built from your brain state. Seas of stress, anxiety, anger, or low mood are stages, and the only way through is to calm down.',
      problem: 'Neurofeedback only helps if the feedback comes from the brain and the person can feel it. Most consumer-EEG games reward blinks and jaw tension, and a flat screen makes the feedback easy to ignore.',
      built: ['A three.js and WebXR world you look around in 360°, on screen or in a Meta Quest or Apple Vision Pro.', 'Regulation stages: a headwind holds the ship until a calm meter fills, and the meter only moves while decoded calm is above an adaptive personal bar.', 'Brain-only controls for steering, sail, and lanterns that freeze whenever the face is active.', 'A yoked sham control that replays a recorded session, and a logbook that exports seconds per stage as CSV.', 'Procedural sound, twelve sea traditions with 24 myths, and monuments with cards that cite their sources.'],
      results: ['Runs live in the browser with a simulated mind, or with an Emotiv Insight, Muse, or OpenBCI headset.', 'Uses the same brain-only Emotif decoder that cut the face share of output to 6–9%.'],
      mine: 'I designed and built it, with Claude Code as a coding tool.',
      tools: ['TypeScript', 'three.js', 'WebXR', 'Web Audio'], figures: ['emotif-pipeline'],
      links: [{ label: 'Open live', url: 'https://rj2020bro.github.io/emotif-voyage/', kind: 'live' }, { label: 'Source', url: 'https://github.com/RJ2020bro/emotif-voyage', kind: 'source' }], research: 'emotif' },

    { id: 'bioship', entry: 'bioship', title: 'BioShip', kicker: 'Creator and designer · 2026',
      summary: 'A free 3D ocean-voyage study game for USABO and AP Biology students, with 1,225 original questions I wrote across 30 islands, 1v1 duels, and a live leaderboard.',
      problem: 'USABO and AP Biology review is mostly flashcards and long question banks. It is hard to stay with it, and hard to practice against other people.',
      built: ['A three.js voyage across 30 islands in 10 seas.', 'Difficulty modes, a ranked mode, and 1v1 duels joined by game code.', 'A Firebase live leaderboard; the game installs as a web app.'],
      results: ['1,225 original USABO and AP Biology questions.', 'Free and live on the web.'],
      mine: 'I created and designed the game, wrote all 1,225 questions, and coded it with Claude Code.',
      tools: ['JavaScript', 'three.js', 'Firebase'], figures: ['bioship-map'],
      links: [{ label: 'Open live', url: 'https://rj2020bro.github.io/bioship/', kind: 'live' }, { label: 'Source', url: 'https://github.com/RJ2020bro/bioship', kind: 'source' }] },

    { id: 'breathing', entry: 'breathing', title: 'The Breathing Ground', kicker: 'NASA Space Apps 2026 · Team lead',
      summary: 'A map that separates seasonal ground movement from long-term sinking in California\'s San Joaquin Valley, using the first year of NISAR satellite radar.',
      problem: 'Groundwater pumping makes the valley floor sink, but the ground also rises and falls every season. A single radar measurement mixes the two, so it is hard to see which areas are permanently subsiding. Built for the "Dancing with the SARs" challenge at the Chino Hills local event, Nov 14–15, 2026.',
      built: ['As team lead and integrator, I set the data formats and team decisions and connected the data pipeline to the interface.', 'I built the React/MapLibre web app that shows seasonal and long-term motion as separate layers.'],
      results: ['Built from 26 NISAR passes.', 'Checked against 13 GPS stations, agreeing within about 1.8 cm.'],
      mine: 'Team lead, integration, and the web application. Teammates processed the radar and GPS data.',
      tools: ['Python', 'xarray', 'rasterio', 'h5py', 'React', 'MapLibre'], figures: ['breathing'], links: [], research: 'breathing' },

    { id: 'swarm', entry: 'swarm', title: 'Bioresorbable robotic swarm', kicker: 'OCSEF 2026 · Nov 2025 – Mar 2026',
      summary: 'Small origami robots for work inside blood vessels that dissolve after use, so the patient needs no second surgery to retrieve them.',
      problem: 'Intravascular devices usually have to be pulled back out. A robot that dissolves avoids retrieval surgery, but a soft, resorbable body is weak, and it has to hold its shape against the vessel wall.',
      built: ['A Kresling origami frame with a soybean oil core to stiffen the structure.', 'A finite element digital twin in SOFA, using matrix vectorization to reduce simulation lag.', 'Validation of the twin against the Stanford EchoNet-Dynamic dataset.'],
      results: ['Structural rigidity raised 1,600%, to 0.841 N radial force.', 'Biomedical Engineering Honorable Mention, OCSEF 2026.'],
      mine: 'Independent project: design, simulation, and validation.',
      tools: ['SOFA', 'finite element modeling', 'origami design'], figures: ['kresling', 'swarm-workflow'], links: [], research: 'swarm' },

    { id: 'nss', entry: 'nss', title: 'The Ad Astra Project', kicker: 'Space settlement design · NSS contest · First Place · Dec 2025 – Jul 2026', hero: 'nss-ad-astra-logo.jpg',
      summary: 'Docking, launch, and healthcare systems for a 10,000-person settlement, in a 50-page co-authored design paper.',
      problem: 'A permanent settlement of 10,000 people needs ships to arrive, depart, and be stored safely, and it needs to keep its residents healthy and its community working.',
      built: ['Docking, launch, and spacecraft storage systems.', 'A six-degree-of-freedom dual-arm stabilizer.', 'A magnetic rail launch system.', 'Healthcare and society systems.'],
      results: ['First Place, NSS Space Settlement Design Contest.', 'Presented at the International Space Development Conference (ISDC) 2026.'],
      mine: 'The systems above. Co-authors wrote the rest of the paper.',
      tools: ['systems design', 'technical writing'], figures: ['nss-systems'], links: [], research: 'nss' },

    { id: 'robosub', entry: 'robosub', title: 'RoboSub', kicker: 'Software and build specialist · Nov 2024 – Jul 2026', hero: 'robosub-2025-ryan-pool.jpg', heroPhoto: true,
      summary: 'I programmed computer vision for a $40,000+ autonomous submarine and did build work on the vehicle. Semifinalist in 2025 and 2026.',
      problem: 'An autonomous submarine has to find and identify its targets underwater with no one driving it.',
      built: ['Programmed the computer vision, using ZED 2i stereo cameras.', 'Build work on the vehicle.'],
      results: ['Semifinalist in 2025.', 'Semifinalist again in 2026.'],
      mine: 'Computer vision software and build work.',
      tools: ['computer vision', 'ZED 2i'], figures: ['robosub'], links: [] },

    { id: 'drone', entry: 'drone', title: 'REC Foundation Aerial Drone', kicker: 'Drone programmer · Oct 2024 – May 2026', hero: 'drone-nationals-2025.jpg', heroPhoto: true,
      summary: 'Autonomous flight logic I wrote for the Troy NJROTC competition drone. National First Place Coding Award (2026) and Skills and Teamwork Mission Champion in San Diego (2026).',
      problem: 'An autonomous drone has to fly on its own code, with no pilot.',
      built: ['Wrote the autonomous flight logic.'],
      results: ['National First Place Coding Award (May 2026).', 'Skills Mission Champion and Teamwork Mission Champion, City of San Diego aerial drone competition (2026).', 'Two-time National Qualifier.'],
      mine: 'The flight code.',
      tools: ['autonomous flight', 'programming'], figures: ['drone'], links: [] },

    { id: 'leukemia', entry: 'leukemia', title: 'Leukemia classifier on NVIDIA Jetson', kicker: 'Summer 2024, before 9th grade',
      summary: 'A ResNet classifier for leukemia blood smear images, deployed on an NVIDIA Jetson.',
      problem: 'Reading blood smears takes trained eyes. I wanted to see whether a small edge device could run a classifier for leukemia images.',
      built: ['Trained a ResNet classifier on blood smear images.', 'Deployed it on an NVIDIA Jetson.'],
      results: ['NVIDIA Jetson AI Specialist Certification, August 2024.'],
      mine: 'Independent NVIDIA Deep Learning Institute project.',
      tools: ['ResNet', 'NVIDIA Jetson'], figures: ['leukemia'], links: [{ label: 'Source', url: 'https://github.com/RJ2020bro/Jetson-nano-project', kind: 'source' }], research: 'leukemia' },

    { id: 'tweb', entry: 'tweb', title: 'TWEB student web studio', kicker: 'President · Oct 2025 – present',
      summary: 'A student-run studio inside the Troy Web Development Club, where teams build websites commissioned by real clients.',
      problem: 'Students learning web development rarely ship for real users, and local organizations often cannot afford a site.',
      built: ['Turned the club into a studio that builds paid sites for clubs, nonprofits, and local businesses.', 'Wrote the constitution and curriculum; teach weekly coding lessons.', 'Built a digital archive for the Orange County High School Wrestling Association.'],
      results: ['23 new clients in fall 2026.', 'Chosen every year since 2023 for Troy\'s prospective student event, out of 125 clubs.', 'Organizing Troy Hack, our first school-wide hackathon.'],
      mine: 'I run the club and the studio; student teams take on and build the commissioned sites.',
      tools: ['web development', 'teaching'], figures: ['tweb-flow'], links: [{ label: 'Club site', url: 'https://troy-clubs.web.app', kind: 'live' }] }
  ];

  /* -------------------------------------------------------------------
     MAKER PORTFOLIO (portfolio.html): one case-study spread per project,
     in this order. Text is pulled from `projects`, `research` and
     `entries` wherever it already exists, so the facts live in one place.
       short    name in the index and the sticky mini-index
       kicker   field, shown above the title
       entry    id in `entries` (dates come from it)
       figs     figure ids from figures.js (the "How it works" media)
       pair     two real photos shown side by side (no slider)
       stats    [value, what it measures]; every value is from the record
       didnt    what did not hold up (only where a source says so)
       next     what I would change next (only where a source says so)
       photos   3 to 5 files from photoSlots for the contact strip
       compact  true for a short spread
     ------------------------------------------------------------------- */
  function pick(list, id) { for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i]; return {}; }
  var portfolio = (function () {
    var P = function (id) { return pick(projects, id); }, Q = function (id) { return pick(research, id); }, E = function (id) { return pick(entries, id); };
    return [
      { id: 'emotif', short: 'Project Emotif', kicker: 'EEG brain-computer interface', title: 'Project Emotif',
        line: E('emotif').summary, role: 'Independent researcher', team: 'Solo, self-directed', entry: 'emotif',
        status: 'Ongoing: running a pre-registered, IRB-reviewed study with 20 participants.',
        problem: P('emotif').problem, built: P('emotif').built,
        mine: 'All of it: design, code, analysis, and study. I used AI coding assistants as tools while writing and debugging software; the research design, analysis decisions, and interpretation are my own.',
        figs: ['eeg', 'emotif-pipeline'],
        stats: [['29–36% → 6–9%', 'face share of decoder output, on 28 people the model never saw'], ['13 of 17', 'people scored higher stress for a horror video than relaxing music, brain signal only (p = 0.002)'], ['13–29%', 'less error from live ASR repair, with no data dropped'], ['93.4%', 'accuracy of the learned artifact detector']],
        points: ['After cleaning, valence and arousal decoding stayed above chance within games: 0.569 and 0.564 per 2-second window, 0.655 and 0.642 over 30 seconds.', 'On games the model had not seen, every decoder fell to chance (valence AUC 0.47–0.50), so the within-game accuracy mostly reflects the stimulus. A jaw clench moved the closed-loop world in 67% of windows with the standard pipeline and 25% brain-only.', 'Emotif Voyage turns the decoder into a 360° VR sailing world where calming down clears each stage.', 'Python and browser JavaScript versions of every algorithm agree within 1e-8 across 7 automated test suites.'],
        didnt: ['Between people, depression, anxiety, and sleepiness were at chance from the brain alone. The standard decoder\'s best result was about half face.', 'Letting one person\'s windows into both training and test inflated the same data to 82–92%, so every test uses people the model has never seen.'],
        next: Q('emotif').next,
        links: [{ label: 'Open live', url: 'https://rj2020bro.github.io/emotif/', kind: 'live' }, { label: 'Source', url: 'https://github.com/RJ2020bro/emotif', kind: 'source' }, { label: 'Emotif Voyage (VR)', url: 'https://rj2020bro.github.io/emotif-voyage/', kind: 'live' }, { label: 'Research write-up', url: 'research.html#e-emotif', kind: 'page' }],
        photos: ['emotif-world.jpg', 'emotif-headset.jpg', 'emotif-session.jpg', 'emotif-headset-2.jpg'], tools: P('emotif').tools },

      { id: 'swarm', short: 'Robotic swarm', kicker: 'Medical robotics', title: P('swarm').title,
        line: P('swarm').summary, role: 'Independent researcher', team: 'Solo, advised by {p:silavong}', entry: 'swarm', status: 'Complete.',
        problem: P('swarm').problem, built: P('swarm').built, mine: P('swarm').mine,
        figs: ['kresling', 'swarm-workflow'],
        stats: [['+1,600%', 'structural rigidity from the soybean oil core'], ['0.841 N', 'radial force against the vessel wall'], ['HM', 'Biomedical Engineering Honorable Mention, OCSEF 2026']],
        points: ['The SOFA digital twin was validated against the Stanford EchoNet-Dynamic dataset.'],
        links: [{ label: 'Research write-up', url: 'research.html#e-swarm', kind: 'page' }],
        photos: ['ocsef-ryan.jpg', 'ocsef-stage.jpg', 'ocsef-medal.jpg', 'ocsef-group.jpg'], tools: P('swarm').tools },

      { id: 'neurotendrils', short: 'NeuroTendrils Suite', kicker: 'Open BCI software and robotics', title: 'NeuroTendrils Suite',
        line: P('neurotendrils').summary, role: 'Founder and CEO', team: 'I lead the teams building the Suite', entry: 'neurotendrils',
        status: 'Ongoing. Entered in the 2026 Congressional App Challenge (CA-46).',
        problem: P('neurotendrils').problem, builtLabel: 'What the Suite includes', built: P('neurotendrils').built, mine: P('neurotendrils').mine,
        figs: ['nt-arch', 'safety-gate'],
        stats: [['$20,000', 'raised for free, open BCI tools'], ['100+', 'automated tests'], ['Offline', 'data handling: EEG never leaves the user\'s computer']],
        points: ['At a public demo booth at a community fair, I demonstrated the safety-gated robot arm to visitors.'],
        links: [{ label: 'Source', url: 'https://github.com/NeuroTendrils/suite', kind: 'source' }],
        photos: ['neurotendrils-arm.jpg', 'neurotendrils-ryan.jpg', 'neurotendrils-booth-demo.jpg', 'neurotendrils-booth.jpg', 'neurotendrils-dev.jpg'], tools: P('neurotendrils').tools },

      { id: 'robosub', short: 'RoboSub AUV', kicker: 'Underwater robotics · 2025 and 2026', title: 'RoboSub autonomous submarine',
        line: P('robosub').summary, role: 'Software and build specialist', team: 'Troy High School team', entry: 'robosub', status: 'Complete. Semifinalist in 2025 and 2026.',
        problem: P('robosub').problem, built: P('robosub').built, mine: P('robosub').mine,
        figs: ['robosub'], pair: { title: 'The vehicle, earlier and later', files: ['robosub-v1-auv.jpg', 'robosub-vehicle.jpg'] },
        stats: [['$40,000+', 'autonomous underwater vehicle'], ['2×', 'semifinalist, RoboSub 2025 and 2026']],
        points: ['Both semifinals are team results; my part was the computer vision software and build work.'],
        photos: ['robosub-2025-dive.jpg', 'robosub-2025-ryan-pool.jpg', 'robosub-pool-test.jpg', 'robosub-build.jpg', 'robosub-2025-wiring.jpg'], tools: P('robosub').tools },

      { id: 'drone', short: 'Aerial Drone', kicker: 'Autonomous flight', title: P('drone').title,
        line: P('drone').summary, role: 'Drone programmer', team: 'Troy NJROTC drone team', entry: 'drone', status: 'Complete.',
        problem: P('drone').problem, built: P('drone').built, mine: P('drone').mine,
        figs: ['drone'],
        stats: [['1st', 'National First Place Coding Award, May 2026, for the flight logic I wrote'], ['2', 'mission titles at the City of San Diego aerial drone competition, 2026: Skills and Teamwork'], ['2×', 'National Qualifier']],
        photos: ['drone-nationals-2025.jpg', 'drone-sd-trophies.jpg', 'drone-practice.jpg', 'drone-rec-flying.jpg', 'drone-course-troy.jpg'], tools: P('drone').tools },

      { id: 'nss', short: 'Ad Astra settlement', kicker: 'Space systems design', title: P('nss').title,
        line: P('nss').summary, role: 'Co-author; designed docking, launch, and healthcare systems', team: 'Team of co-authors', entry: 'nss', status: 'Complete. First Place.',
        problem: P('nss').problem, builtLabel: 'Systems I designed', built: P('nss').built, mine: P('nss').mine,
        figs: ['nss-systems'],
        stats: [['1st', 'NSS Space Settlement Design Contest'], ['50', 'pages in the co-authored design paper'], ['10,000', 'residents the settlement is designed for']],
        points: ['Presented at the International Space Development Conference (ISDC), June 4–7, 2026, in McLean, Virginia.'],
        photos: ['nss-ad-astra-logo.jpg', 'nss-isdc.jpg', 'nss-award-stage.jpg', 'nss-ad-astra-team.jpg'], tools: P('nss').tools },

      { id: 'breathing', short: 'Breathing Ground', kicker: 'NASA Space Apps 2026', title: P('breathing').title,
        line: P('breathing').summary, role: 'Team lead, integrator, and web app developer', team: 'Team of 6', entry: 'breathing', when: 'Oct–Nov 2026',
        status: 'Submitted at the Chino Hills local event, Nov 14–15, 2026.',
        problem: P('breathing').problem, built: P('breathing').built,
        mine: 'Team lead, integration, and the React/MapLibre web application. The radar and GPS processing was my teammates\' work: {p:avinash-lee}, {p:tsz-liang}, {p:ismail-churaev}, {p:daniel-li}, and {p:pratheek-danam}.',
        figs: ['breathing'],
        stats: [['26', 'NISAR radar passes'], ['13', 'GPS stations used for validation'], ['~1.8 cm', 'agreement with the GPS stations']],
        points: ['These are team results: my teammates processed the radar and GPS data behind them, and I built the map that shows them.'],
        photos: ['space-spacecraft-illustration.jpg', 'spaceapps-team-call.jpg'], tools: P('breathing').tools },

      { id: 'bioship', short: 'BioShip', kicker: 'Study game', title: 'BioShip',
        line: P('bioship').summary, role: 'Creator, designer, and lead developer', team: 'Solo, coded with Claude Code', entry: 'bioship', status: 'Live on the web.',
        problem: P('bioship').problem, built: P('bioship').built, mine: P('bioship').mine,
        figs: ['bioship-map'],
        stats: [['1,225', 'original USABO and AP Biology questions, all written by me'], ['30', 'islands in 10 seas']],
        links: [{ label: 'Open live', url: 'https://rj2020bro.github.io/bioship/', kind: 'live' }, { label: 'Source', url: 'https://github.com/RJ2020bro/bioship', kind: 'source' }],
        photos: ['bioship-gameplay.jpg'], tools: P('bioship').tools },

      { id: 'ocsefhacks', short: 'OCSEFHacks', kicker: 'Hackathon · 2026', title: 'OCSEFHacks project', compact: true,
        line: 'Our team\'s hackathon build: a dashboard with an indoor and outdoor comparison and a live sensor reading. It won the Grand Prize in the Advanced Category.',
        role: 'Competitor', team: 'Team entry', entry: 'ocsefhacks', status: 'Complete. Grand Prize, Advanced Category.',
        video: 'ocsefhacks-demo',
        stats: [['Grand Prize', 'Advanced Category, OCSEFHacks 2026']],
        photos: ['ocsefhacks-prizes.jpg', 'ocsefhacks-team.jpg'], tools: ['hackathon'] },

      { id: 'design', short: 'Design and Technology', kicker: 'Coursework', title: 'Design and Technology builds', compact: true,
        line: 'Cardboard product prototypes and a 3D-printed dog keychain from my A Level Design and Technology class.',
        role: 'Student', team: 'Class projects', when: '2026–27', status: 'Ongoing coursework.',
        pair: { title: 'Prototype and print', files: ['design-cardboard-prototypes.jpg', 'design-keychain.jpg'] },
        tools: ['prototyping', '3D printing'] },

      { id: 'leukemia', short: 'Leukemia classifier', kicker: 'Edge AI · 2024', title: P('leukemia').title, compact: true,
        line: P('leukemia').summary, role: 'Independent project', team: 'Solo', entry: 'leukemia',
        status: 'Complete. Earned the NVIDIA Jetson AI Specialist Certification, August 2024.',
        problem: P('leukemia').problem, built: P('leukemia').built, mine: P('leukemia').mine,
        figs: ['leukemia'],
        links: [{ label: 'Source', url: 'https://github.com/RJ2020bro/Jetson-nano-project', kind: 'source' }], tools: P('leukemia').tools }
    ];
  })();

  /* What is happening now (home page). Each item links to an entry. */
  var currently = [
    { entry: 'coh', label: 'Research', text: 'Mapping CD8 T cells around lung tumor cells at City of Hope. Next: a spillover sensitivity test, then the manuscript.' },
    { entry: 'emotif-study', label: 'Human study', text: 'Running the pre-registered, IRB-reviewed Emotif study with 20 participants.' },
    { entry: 'rach2', label: 'Concerto', text: 'Preparing the third movement of Rachmaninoff\'s Second Concerto as soloist with orchestra.' },
    { entry: 'tweb', label: 'Studio', text: 'Building sites for TWEB\'s 23 new fall clients, including the OC High School Wrestling Association archive.' }
  ];

  var academics = {
    school: 'Troy High School, SoCal',
    program: 'Engineering Pathway',
    classOf: '2028',
    gpa: [{ label: 'Weighted GPA', value: '4.75' }, { label: 'Unweighted GPA', value: '3.92' }],
    tests: [{ label: 'SAT', value: '1510', note: 'Aug 22, 2026' }],
    ap: [
      { exam: 'Computer Science A', score: 5 },
      { exam: 'Computer Science Principles', score: 5 },
      { exam: 'Precalculus', score: 5 },
      { exam: 'World History: Modern', score: 5 }
    ],
    current: ['AP Calculus BC', 'AP Physics 1', 'AP Biology', 'AP Chinese Language and Culture', 'AP U.S. History', 'A Level English Language', 'A Level Design and Technology'],
    honors: ['California Scholarship Federation', 'NVIDIA Jetson AI Specialist Certification (2024)'],
    honorEntries: ['aw-csf', 'aw-nvidia']
  };

  /* Skills matrix. projects: ids from `projects` or `research`, where a
     source says the skill was used. Empty list = listed skill, not tied
     to one project in the sources. */
  var skills = [
    { group: 'Programming', name: 'Python', projects: ['emotif', 'coh', 'breathing', 'neurotendrils', 'flexiv'] },
    { group: 'Programming', name: 'JavaScript', projects: ['emotif', 'bioship'] },
    { group: 'Programming', name: 'TypeScript and React', projects: ['neurotendrils', 'breathing'] },
    { group: 'Programming', name: 'Rust and Tauri', projects: ['neurotendrils'] },
    { group: 'Programming', name: 'C++', projects: [] },
    { group: 'Programming', name: 'three.js and Firebase', projects: ['bioship'] },
    { group: 'Programming', name: 'Git', projects: [] },
    { group: 'Machine learning', name: 'EEG decoding and artifact removal', projects: ['emotif', 'neurotendrils'] },
    { group: 'Machine learning', name: 'Deep learning for images (ResNet, Faster R-CNN, MedSAM)', projects: ['aimi', 'leukemia'] },
    { group: 'Machine learning', name: 'Computer vision', projects: ['robosub', 'aimi'] },
    { group: 'Machine learning', name: 'PyTorch, scikit-learn, NumPy, SciPy', projects: [] },
    { group: 'Machine learning', name: 'TensorFlow and Scanpy', projects: ['coh'] },
    { group: 'Machine learning', name: 'Statistics: permutation and Wilcoxon tests, leakage-free validation', projects: ['emotif'] },
    { group: 'CAD and fabrication', name: 'SOLIDWORKS and Onshape', projects: [] },
    { group: 'CAD and fabrication', name: '3D printing', projects: ['flexiv'] },
    { group: 'CAD and fabrication', name: 'Origami structure design', projects: ['swarm'] },
    { group: 'Simulation', name: 'SOFA finite element', projects: ['swarm'] },
    { group: 'Simulation', name: 'MuJoCo robot simulation', projects: ['flexiv'] },
    { group: 'Simulation', name: 'Unreal Engine 5', projects: ['emotif'] },
    { group: 'Lab and bio', name: 'Spatial transcriptomics (Visium HD, StarDist, bin2cell)', projects: ['coh'] },
    { group: 'Lab and bio', name: 'Human-subjects study design (IRB, OSF pre-registration)', projects: ['emotif'] },
    { group: 'Lab and bio', name: 'Sensor characterization', projects: ['flexiv'] },
    { group: 'Lab and bio', name: 'Synthetic biology and Human Practices', projects: ['renata', 'stanford-igem'] },
    { group: 'Data and hardware', name: 'Radar and geospatial data (xarray, rasterio, h5py, MapLibre)', projects: ['breathing'] },
    { group: 'Data and hardware', name: 'Edge AI on NVIDIA Jetson', projects: ['leukemia'] },
    { group: 'Data and hardware', name: 'Autonomous flight', projects: ['drone'] },
    { group: 'Data and hardware', name: 'Systems design and technical writing', projects: ['nss'] }
  ];


  /* LEADERSHIP page sections, in order. scale = [value, what it measures]
     shown as large figures; every value comes from the entry text. */
  var leadership = [
    { entry: 'tweb', video: 'tweb-trailer', scale: [['23', 'new clients in fall 2026'], ['125', 'clubs; TWEB is chosen every year for the prospective student event'], ['2023', 'club founded'], ['Oct 2025', 'president since']] },
    { entry: 'science-club', scale: [['500+', 'students in weekly meetings'], ['2', 'states: California and Washington'], ['2', 'national bowls I organize: Biology and Astronomy']] },
    { entry: 'neurotendrils', scale: [['$20,000', 'raised for free, open BCI tools'], ['100+', 'automated tests in the Suite'], ['501(c)(3)', 'nonprofit status']] },
    { entry: 'iexplore', scale: [['3', 'partner senior living locations'], ['100+', 'hours a year of monthly concerts'], ['2', 'new branches, Eastvale and OCSA']] },
    { entry: 'breathing', scale: [['6', 'students on the team I led'], ['13', 'GPS stations we validated against']] },
    { entry: 'la-tech-week', scale: [['Full', 'capacity on Partiful RSVPs'], ['2', 'classmates I co-organized with']] },
    { entry: 'njrotc', scale: [['PO2', 'Petty Officer Second Class']] },
    { entry: 'channel', scale: [] }
  ];

  /* Award groups, in page order. */
  var awardFields = [
    { id: 'science', label: 'Science and research' },
    { id: 'engineering', label: 'Engineering and robotics' },
    { id: 'computing', label: 'Computing and hackathons' },
    { id: 'music', label: 'Music' },
    { id: 'athletics', label: 'Athletics' },
    { id: 'academics', label: 'Academic recognition' }
  ];

  var interests = ['Hiking', 'Swimming', 'Travel, including China and Taiwan', 'Classical piano', 'Art: graphite drawing and sketching', 'Making videos about my projects'];


  /* -------------------------------------------------------------------
     TRY IT: live links (projects.html and the home page carousel).
     preview = id of a schematic drawing in figures.js (RJFig.preview).
     ------------------------------------------------------------------- */
  var launch = [
    { id: 'emotif', title: 'Project Emotif', kicker: 'Neural engineering · runs in the browser',
      line: 'Live EEG cleaning and decoding with a built-in simulator, so no headset is needed.',
      live: 'https://rj2020bro.github.io/emotif/', source: 'https://github.com/RJ2020bro/emotif', project: 'emotif' },
    { id: 'emotif-voyage', title: 'Emotif Voyage', kicker: 'VR neurofeedback · Meta Quest and browser',
      line: 'Sail a 360° sea built from your brain state. Calm down to clear each stage. A simulated mind sails until you connect a headset.',
      live: 'https://rj2020bro.github.io/emotif-voyage/', source: 'https://github.com/RJ2020bro/emotif-voyage', project: 'emotif-voyage' },
    { id: 'bioship', title: 'BioShip', kicker: 'Study game · USABO and AP Biology',
      line: 'A free 3D ocean voyage with 1,225 original biology questions, duels, and a live leaderboard.',
      live: 'https://rj2020bro.github.io/bioship/', source: 'https://github.com/RJ2020bro/bioship', project: 'bioship' },
    { id: 'leukemia', title: 'Leukemia blood smear classifier', kicker: 'NVIDIA Jetson Nano · 2024',
      line: 'A ResNet classifier for leukemia blood smear images, running on an NVIDIA Jetson Nano.',
      live: null, source: 'https://github.com/RJ2020bro/Jetson-nano-project', project: 'leukemia' }
  ];

  /* -------------------------------------------------------------------
     PHOTOS. Two lists feed every gallery on the site.

     photoSlots: fixed frames, each waiting for one file. Drop a file with
     the exact name into assets/photos/ and it replaces the placeholder
     on its own (the page tries to load it and keeps the placeholder if
     the file is missing). Edit alt and caption when the real photo is in.
       file     filename inside assets/photos/
       label    what the placeholder frame says belongs there
       alt      description of the real photo, for screen readers
       caption  caption under the photo and in the lightbox
       group    one id or a list. Filter chips: research builds leadership music art fun.
                Also used by page strips: awards (Awards page), about.
       pos      optional CSS object-position for cropping, e.g. '60% 75%'
       zoom     portrait.jpg only: how far the hero and About crops zoom in on pos
       project  id of a project page whose strip shows it (optional)
       entry    id of the entry it belongs to; its date is shown (optional)

     gallery: extra photos beyond the slots. Starts empty. Add objects:
       { src: 'assets/photos/any-name.jpg', alt: '...', caption: '...',
         project: 'emotif', group: 'research', date: '2026-11' }
     ------------------------------------------------------------------- */
  var photoSlots = [
    { file: 'portrait.jpg', label: 'Photo: portrait of Ryan', alt: 'Ryan standing in a museum under a domed ceiling projected with stars', caption: 'Ryan Jian', group: 'about', pos: '60% 75%', zoom: 2 },
    { file: 'emotif-world.jpg', label: 'Photo: Emotif running live', alt: 'A laptop running the Emotif app, with its 3D island world and affect map, and an Emotiv Insight headset in the foreground', caption: 'Emotif running live with an Emotiv Insight.', group: 'research', project: 'emotif', entry: 'emotif' },
    { file: 'emotif-headset.jpg', label: 'Photo: testing Emotif at school', alt: 'A student wearing an Emotiv Insight headset works at a laptop in a classroom', caption: 'Testing Emotif with an Emotiv Insight at school.', group: 'research', project: 'emotif', entry: 'emotif' },
    { file: 'emotif-headset-2.jpg', label: 'Photo: a classmate trying the headset', alt: 'A student wearing an Emotiv Insight headset, seen close up', caption: 'A classmate trying the Emotiv Insight.', group: 'research', project: 'emotif', entry: 'emotif' },
    { file: 'emotif-session.jpg', label: 'Photo: a testing session', alt: 'A testing session in a school lab, with the Emotiv Insight on the desk', caption: 'Testing Emotif with an Emotiv Insight at school.', group: 'research', project: 'emotif', entry: 'emotif' },
    { file: 'neurotendrils-ryan.jpg', label: 'Photo: Ryan with the robot arm', alt: 'Ryan at his desk next to the robot arm used in the NeuroTendrils demo', caption: 'At my desk with the robot arm.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-arm.jpg', label: 'Photo: robot arm and safety-gate screen', alt: 'The robot arm on a desk, with the NeuroTendrils Suite safety-gate screen on the monitor', caption: 'The robot arm with the Suite\'s safety-gate screen: confidence, consistent predictions, cooldown, and emergency stop.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-arm-2.jpg', label: 'Photo: the robot arm', alt: 'The robot arm beside a monitor showing the NeuroTendrils Suite safety-gate screen', caption: 'The real robot arm next to the Suite\'s safety-gate screen.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-dev.jpg', label: 'Photo: the Suite in VS Code', alt: 'A desk with the NeuroTendrils Suite source code open in VS Code and the robot arm beside it', caption: 'The Suite\'s source open in VS Code.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-poster.jpg', label: 'Poster: Congressional App Challenge 2026', alt: 'The NeuroTendrils Suite poster: a cartoon brain under the words EEG, AI, robotics', caption: 'The NeuroTendrils Suite poster for the 2026 Congressional App Challenge (CA-46).', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-thumb.jpg', label: 'Graphic: brain signals to AI to a real robot', alt: 'Promo graphic reading Brain signals, AI, real robot, with a photo of the robot arm', caption: 'Promo graphic: brain signals to AI to a real robot.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'ocsef-stage.jpg', label: 'Photo: OCSEF 2026 awards ceremony', alt: 'Students standing on stage with medals at the OCSEF 2026 awards ceremony', caption: 'OCSEF 2026 awards ceremony, Chapman University.', group: ['research', 'awards'], project: 'swarm', entry: 'aw-ocsef' },
    { file: 'ocsef-medal.jpg', label: 'Photo: OCSEF 2026 awards ceremony', alt: 'A student receiving a medal on stage at the OCSEF 2026 awards ceremony', caption: 'OCSEF 2026 awards ceremony, Chapman University.', group: ['research', 'awards'], project: 'swarm', entry: 'aw-ocsef' },
    { file: 'ocsef-group.jpg', label: 'Photo: OCSEF 2026 awards ceremony', alt: 'Award winners holding certificates and medals at the OCSEF 2026 awards ceremony', caption: 'OCSEF 2026 awards ceremony, Chapman University.', group: ['research', 'awards'], project: 'swarm', entry: 'aw-ocsef' },
    { file: 'ocsef-photo.jpg', label: 'Photo: OCSEF 2026 awards ceremony', alt: 'Families photographing award winners at the OCSEF 2026 awards ceremony', caption: 'OCSEF 2026 awards ceremony, Chapman University.', group: ['research', 'awards'], project: 'swarm', entry: 'aw-ocsef' },
    { file: 'renata-talk.jpg', label: 'Photo: Team Renata outreach talk', alt: 'A teammate presenting enzyme engineering slides in a classroom', caption: 'Team Renata Human Practices outreach session at Troy High School.', group: ['research', 'leadership'], entry: 'renata' },
    { file: 'renata-talk-2.jpg', label: 'Photo: Team Renata outreach talk', alt: 'A teammate presenting slides on bile-acid sulfotransferase', caption: 'Team Renata Human Practices outreach session at Troy High School.', group: ['research', 'leadership'], entry: 'renata' },
    { file: 'renata-outreach-microscope.jpg', label: 'Photo: students at the microscope', alt: 'Students looking through a microscope at the outreach session', caption: 'Team Renata Human Practices outreach session at Troy High School.', group: ['research', 'leadership'], entry: 'renata' },
    { file: 'renata-outreach-audience.jpg', label: 'Photo: the outreach audience', alt: 'Students listening at the outreach session', caption: 'Team Renata Human Practices outreach session at Troy High School.', group: ['research', 'leadership'], entry: 'renata' },
    { file: 'spaceapps-team-call.jpg', label: 'Photo: team working call', alt: 'A phone screen showing a video call with the Space Apps team', caption: 'The Breathing Ground team on a working call.', group: ['builds', 'leadership'], project: 'breathing', entry: 'breathing' },
    { file: 'bioship-gameplay.jpg', label: 'Screenshot: BioShip voyage', alt: 'The BioShip title screen: a parchment voyage map of islands with a Set sail button', caption: 'The BioShip title screen and voyage map.', group: 'builds', project: 'bioship', entry: 'bioship' },
    { file: 'latw-hosts.jpg', label: 'Photo: Meet Your Hosts', alt: 'A screen showing the Meet Your Hosts slide with Brooke Li, Ryan Jian, and Steven Liang', caption: 'The "Meet Your Hosts" slide: Brooke Li, Ryan Jian, and Steven Liang.', group: 'leadership', entry: 'la-tech-week' },
    { file: 'latw-presenting.jpg', label: 'Photo: What is LA Tech Week?', alt: 'A presenter beside a screen showing the What is LA Tech Week? slide', caption: 'The "What is LA Tech Week?" slide.', group: 'leadership', entry: 'la-tech-week' },
    { file: 'latw-hackathon.jpg', label: 'Photo: LA Tech Week Hackathon', alt: 'Participants at tables facing a screen showing the Hackathon Introduction slide', caption: 'Hackathon introduction at LA Tech Week 2026.', group: 'leadership', entry: 'la-tech-week' },
    { file: 'latw-room.jpg', label: 'Photo: the hackathon room', alt: 'The hackathon room with participants working at tables', caption: 'The hackathon room at LA Tech Week 2026.', group: 'leadership', entry: 'la-tech-week' },
    { file: 'latw-setup.jpg', label: 'Photo: projector and laptop', alt: 'A projector screen and laptop set up for the hackathon', caption: 'Projector and laptop, set up for the hackathon.', group: 'leadership', entry: 'la-tech-week' },
    { file: 'iexplore-concert.jpg', label: 'Photo: an iExplore concert', alt: 'Ryan playing an upright piano for residents at a senior living home', caption: 'Playing piano at a senior living home with iExplore.', group: ['music', 'leadership'], entry: 'iexplore' },
    { file: 'piano-home.jpg', label: 'Photo: grand piano', alt: 'A black grand piano with its lid open', caption: 'A grand piano.', group: ['music', 'fun'] },
    { file: 'art-lotus.jpg', label: 'Drawing: lotus flowers', alt: 'Original graphite drawing of lotus flowers, signed by Ryan', caption: 'Graphite drawing', group: ['art', 'fun'] },
    { file: 'art-creation-of-adam.jpg', label: 'Drawing: study after Michelangelo', alt: 'Signed graphite drawing copying Michelangelo\'s Creation of Adam, the two hands almost touching', caption: 'Graphite study after Michelangelo\'s Creation of Adam.', group: ['art', 'fun'] },
    { file: 'art-jojo.jpg', label: 'Drawing: fan art', alt: 'Graphite fan drawing of an anime character', caption: 'Graphite fan art', group: ['art', 'fun'] },
    { file: 'art-dragonite.jpg', label: 'Drawing: whiteboard sketch', alt: 'Dry-erase marker drawing of a cartoon dragon on a whiteboard', caption: 'Whiteboard sketch', group: ['art', 'fun'] },
    { file: 'ulp-soka-sign.jpg', label: 'Photo: ULP at Soka University', alt: 'A University Lab Partners and Soka University sign with an arrow', caption: 'University Lab Partners at Soka University.', group: 'research', entry: 'renata' },
    { file: 'ulp-outreach-lab.jpg', label: 'Photo: family science outreach', alt: 'Families and kids doing DNA bead activities at lab tables', caption: 'Team Renata Human Practices: family science outreach at Soka University.', group: ['research', 'leadership'], entry: 'renata' },
    { file: 'ulp-outreach-lab-2.jpg', label: 'Photo: family science outreach', alt: 'Kids and families at a science outreach event in a lab', caption: 'Team Renata Human Practices: family science outreach at Soka University.', group: ['research', 'leadership'], entry: 'renata' },
    { file: 'ulp-impower-award.jpg', label: 'Photo: IMPOWER award', alt: 'Team Renata on stage with medals in front of a screen congratulating the Best Course Research Award winner', caption: 'Team Renata receiving the IMPOWER Best Course Research Award.', group: ['research', 'awards'], entry: 'aw-impower' },
    { file: 'cooking-cheese-bread.jpg', label: 'Photo: cheese bread', alt: 'Homemade cheese bread rolls baking on a tray in the oven', caption: 'Homemade cheese bread in the oven.', group: 'fun' },
    { file: 'cooking-tomahawk.jpg', label: 'Photo: tomahawk steak', alt: 'A cooked tomahawk steak on a foil-lined tray', caption: 'A tomahawk steak I cooked.', group: 'fun' },
    { file: 'friends-hoco-photobooth.jpg', label: 'Photo: Homecoming photobooth strips', alt: 'Two Troy High School Homecoming 2026 photobooth strips', caption: 'Homecoming 2026 photobooth strips.', group: 'fun' },
    { file: 'friends-hoco-1.jpg', label: 'Photo: Homecoming 2026', alt: 'Friends dressed up for Homecoming 2026', caption: 'Homecoming 2026 with friends.', group: 'fun' },
    { file: 'friends-hoco-2.jpg', label: 'Photo: Homecoming 2026', alt: 'Friends posing in front of a painted backdrop at Homecoming 2026', caption: 'Homecoming 2026 with friends.', group: 'fun' },
    { file: 'friends-hoco-3.jpg', label: 'Photo: Homecoming 2026', alt: 'Friends in suits at Homecoming 2026', caption: 'Homecoming 2026 with friends.', group: 'fun' },
    { file: 'friends-hoco-4.jpg', label: 'Photo: Homecoming 2026', alt: 'Friends posing under a flower arch at Homecoming 2026', caption: 'Homecoming 2026 with friends.', group: 'fun' },
    { file: 'misc-dog-walk.jpg', label: 'Photo: walking the dogs', alt: 'Two dogs on leashes walking down a sidewalk at night', caption: 'Walking my two dogs at night.', group: 'fun' },
    { file: 'misc-dog-nap.jpg', label: 'Photo: dog napping', alt: 'A dog asleep on its back in a dog bed', caption: 'My dog, napping.', group: 'fun' },
    { file: 'art-whiteboard-dragon.jpg', label: 'Drawing: whiteboard dragon', alt: 'Whiteboard marker doodle of a long dragon', caption: 'Whiteboard dragon doodle', group: ['art', 'fun'] },
    { file: 'robosub-vehicle.jpg', label: 'Photo: the RoboSub vehicle', alt: 'The team\'s autonomous underwater vehicle on a table, with its ZED stereo camera and thrusters visible', caption: 'The team\'s autonomous underwater vehicle, with the ZED stereo camera and thrusters.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'coh-segmentation.jpg', label: 'Image: cell segmentation on Visium HD', alt: 'Nucleus segmentation outlines over a Visium HD lung tumor section', caption: 'Cell segmentation on a Visium HD lung tumor section.', group: 'research', entry: 'coh' },
    { file: 'coh-domains.jpg', label: 'Image: tissue domain map', alt: 'Colored map of tissue domains across a lung tumor section', caption: 'Tissue domain map.', group: 'research', entry: 'coh' },
    { file: 'coh-immune-context.jpg', label: 'Image: immune context map', alt: 'Map of a lung tumor section showing where CD8 T cells sit relative to tumor cells', caption: 'Immune context map: where CD8 T cells sit relative to tumor.', group: 'research', entry: 'coh' },
    { file: 'aimi-xray.jpg', label: 'Image: pneumonia detection on a chest X-ray', alt: 'A chest X-ray with predicted pneumonia regions outlined in red and ground truth in green', caption: 'Pneumonia detection on a chest X-ray: red is predicted, green is ground truth.', group: 'research', entry: 'aimi' },
    { file: 'tweb-club-fair.jpg', label: 'Photo: TWEB club fair booth', alt: 'Ryan at a club fair booth whose board reads Live Laugh Make (LLM)', caption: 'Club fair booth recruiting for the web design club.', group: 'leadership', project: 'tweb', entry: 'tweb' },
    { file: 'iexplore-club-fair.jpg', label: 'Photo: iExplore at the club fair', alt: 'Ryan at the club fair holding an iExplore Music flyer', caption: 'Recruiting for iExplore at the club fair.', group: ['leadership', 'music'], entry: 'iexplore' },
    { file: 'travel-golden-gate.jpg', label: 'Photo: Crissy Field', alt: 'Crissy Field beach with the Golden Gate Bridge behind', caption: 'Crissy Field beach, Golden Gate Bridge.', group: 'fun' },
    { file: 'travel-sf-palace.jpg', label: 'Photo: Palace of Fine Arts', alt: 'The Palace of Fine Arts in San Francisco', caption: 'Palace of Fine Arts, San Francisco.', group: 'fun' },
    { file: 'travel-sf-columns.jpg', label: 'Photo: Palace of Fine Arts columns', alt: 'Columns at the Palace of Fine Arts in San Francisco', caption: 'Palace of Fine Arts, San Francisco.', group: 'fun' },
    { file: 'travel-rodin.jpg', label: 'Photo: Rodin pose', alt: 'Ryan mimicking the pose of a Rodin sculpture', caption: 'Mimicking a Rodin sculpture.', group: 'fun' },
    { file: 'travel-bear.jpg', label: 'Photo: bear statue', alt: 'Ryan with a bear statue', caption: 'With a bear statue on a Bay Area trip.', group: 'fun' },
    { file: 'travel-bear-2.jpg', label: 'Photo: bear statue', alt: 'Ryan with a bear statue, a second angle', caption: 'With a bear statue on a Bay Area trip.', group: 'fun' },
    { file: 'travel-apple-park.jpg', label: 'Photo: Apple Park', alt: 'At a visitor event at Apple Park', caption: 'Apple Park visitor event.', group: 'fun' },
    { file: 'travel-apple-park-rainbow.jpg', label: 'Photo: Apple Park', alt: 'Apple Park during a visitor event', caption: 'Apple Park visitor event.', group: 'fun' },
    { file: 'misc-apple-park-meet.jpg', label: 'Photo: Apple Park event', alt: 'Ryan with Apple\'s CEO at an Apple Park event', caption: 'Meeting Apple\'s CEO at Apple Park.', group: 'fun' },
    { file: 'portrait-suit.jpg', label: 'Photo: formal portrait', alt: 'Ryan in a grey suit outdoors at night', caption: 'Ryan Jian', group: 'about', pos: '45% 62%', zoom: 1.25 },
    { file: 'nss-isdc.jpg', label: 'Photo: presenting at ISDC 2026', alt: 'The team presenting the space settlement design at ISDC 2026, with the NSS slide on screen', caption: 'Presenting at the International Space Development Conference 2026.', group: 'builds', project: 'nss', entry: 'isdc' },
    { file: 'neurotendrils-booth.jpg', label: 'Photo: NeuroTendrils booth', alt: 'Ryan and a friend at the NeuroTendrils booth with the robot arm', caption: 'NeuroTendrils public demo booth at a community fair.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-booth-demo.jpg', label: 'Photo: NeuroTendrils demo', alt: 'Ryan demonstrating the robot arm to a visitor at the booth', caption: 'NeuroTendrils public demo booth at a community fair.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'neurotendrils-booth-sign.jpg', label: 'Photo: making the booth sign', alt: 'Ryan writing a sign for the booth next to the robot arm', caption: 'NeuroTendrils public demo booth at a community fair.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'robosub-build.jpg', label: 'Photo: late-night build', alt: 'Teammates wiring the AUV on the floor during a build session', caption: 'A late-night build session, wiring the AUV.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-pool-test.jpg', label: 'Photo: pool testing', alt: 'Teammates testing the AUV at the edge of a pool', caption: 'Pool testing with teammates.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-thrusters.jpg', label: 'Photo: thrusters', alt: 'Close-up of the AUV thrusters and pressure hull', caption: 'Thrusters on the AUV.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-pool.jpg', label: 'Photo: competition pool', alt: 'The RoboSub competition pool at the Woollett Aquatics Center in Irvine', caption: 'The RoboSub competition pool, Woollett Aquatics Center, Irvine.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-team-village.jpg', label: 'Photo: Team Village map', alt: 'A projected RoboSub Team Village map listing the competing teams', caption: 'The RoboSub Team Village map.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'aimi-xray-2.jpg', label: 'Image: pneumonia detection, second result', alt: 'A second chest X-ray with predicted regions in red and ground truth in green', caption: 'Pneumonia detection on a chest X-ray: red is predicted, green is ground truth.', group: 'research', entry: 'aimi' },
    { file: 'iexplore-performance.jpg', label: 'Photo: performing for residents', alt: 'Ryan performing on a grand piano for senior home residents', caption: 'Performing for senior home residents with iExplore.', group: ['music', 'leadership'], entry: 'iexplore' },
    { file: 'art-fanart-group.jpg', label: 'Drawing: fan art', alt: 'A large graphite fan drawing of a group of characters', caption: 'Graphite fan art', group: ['art', 'fun'] },
    { file: 'aimi-shirt.jpg', label: 'Photo: AIMI swag', alt: 'A selfie in an AIMI program shirt', caption: 'AIMI swag.', group: 'fun' },
    { file: 'nss-ad-astra-logo.jpg', label: 'Image: The Ad Astra Project logo', alt: 'The Ad Astra Project logo: a rendered rotating-ring space settlement', caption: 'The Ad Astra Project.', group: 'builds', project: 'nss', entry: 'nss' },
    { file: 'nss-award-stage.jpg', label: 'Photo: First Place on stage', alt: 'The team on stage receiving its First Place certificate', caption: 'The team on stage receiving its First Place certificate.', group: ['builds', 'awards'], project: 'nss', entry: 'aw-nss' },
    { file: 'nss-ad-astra-team.jpg', label: 'Photo: the Ad Astra team', alt: 'The team in front of The Ad Astra Project slide', caption: 'The Ad Astra Project team.', group: 'builds', project: 'nss', entry: 'nss' },
    { file: 'nss-banners.jpg', label: 'Photo: NSS banners at ISDC', alt: 'The team in front of the NSS banners at ISDC 2026', caption: 'At the NSS banners, ISDC 2026.', group: 'builds', project: 'nss', entry: 'isdc' },
    { file: 'nss-hoot-gibson.jpg', label: 'Photo: with Hoot Gibson', alt: 'The team with astronaut Robert "Hoot" Gibson at ISDC 2026', caption: 'With astronaut Robert "Hoot" Gibson at ISDC 2026.', group: 'builds', project: 'nss', entry: 'isdc' },
    { file: 'nss-isdc-audience.jpg', label: 'Photo: ISDC session', alt: 'The audience at an ISDC 2026 session', caption: 'An ISDC 2026 session.', group: 'builds', project: 'nss', entry: 'isdc' },
    { file: 'nss-badge.jpg', label: 'Photo: ISDC badge', alt: 'Ryan holding his ISDC 2026 conference badge', caption: 'My ISDC 2026 badge.', group: 'builds', project: 'nss', entry: 'isdc' },
    { file: 'nss-dc-team.jpg', label: 'Photo: Lincoln Memorial Reflecting Pool', alt: 'The team at the Lincoln Memorial Reflecting Pool in Washington, D.C.', caption: 'At the Lincoln Memorial Reflecting Pool on the ISDC trip.', group: ['builds', 'fun'], project: 'nss', entry: 'isdc' },
    { file: 'drone-medals.jpg', label: 'Photo: drone team with medals', alt: 'The Troy NJROTC drone team with medals and a trophy', caption: 'Troy NJROTC team with medals and trophy, Autonomous Flight Skills Mission, NJROTC 2026 Blue and Gold Classic aerial drone competition.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'drone-team-table.jpg', label: 'Photo: pit table', alt: 'The drone team at its pit table', caption: 'The drone team at our pit table.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'drone-hall.jpg', label: 'Photo: competition hall', alt: 'The aerial drone competition hall', caption: 'The competition hall.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'drone-course.jpg', label: 'Photo: flight course', alt: 'The aerial drone flight course with hoops and gates', caption: 'The flight course.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'drone-course-troy.jpg', label: 'Photo: drone course at Troy', alt: 'An REC Aerial Drone competition course set up in the Troy High gym', caption: 'An REC Aerial Drone course in the Troy High gym.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'ocsefhacks-prizes.jpg', label: 'Photo: OCSEFHacks prizes', alt: 'The team at the OCSEF banner holding prize keyboards', caption: 'OCSEFHacks 2026 Grand Prize team.', group: ['builds', 'awards'], entry: 'ocsefhacks' },
    { file: 'ocsefhacks-team.jpg', label: 'Photo: OCSEFHacks team', alt: 'A team selfie at the OCSEFHacks venue', caption: 'OCSEFHacks 2026 Grand Prize team.', group: ['builds', 'awards'], entry: 'ocsefhacks' },
    { file: 'ocsef-ryan.jpg', label: 'Photo: OCSEF certificate', alt: 'Ryan holding his OCSEF certificate and medal at the 71st annual OCSEF, March 2026', caption: 'My OCSEF 2026 certificate and medal.', group: ['research', 'awards'], project: 'swarm', entry: 'aw-ocsef' },
    { file: 'robosub-auv-table.jpg', label: 'Photo: AUV on the workbench', alt: 'The AUV on a workbench, showing the pressure hull, thrusters, and aluminum frame', caption: 'The AUV on the workbench: pressure hull, thrusters, and aluminum frame.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-config.jpg', label: 'Photo: configuring the AUV', alt: 'Configuring the AUV control software on a laptop next to the vehicle', caption: 'Configuring the AUV\'s control software.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'neurotendrils-booth-demo-2.jpg', label: 'Photo: NeuroTendrils booth', alt: 'A visitor at the NeuroTendrils booth at a community fair', caption: 'NeuroTendrils public demo booth at a community fair.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'design-cardboard-prototypes.jpg', label: 'Photo: cardboard prototypes', alt: 'Cardboard product prototypes on a desk', caption: 'Cardboard prototypes, Design and Technology.', group: 'builds' },
    { file: 'science-club-biobowl.jpg', label: 'Photo: National Biology Bowl round', alt: 'A National Biology Bowl online round run by The Science Club', caption: 'A National Biology Bowl online round run by The Science Club.', group: 'leadership', entry: 'science-club' },
    { file: 'iexplore-residents.jpg', label: 'Photo: performing for residents', alt: 'Ryan\'s iExplore group with residents in a senior home lounge', caption: 'Performing for residents with iExplore.', group: ['music', 'leadership'], entry: 'iexplore' },
    { file: 'piano-home-duet.jpg', label: 'Photo: piano lesson at home', alt: 'Piano practice at home, with a younger student on keyboard', caption: 'Piano lesson at home.', group: 'music', entry: 'piano-teaching' },
    { file: 'swim-meet-mtsac.jpg', label: 'Photo: swim meet', alt: 'A swim meet at the Mt. SAC Mountie Aquatics Center', caption: 'A swim meet at Mt. SAC\'s Mountie Aquatics Center.', group: 'fun', entry: 'swim' },
    { file: 'swim-meet-mtsac-2.jpg', label: 'Photo: swim meet', alt: 'The pool and stands at the Mt. SAC Mountie Aquatics Center', caption: 'A swim meet at Mt. SAC\'s Mountie Aquatics Center.', group: 'fun', entry: 'swim' },
    { file: 'swim-team-pool.jpg', label: 'Photo: teammates in the pool', alt: 'Swim teammates together in the pool', caption: 'Teammates in the pool.', group: 'fun', entry: 'swim' },
    { file: 'swim-team-pool-2.jpg', label: 'Photo: teammates in the pool', alt: 'Swim teammates in the pool', caption: 'Teammates in the pool.', group: 'fun', entry: 'swim' },
    { file: 'swim-team-pool-3.jpg', label: 'Photo: teammates in the pool', alt: 'Swim teammates in a sunlit pool', caption: 'Teammates in the pool.', group: 'fun', entry: 'swim' },
    { file: 'swim-team-friends.jpg', label: 'Photo: after a meet', alt: 'Swim teammates on the pool deck after a meet', caption: 'Teammates on the pool deck after a meet.', group: 'fun', entry: 'swim' },
    { file: 'swim-team-bus.jpg', label: 'Photo: the team bus', alt: 'The swim team on the bus to a meet', caption: 'The team bus to a meet.', group: 'fun', entry: 'swim' },
    { file: 'fun-badminton.jpg', label: 'Photo: badminton', alt: 'Playing badminton with a friend on an indoor court', caption: 'Badminton with a friend.', group: 'fun' },
    { file: 'friends-formal.jpg', label: 'Photo: formal', alt: 'Friends dressed up at a formal event', caption: 'Friends at a formal.', group: 'fun' },
    { file: 'fun-pie-prep.jpg', label: 'Photo: pie fundraiser, before', alt: 'Ryan in a shower cap and plastic poncho before a pie-in-the-face fundraiser', caption: 'School pie-in-the-face fundraiser, before and after.', group: 'fun' },
    { file: 'fun-pie-face.jpg', label: 'Photo: pie fundraiser, after', alt: 'Ryan covered in whipped cream after a pie-in-the-face fundraiser', caption: 'School pie-in-the-face fundraiser, before and after.', group: 'fun' },
    { file: 'njrotc-friends.jpg', label: 'Photo: NJROTC and boba', alt: 'Ryan in NJROTC uniform with a friend, balancing on fallen bleachers over a puddle, holding boba', caption: 'NJROTC uniform, a puddle, and boba.', group: 'fun', entry: 'njrotc' },
    { file: 'misc-dog-belly.jpg', label: 'Photo: belly up', alt: 'A dog lying belly up on the floor', caption: 'Belly up.', group: 'fun' },
    { file: 'cooking-tomahawk-2.jpg', label: 'Photo: sliced tomahawk', alt: 'Sliced tomahawk steak with chimichurri', caption: 'The tomahawk, sliced, with chimichurri.', group: 'fun' },
    { file: 'misc-fullerton-chinese-school.jpg', label: 'Photo: community event talk', alt: 'Ryan speaking at a Fullerton Chinese School community event', caption: 'Speaking at a Fullerton Chinese School community event.', group: 'fun' },
    { file: 'drone-sd-trophies.jpg', label: 'Photo: San Diego trophies', alt: 'Ryan in his NJROTC jacket holding two trophies with teammates', caption: 'Skills Mission and Teamwork Mission Champion, City of San Diego aerial drone competition, 2026.', group: ['builds', 'awards'], project: 'drone', entry: 'aw-sd-skills' },
    { file: 'drone-sd-team.jpg', label: 'Photo: Troy NJROTC drone squad', alt: 'The full Troy NJROTC drone squad with trophies', caption: 'Skills Mission and Teamwork Mission Champion, City of San Diego aerial drone competition, 2026.', group: ['builds', 'awards'], project: 'drone', entry: 'aw-sd-skills' },
    { file: 'drone-sd-trophy.jpg', label: 'Photo: team with trophy', alt: 'The team with a trophy and their instructor', caption: 'Skills Mission and Teamwork Mission Champion, City of San Diego aerial drone competition, 2026.', group: ['builds', 'awards'], project: 'drone', entry: 'aw-sd-skills' },
    { file: 'drone-sd-group.jpg', label: 'Photo: Troy team', alt: 'The Troy team on the gym floor', caption: 'Skills Mission and Teamwork Mission Champion, City of San Diego aerial drone competition, 2026.', group: ['builds', 'awards'], project: 'drone', entry: 'aw-sd-skills' },
    { file: 'drone-practice.jpg', label: 'Photo: drone practice', alt: 'A drone programming practice session on laptops beside the netted flight cage', caption: 'Drone programming practice next to the flight cage.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'robosub-home-build.jpg', label: 'Photo: kitchen-table build', alt: 'Teammates wiring the AUV at a kitchen table', caption: 'Wiring the AUV at a kitchen table.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'design-keychain.jpg', label: 'Photo: 3D-printed keychain', alt: 'Ryan holding a 3D-printed dog keychain he made', caption: 'A 3D-printed dog keychain I made, Design and Technology.', group: 'builds' },
    { file: 'piano-mtac-trophy.jpg', label: 'Photo: MTAC Theme Festival trophy', alt: 'A trophy next to the Liebesleid score and an adjudicator sheet', caption: '1st Place, MTAC Orange County Theme Festival 2025 (Liebesleid, Kreisler–Rachmaninoff).', group: ['music', 'awards'], entry: 'aw-theme' },
    { file: 'piano-theme-2026-medal.jpg', label: 'Photo: Theme Festival 2026 medal', alt: 'Ryan in a black shirt wearing a gold medal on a red ribbon, holding his adjudicator sheet', caption: '1st Place, MTAC Orange County Theme Festival 2026 (Beethoven, Appassionata Sonata, third movement).', group: ['music', 'awards'], entry: 'aw-theme-2026', pos: '70% 40%' },
    { file: 'piano-kawai-stage.jpg', label: 'Photo: on stage at the piano', alt: 'Ryan seated at a Kawai concert grand piano on a recital hall stage', caption: 'On stage before playing.', group: 'music', entry: 'piano' },
    { file: 'piano-awards-stage.jpg', label: 'Photo: piano awards on stage', alt: 'Three pianists holding trophies in front of a Kawai concert grand', caption: 'Awards on stage after a piano competition.', group: 'music', entry: 'piano' },
    { file: 'piano-carol.jpg', label: 'Photo: Carol of the Bells', alt: 'Ryan playing Carol of the Bells at a holiday performance', caption: 'Carol of the Bells at a holiday performance.', group: ['music', 'leadership'], entry: 'iexplore' },
    { file: 'piano-recital-friends.jpg', label: 'Photo: studio recital', alt: 'Ryan with a fellow pianist at a studio recital', caption: 'At a studio recital with a fellow pianist.', group: 'music', entry: 'piano' },
    { file: 'travel-nasa-houston.jpg', label: 'Photo: Space Center Houston', alt: 'Ryan outside Space Center Houston', caption: 'Space Center Houston (NASA Johnson).', group: 'fun' },
    { file: 'travel-rocks.jpg', label: 'Photo: seawall pose', alt: 'Ryan striking a goofy pose on a seawall by the bay', caption: 'A seawall by the bay.', group: 'fun' },
    { file: 'friends-hoco-selfie.jpg', label: 'Photo: Troy Warriors selfie', alt: 'A selfie with friends in front of a Troy Warriors backdrop', caption: 'Troy Warriors backdrop selfie.', group: 'fun' },
    { file: 'friends-holiday-arch.jpg', label: 'Photo: holiday lights', alt: 'Friends under a holiday light arch', caption: 'Under the holiday lights with friends.', group: 'fun' },
    { file: 'fun-badminton-2.jpg', label: 'Photo: jump smash', alt: 'Ryan jumping for a smash on a badminton court', caption: 'Badminton: jump smash.', group: 'fun' },
    { file: 'fun-badminton-3.jpg', label: 'Photo: clear', alt: 'Ryan hitting a clear on a badminton court', caption: 'Badminton: a clear from the back.', group: 'fun' },
    { file: 'cooking-ribeye.jpg', label: 'Photo: seared ribeye', alt: 'A seared ribeye steak on a plate', caption: 'A seared ribeye.', group: 'fun' },
    { file: 'robosub-2025-ryan-pool.jpg', label: 'Photo: in the competition pool', alt: 'Ryan in the RoboSub 2025 competition pool', caption: 'RoboSub 2025: in the competition pool.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-2025-dive.jpg', label: 'Photo: AUV lowered into the pool', alt: 'The AUV being lowered into the pool at RoboSub 2025', caption: 'RoboSub 2025: lowering the AUV into the pool.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-2025-wiring.jpg', label: 'Photo: wiring the penetrators', alt: 'Wiring the hull penetrators on the AUV at RoboSub 2025', caption: 'RoboSub 2025: wiring the hull penetrators.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-2025-auv.jpg', label: 'Photo: AUV on the team table', alt: 'The AUV on the team table at RoboSub 2025', caption: 'RoboSub 2025: the AUV on our team table.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-2025-pool-test.jpg', label: 'Photo: in-water testing', alt: 'In-water testing of the AUV at RoboSub 2025', caption: 'RoboSub 2025: in-water testing.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-2025-tent.jpg', label: 'Photo: team tent', alt: 'The Troy High School team tent at RoboSub 2025', caption: 'RoboSub 2025: the Troy High School team tent.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-2025-pool.jpg', label: 'Photo: competition pool', alt: 'The RoboSub 2025 competition pool', caption: 'RoboSub 2025.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-v1-auv.jpg', label: 'Photo: earlier AUV build', alt: 'An earlier AUV build with an aluminum box hull', caption: 'An earlier AUV build, with an aluminum box hull.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'robosub-frame-home.jpg', label: 'Photo: frame assembly', alt: 'Assembling the AUV frame at home', caption: 'Assembling the frame at home.', group: 'builds', project: 'robosub', entry: 'robosub' },
    { file: 'drone-course-troy-2.jpg', label: 'Photo: drone course at Troy', alt: 'The REC Aerial Drone course in the Troy High gym', caption: 'An REC Aerial Drone course in the Troy High gym.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'iexplore-dec2024.jpg', label: 'Photo: iExplore Senior Performance', alt: 'The iExplore group with its Senior Performance banner at a senior home, December 2024', caption: 'iExplore Senior Performance, December 22, 2024.', group: ['music', 'leadership'], entry: 'iexplore' },
    { file: 'cooking-tomahawk-3.jpg', label: 'Photo: tomahawk steak', alt: 'A tomahawk steak on a foil-lined tray', caption: 'The tomahawk steak.', group: 'fun' },
    { file: 'cooking-basque-cheesecake.jpg', label: 'Photo: Basque cheesecake', alt: 'A Basque cheesecake in its parchment', caption: 'A Basque cheesecake I baked.', group: 'fun' },
    { file: 'friends-hoco-5.jpg', label: 'Photo: Homecoming 2026', alt: 'Friends seated together at Homecoming 2026', caption: 'Homecoming 2026 with friends.', group: 'fun' },
    { file: 'friends-hoco-6.jpg', label: 'Photo: Homecoming 2026', alt: 'Friends posing at Homecoming 2026', caption: 'Homecoming 2026 with friends.', group: 'fun' },
    { file: 'friends-bikes.jpg', label: 'Photo: bike ride', alt: 'Friends on a neighborhood bike ride', caption: 'A neighborhood bike ride with friends.', group: 'fun' },
    { file: 'misc-rocket-trail.jpg', label: 'Photo: rocket launch trail', alt: 'A rocket launch trail in the dusk sky between buildings', caption: 'Rocket launch trail at dusk.', group: 'fun' },
    { file: 'fun-model-kit.jpg', label: 'Photo: model kit', alt: 'A built model kit figure', caption: 'Model kit build.', group: 'fun' },
    { file: 'fun-pokemon-30th.jpg', label: 'Photo: Pokémon 30th Celebration box', alt: 'Holding a sealed Pokémon 30th Celebration Elite Trainer Box', caption: 'Pokémon 30th Celebration Elite Trainer Box.', group: 'fun' },
    { file: 'travel-china-eeg-exhibit.jpg', label: 'Photo: EEG exhibit', alt: 'An EEG headset exhibit on a mannequin head at a science museum in China', caption: 'EEG exhibit at a science museum in China.', group: ['fun', 'research'], project: 'emotif' },
    { file: 'travel-china-quantum-exhibit.jpg', label: 'Photo: quantum computer model', alt: 'A quantum computer model at a science museum in China', caption: 'A quantum computer model at a science museum in China.', group: 'fun' },
    { file: 'china-greatwall.jpg', label: 'Photo: Great Wall at Mutianyu', alt: 'Ryan on the Great Wall at Mutianyu, with the wall winding over green hills', caption: 'Great Wall at Mutianyu.', group: ['fun', 'china'] },
    { file: 'china-greatwall-heroes.jpg', label: 'Photo: Great Wall at Mutianyu', alt: 'Ryan beside a carved stone on the Great Wall at Mutianyu', caption: 'Great Wall at Mutianyu.', group: ['fun', 'china'] },
    { file: 'china-pku-campus.jpg', label: 'Photo: Peking University campus', alt: 'A courtyard on the Peking University campus', caption: 'Peking University campus.', group: ['fun', 'china'] },
    { file: 'china-pku-lake.jpg', label: 'Photo: Peking University, Weiming Lake', alt: 'Ryan sitting by Weiming Lake on the Peking University campus', caption: 'Peking University campus, Weiming Lake.', group: ['fun', 'china'] },
    { file: 'china-pku-pagoda.jpg', label: 'Photo: Peking University, Boya Pagoda', alt: 'Boya Pagoda among trees on the Peking University campus', caption: 'Peking University campus, Boya Pagoda.', group: ['fun', 'china'] },
    { file: 'china-pku-cs.jpg', label: 'Photo: Peking University School of Computer Science', alt: 'Ryan at the entrance of the Peking University School of Computer Science', caption: 'Visiting the Peking University School of Computer Science.', group: ['fun', 'china'] },
    { file: 'china-lushan-lake.jpg', label: 'Photo: Lake at Lushan', alt: 'Ryan at a railing by a lake at Lushan', caption: 'Lake at Lushan.', group: ['fun', 'china'] },
    { file: 'china-lushan-waterfall.jpg', label: 'Photo: Waterfall at Lushan', alt: 'A tall waterfall falling into a green pool at Lushan', caption: 'Waterfall at Lushan.', group: ['fun', 'china'] },
    { file: 'china-huanglong-waterfall.jpg', label: 'Photo: Huanglong Pool waterfall', alt: 'Ryan sitting on rocks by the Huanglong Pool waterfall at Lushan', caption: 'Huanglong Pool waterfall, Lushan.', group: ['fun', 'china'] },
    { file: 'china-lushan-hang.jpg', label: 'Photo: Lushan hike', alt: 'Ryan hanging from a rock ledge on a Lushan hike', caption: 'Hanging from a rock on a Lushan hike.', group: ['fun', 'china'] },
    { file: 'china-monkey.jpg', label: 'Photo: A monkey on the trail', alt: 'A monkey sitting on a wooden railing beside a trail', caption: 'A monkey on the trail.', group: ['fun', 'china'] },
    { file: 'china-whitedeer-academy.jpg', label: 'Photo: White Deer Grotto Academy', alt: 'The gate of White Deer Grotto Academy', caption: 'White Deer Grotto Academy, one of China\'s oldest academies.', group: ['fun', 'china'] },
    { file: 'china-whitedeer-pavilion.jpg', label: 'Photo: White Deer Grotto Academy', alt: 'Ryan seated in a pavilion at White Deer Grotto Academy', caption: 'White Deer Grotto Academy.', group: ['fun', 'china'] },
    { file: 'china-whitedeer-stele.jpg', label: 'Photo: White Deer Grotto Academy', alt: 'A stone stele with a white deer statue in a grotto at White Deer Grotto Academy', caption: 'White Deer Grotto Academy.', group: ['fun', 'china'] },
    { file: 'china-longgong-gate.jpg', label: 'Photo: Longgong Cave entrance', alt: 'The ornate painted entrance gate to Longgong Cave', caption: 'Entrance to Longgong Cave.', group: ['fun', 'china'] },
    { file: 'china-cave.jpg', label: 'Photo: Inside Longgong Cave', alt: 'Ryan inside Longgong Cave, lit in purple and blue', caption: 'Inside Longgong Cave.', group: ['fun', 'china'] },
    { file: 'china-soccer-night.jpg', label: 'Photo: Night soccer', alt: 'A floodlit soccer field at night in China', caption: 'Night soccer in China.', group: ['fun', 'china'] },
    { file: 'china-food-buns.jpg', label: 'Photo: Pineapple buns', alt: 'Pineapple buns on a wooden plate', caption: 'Pineapple buns.', group: ['fun', 'china'] },
    { file: 'china-hanfu-dinner.jpg', label: 'Photo: Dinner in hanfu', alt: 'Ryan in hanfu at a table in a themed restaurant', caption: 'Dinner in hanfu at a themed restaurant.', group: ['fun', 'china'] },
    { file: 'china-houhai-night.jpg', label: 'Photo: Houhai lake at night', alt: 'Houhai lake at night in Beijing, with lit buildings across the water and lotus leaves in front', caption: 'Houhai lake at night, Beijing.', group: ['fun', 'china'] },
    { file: 'china-tiananmen-night.jpg', label: 'Photo: Tiananmen at night', alt: 'Tiananmen at night in Beijing', caption: 'Tiananmen at night, Beijing.', group: ['fun', 'china'] },
    { file: 'china-forbidden-gate.jpg', label: 'Photo: Gate of Heavenly Purity', alt: 'Ryan standing in the Gate of Heavenly Purity in the Forbidden City', caption: 'Gate of Heavenly Purity, Forbidden City.', group: ['fun', 'china'] },
    { file: 'china-forbidden-city.jpg', label: 'Photo: Forbidden City', alt: 'Ryan on a marble terrace in the Forbidden City', caption: 'Forbidden City, Beijing.', group: ['fun', 'china'] },
    { file: 'china-red-wall.jpg', label: 'Photo: Beijing', alt: 'Ryan leaning against a red wall in Beijing', caption: 'Beijing.', group: ['fun', 'china'] },
    { file: 'china-hangzhou-qianwang.jpg', label: 'Photo: Qian Wang Temple', alt: 'The entrance gate of Qian Wang Temple in Hangzhou', caption: 'Qian Wang Temple, Hangzhou.', group: ['fun', 'china'] },
    { file: 'china-shanghai-yuyuan.jpg', label: 'Photo: Yuyuan Garden', alt: 'Ryan in front of Yuyuan Garden buildings in Shanghai', caption: 'Yuyuan Garden, Shanghai.', group: ['fun', 'china'] },
    { file: 'china-shanghai-yuyuan-street.jpg', label: 'Photo: Yuyuan Garden', alt: 'A crowded street of traditional buildings at Yuyuan Garden in Shanghai', caption: 'Yuyuan Garden, Shanghai.', group: ['fun', 'china'] },
    { file: 'china-shanghai-aerial.jpg', label: 'Photo: Shanghai from above', alt: 'Shanghai and the Huangpu River seen from an observation deck', caption: 'Shanghai and the Huangpu River from the observation deck.', group: ['fun', 'china'] },
    { file: 'china-shanghai-towers.jpg', label: 'Photo: Lujiazui skyscrapers', alt: 'Ryan below the Lujiazui skyscrapers in Shanghai', caption: 'Lujiazui skyscrapers, Shanghai.', group: ['fun', 'china'] },
    { file: 'china-shanghai-bund-night.jpg', label: 'Photo: The Bund at night', alt: 'The lit Shanghai skyline across the river from the Bund at night', caption: 'The Bund at night, Shanghai.', group: ['fun', 'china'] },
    { file: 'taiwan-alishan.jpg', label: 'Photo: Alishan forest trail', alt: 'Ryan on a misty forest trail at Alishan', caption: 'Alishan forest trail.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-jiufen.jpg', label: 'Photo: Jiufen lantern alley', alt: 'A narrow alley hung with red lanterns in Jiufen', caption: 'Lantern alley in Jiufen.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-shilin-market.jpg', label: 'Photo: Shilin Night Market', alt: 'The lit entrance of Shilin Night Market in Taipei', caption: 'Shilin Night Market, Taipei.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-arcade-hoops.jpg', label: 'Photo: Arcade basketball', alt: 'Ryan shooting at an arcade basketball game', caption: 'Arcade basketball.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-sky-stairs.jpg', label: 'Photo: Stairway to the sky', alt: 'Ryan with an umbrella at the top of a white stairway sculpture in the rain', caption: 'Stairway to the sky in the rain.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-rain-statue.jpg', label: 'Photo: Rainy day stop', alt: 'Ryan beside a large statue with an umbrella on a rainy day', caption: 'Rainy day stop.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-piano-cafe.jpg', label: 'Photo: Piano café', alt: 'Ryan next to a grand piano in a café', caption: 'Piano café.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-sun-moon-lake.jpg', label: 'Photo: Sun Moon Lake', alt: 'Sun Moon Lake with green mountains behind', caption: 'Sun Moon Lake.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-alishan-three-gen.jpg', label: 'Photo: Three Generations Trees', alt: 'The Three Generations Trees on a mossy forest floor at Alishan', caption: 'Three Generations Trees, Alishan.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-alishan-tree.jpg', label: 'Photo: Giant cypress', alt: 'A giant cypress tree in the fog at Alishan', caption: 'Giant cypress in the fog, Alishan.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-alishan-pond.jpg', label: 'Photo: Sister Ponds', alt: 'The Sister Ponds at Alishan, with a small pavilion on the water', caption: 'Sister Ponds, Alishan.', group: ['fun', 'taiwan'] },
    { file: 'taiwan-souffle-pancakes.jpg', label: 'Photo: Soufflé pancakes', alt: 'Ryan with a plate of soufflé pancakes at a restaurant in Taipei', caption: 'Soufflé pancakes in Taipei.', group: ['fun', 'taiwan'] },
    { file: 'drone-nationals-2025.jpg', label: 'Photo: 2025 National Championship', alt: 'Troy HS NJROTC Team 4 holding a team banner at the 2025 National JROTC All-Service Aerial Drone Championship', caption: 'Troy HS NJROTC Team 4 at the 2025 National JROTC All-Service Aerial Drone Championship.', group: ['builds', 'awards'], project: 'drone', entry: 'aw-rec-qual' },
    { file: 'drone-rec-flying.jpg', label: 'Photo: competing at a REC event', alt: 'Competing at a REC Foundation aerial drone event, with the course and arches behind', caption: 'Competing at a REC Foundation aerial drone event.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'drone-rec-team-2025.jpg', label: 'Photo: 2025 West Championship team', alt: 'The Troy drone team at the 2025 West Aerial Drone Championship', caption: 'Troy drone team at the 2025 West Aerial Drone Championship.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'swim-jv-finals.jpg', label: 'Graphic: JV Finals', alt: 'Troy Aquatics League Championships JV Finals graphic with the Crestview League title', caption: 'Troy Aquatics League Championships, JV Finals, Crestview League.', group: 'fun', entry: 'swim' },
    { file: 'swim-medals.jpg', label: 'Photo: swim medals', alt: 'Swim meet medals on red, white and blue ribbons', caption: 'Swim meet medals.', group: 'fun', entry: 'swim' },
    { file: 'swim-meet-esperanza.jpg', label: 'Photo: away meet', alt: 'The pool at an away meet at Esperanza High', caption: 'Away meet at Esperanza High.', group: 'fun', entry: 'swim' },
    { file: 'njrotc-military-ball.jpg', label: 'Photo: Military Ball', alt: 'Troy NJROTC cadets at dinner tables at the Military Ball', caption: 'Troy NJROTC Military Ball, March 2025.', group: ['fun', 'leadership'], entry: 'njrotc' },
    { file: 'njrotc-ball-night.jpg', label: 'Photo: NJROTC formal night', alt: 'NJROTC cadets in dress uniforms at night', caption: 'NJROTC formal night.', group: ['fun', 'leadership'], entry: 'njrotc' },
    { file: 'njrotc-intel-visit.jpg', label: 'Photo: Intel visit', alt: 'Troy NJROTC cadets in front of the Intel building', caption: 'NJROTC tour of Intel\'s museum.', group: ['fun', 'leadership'], entry: 'njrotc' },
    { file: 'njrotc-intel-tour.jpg', label: 'Photo: Intel museum', alt: 'NJROTC cadets inside the Intel museum', caption: 'NJROTC tour of Intel\'s museum.', group: ['fun', 'leadership'], entry: 'njrotc' },
    { file: 'njrotc-memphis.jpg', label: 'Photo: Memphis trip', alt: 'Troy NJROTC cadets on a lawn in Memphis', caption: 'Troy NJROTC trip to Memphis.', group: ['fun', 'leadership'], entry: 'njrotc' },
    { file: 'travel-oceanone.jpg', label: 'Photo: OceanOne', alt: 'The OceanOne humanoid diving robot on display, lit in blue', caption: 'OceanOne humanoid diving robot on display.', group: 'fun' },
    { file: 'friends-troy-formal-selfie.jpg', label: 'Photo: formal selfie', alt: 'A selfie with friends at a Troy formal', caption: 'At a Troy formal with friends.', group: 'fun' },
    { file: 'misc-dog-plush.jpg', label: 'Photo: dog with a plush', alt: 'A dog lying with a dragon plush toy', caption: 'My dog and the dragon plush.', group: 'fun' },
    { file: 'community-indoor-gathering.jpg', label: 'Photo: Group gathering', alt: 'A group posing together indoors', caption: 'Group gathering.', group: 'leadership' },
    { file: 'travel-architectural-model.jpg', label: 'Photo: Architectural display', alt: 'An architectural model seen from above', caption: 'Architectural display.', group: 'fun' },
    { file: 'tech-aws-event-space.jpg', label: 'Photo: AWS event space', alt: 'Ryan seated beneath the illuminated AWS logo', caption: 'Under the AWS sign.', group: ['builds', 'workbench'] },
    { file: 'community-outdoor-gathering.jpg', label: 'Photo: Group outing', alt: 'A group posing in front of an arched entrance', caption: 'Group outing.', group: ['leadership', 'fun'] },
    { file: 'space-spacecraft-illustration.jpg', label: 'Image: The Breathing Ground', alt: 'A satellite above Earth alongside a painted figure and covered wagons', caption: 'Illustration for The Breathing Ground, our NASA Space Apps project.', group: ['builds', 'research'], project: 'breathing', entry: 'breathing' },
    { file: 'community-table-gathering.jpg', label: 'Photo: Around the table', alt: 'People gathered around a table, seen from above', caption: 'Around the table.', group: 'leadership' },
    { file: 'robotics-chassis-floats.jpg', label: 'Photo: Underwater robot chassis', alt: 'An underwater robot chassis with yellow floats and propellers', caption: 'Underwater robot chassis.', group: ['builds', 'workbench', 'underwater-designs'] },
    { file: 'robotics-sensor-electronics.jpg', label: 'Photo: Robot sensor and electronics', alt: 'A close-up of a mounted sensor with two round openings and wiring behind it', caption: 'Robot sensor and electronics.', group: ['builds', 'workbench'] },
    { file: 'robotics-workbench-test.jpg', label: 'Photo: Hardware test setup', alt: 'A small vehicle on the floor beside a desk and monitor', caption: 'Hardware test setup.', group: ['builds', 'workbench'] },
    { file: 'piano-recital-hall.jpg', label: 'Photo: California Baptist University concert hall', alt: 'A grand piano on the recital hall stage at California Baptist University', caption: 'The stage for my second California Baptist University concert.', group: 'music', entry: 'cbu' },
    { file: 'cyberpatriot-platinum-certificate.jpg', label: 'Photo: CyberPatriot XVII Platinum Semifinalist certificate and trophy', alt: 'A CyberPatriot XVII Platinum Semifinalist certificate and trophy beside each other', caption: 'CyberPatriot XVII Platinum Semifinalist certificate and trophy.', group: 'awards', entry: 'cyberpatriot' },
    { file: 'life-athletic-field-sunset.jpg', label: 'Photo: Sunset over the field', alt: 'Sunset over an athletic field beneath scattered clouds', caption: 'Sunset over the field.', group: 'fun' },
    { file: 'robotics-white-tethered-prototype.jpg', label: 'Photo: Tethered underwater robot prototype', alt: 'A white underwater robot frame surrounded by cables', caption: 'Tethered underwater robot prototype.', group: ['builds', 'workbench', 'underwater-designs'] },
    { file: 'robotics-red-float-prototype.jpg', label: 'Photo: Underwater robot prototype with flotation', alt: 'A red underwater robot surrounded by floats and wiring', caption: 'Underwater robot prototype with flotation.', group: ['builds', 'workbench', 'underwater-designs'] },
    { file: 'drone-course-obstacle-arches.jpg', label: 'Photo: Aerial drone course', alt: 'A row of brightly colored flight arches inside a gym', caption: 'Aerial drone course.', group: ['builds', 'workbench'], entry: 'drone', project: 'drone' },
    { file: 'drone-course-controller.jpg', label: 'Photo: At the drone course', alt: 'Cadets beside a drone obstacle course, one holding a controller', caption: 'At the drone course.', group: ['builds', 'workbench'], entry: 'drone', project: 'drone' },
    { file: 'life-school-friends-selfie.jpg', label: 'Photo: With friends at school', alt: 'Friends posing for a selfie indoors', caption: 'With friends at school.', group: 'fun' },
    { file: 'tech-cleanroom-attire.jpg', label: 'Photo: Cleanroom attire', alt: 'A person wearing a white cleanroom suit beside technical equipment', caption: 'Cleanroom attire.', group: ['research', 'workbench'] },
    { file: 'life-outdoor-group-selfie.jpg', label: 'Photo: Outdoor group selfie', alt: 'Three friends taking a selfie outside', caption: 'Outdoor group selfie.', group: 'fun' },
    { file: 'life-birthday-cake.jpg', label: 'Photo: Birthday cake', alt: 'A person sitting at a kitchen counter with a birthday cake', caption: 'Birthday cake.', group: 'fun' },
    { file: 'music-stage-group.jpg', label: 'Photo: JCM chamber competition', alt: 'Performers lined up on a concert hall stage at the JCM chamber competition', caption: 'On stage at the JCM chamber competition.', group: 'music', entry: 'piano' },
    { file: 'robotics-board-heatsink.jpg', label: 'Photo: Embedded computing board', alt: 'A hand holding a computing board with a large finned heatsink', caption: 'Embedded computing board.', group: ['builds', 'workbench'] },
    { file: 'swim-outdoor-venue.jpg', label: 'Photo: Outdoor swim venue', alt: 'An outdoor competition pool behind a row of blue and yellow barriers', caption: 'Outdoor swim venue.', group: 'fun', entry: 'swim' },
    { file: 'swim-aquatics-center.jpg', label: 'Photo: Meet day at the aquatics center', alt: 'An outdoor pool with a crowd along the deck', caption: 'Meet day at the aquatics center.', group: 'fun', entry: 'swim' },
    { file: 'swim-pool-twilight.jpg', label: 'Photo: Pool at twilight', alt: 'An outdoor lap pool under floodlights and a twilight sky', caption: 'Pool at twilight.', group: 'fun', entry: 'swim' },
    { file: 'swim-shark-arch.jpg', label: 'Photo: Under the shark arch', alt: 'Friends standing inside a large inflatable shark mouth', caption: 'Under the shark arch.', group: 'fun', entry: 'swim' },
    { file: 'drone-quadcopter-wiring.jpg', label: 'Photo: Quadcopter hardware and wiring', alt: 'A small quadcopter frame and loose wires on a work surface', caption: 'Quadcopter hardware and wiring.', group: ['builds', 'workbench'], entry: 'drone', project: 'drone' },
    { file: 'music-performance-bouquets.jpg', label: 'Photo: solo concert at California Baptist University', alt: 'Ryan holding bouquets after his solo concert at California Baptist University', caption: 'After my solo concert at California Baptist University.', group: 'music', entry: 'cbu' },
    { file: 'swim-butterfly-stroke.jpg', label: 'Photo: Butterfly in the pool', alt: 'A swimmer with both arms extended above the water during a butterfly stroke', caption: 'Butterfly in the pool.', group: 'fun', entry: 'swim' },
    { file: 'music-recital-group-bouquets.jpg', label: 'Photo: Robert Turner Concerto Competition', alt: 'Ryan and fellow Robert Turner Concerto Competition winners holding bouquets in a church hall', caption: 'Robert Turner Concerto Competition, with the other winners.', group: 'music', entry: 'aw-turner' },
    /* Empty slots: placeholders until the file is added (they can be moved up once filled). */
    { file: 'emotif-cleaning-plot.png', label: 'Image: EEG before and after artifact cleaning', alt: 'Plot of an EEG trace before and after artifact cleaning', caption: 'An EEG window before and after the per-window artifact cleaning.', group: 'research', project: 'emotif', entry: 'emotif' },
    { file: 'neurotendrils-app.png', label: 'Screenshot: NeuroTendrils desktop app', alt: 'The NeuroTendrils desktop app', caption: 'The NeuroTendrils desktop app.', group: 'builds', project: 'neurotendrils', entry: 'neurotendrils' },
    { file: 'swarm-prototype.jpg', label: 'Photo: Kresling origami prototype', alt: 'A Kresling origami prototype of the robotic swarm unit', caption: 'A Kresling origami prototype for the bioresorbable robotic swarm.', group: 'research', project: 'swarm', entry: 'swarm' },
    { file: 'swarm-sofa.png', label: 'Image: SOFA digital twin simulation', alt: 'The SOFA finite element digital twin of the swarm unit', caption: 'The finite element digital twin in SOFA.', group: 'research', project: 'swarm', entry: 'swarm' },
    { file: 'swarm-poster.jpg', label: 'Photo: OCSEF 2026 poster', alt: 'The robotic swarm poster at OCSEF 2026', caption: 'The robotic swarm project at OCSEF 2026.', group: 'research', project: 'swarm', entry: 'swarm' },
    { file: 'breathing-ground-map.png', label: 'Screenshot: The Breathing Ground map', alt: 'The Breathing Ground web map of the San Joaquin Valley', caption: 'The Breathing Ground web map, with seasonal and long-term motion as separate layers.', group: 'builds', project: 'breathing', entry: 'breathing' },
    { file: 'spaceapps-team.jpg', label: 'Photo: Space Apps team in Chino Hills', alt: 'The NASA Space Apps team at the Chino Hills local event', caption: 'Our NASA Space Apps team at the Chino Hills local event.', group: 'leadership', project: 'breathing', entry: 'breathing' },
    { file: 'drone.jpg', label: 'Photo: the competition drone', alt: 'The REC Foundation competition drone', caption: 'The REC Foundation Aerial Drone Competition drone.', group: 'builds', project: 'drone', entry: 'drone' },
    { file: 'tweb-team.jpg', label: 'Photo: the TWEB team', alt: 'Members of the Troy Web Development Club', caption: 'The TWEB student web studio.', group: 'leadership', project: 'tweb', entry: 'tweb' },
    { file: 'tweb-wrestling-site.png', label: 'Screenshot: OC High School Wrestling Association archive', alt: 'The digital archive site for the OC High School Wrestling Association', caption: 'The digital archive TWEB built for the OC High School Wrestling Association.', group: 'leadership', project: 'tweb', entry: 'tweb-wrestling' },
    { file: 'science-club-tedx.jpg', label: 'Photo: TEDx talk in the Seattle area', alt: 'Ryan giving a TEDx talk in the Seattle area', caption: 'TEDx talk in the Seattle area with The Science Club.', group: 'leadership', entry: 'tedx' },
    { file: 'piano-performance.jpg', label: 'Photo: at the piano', alt: 'Ryan performing at the piano', caption: 'Performing at the piano.', group: 'music', entry: 'piano' }
  ];
  var gallery = [];

  /* VIDEOS: shown in the gallery (with a play badge) and the lightbox, and
     mounted anywhere with <div data-video="id"></div>. Never autoplays.
       id       used by data-video
       src      the .mp4 (H.264, "faststart" so it can start before it fully loads)
       poster   still image shown before play (also the gallery thumbnail)
       title    short name;  caption: one line under the player
       duration display text, e.g. '1:57'
       w, h     the video's pixel size, so the player keeps its shape before it loads
       audio    set false for clips with no sound track (they stay muted, no sound button)
       group    gallery filter, one id or a list; entry: entry id for the date */
  var videos = [
    { id: 'barum', w: 540, h: 960,  src: 'assets/video/barum-performance.mp4', poster: 'assets/video/barum-performance-poster.jpg',
      title: 'Barum Music Foundation competition, 2026', caption: 'Performing on a Steinway at the Barum Music Foundation competition, 2026.',
      alt: 'Ryan performing on a Steinway grand piano at the Barum Music Foundation competition', duration: '1:57', group: ['music', 'fun'], entry: 'aw-barum' },
    { id: 'soccer-night', w: 406, h: 720,  src: 'assets/video/fun-soccer-night.mp4', poster: 'assets/video/fun-soccer-night-poster.jpg',
      title: 'Soccer at dusk', caption: 'Soccer for fun at dusk.', alt: 'Playing soccer at dusk on a lit field', duration: '0:30', group: 'fun' },
    { id: 'soccer-goal', w: 540, h: 960,  src: 'assets/video/fun-soccer-goal.mp4', poster: 'assets/video/fun-soccer-goal-poster.jpg',
      title: 'Into the goal', caption: 'Into the goal.', alt: 'A soccer ball rolling into the goal', duration: '0:13', audio: false, group: 'fun' },
    { id: 'pancake', w: 540, h: 960,  src: 'assets/video/cooking-pancake-flip.mp4', poster: 'assets/video/cooking-pancake-flip-poster.jpg',
      title: 'Scallion pancake flip', caption: 'Flipping a scallion pancake.', alt: 'Flipping a scallion pancake in a pan', duration: '0:11', group: 'fun' },
    { id: 'practice', w: 360, h: 640,  src: 'assets/video/piano-practice-room.mp4', poster: 'assets/video/piano-practice-room-poster.jpg',
      title: 'In the practice room', caption: 'Practicing piano at Stanford University.', alt: 'Ryan practicing piano in a Stanford University practice room', duration: '1:00', group: ['music', 'fun'] },
    { id: 'airport', w: 404, h: 720, src: 'assets/video/piano-airport.mp4', poster: 'assets/video/piano-airport-poster.jpg',
      title: 'Airport piano', caption: 'Playing a public piano at the airport.', alt: 'Ryan playing a public grand piano in an airport terminal', duration: '0:40', group: ['music', 'fun'] },
    { id: 'costume-basketball', w: 1280, h: 720, src: 'assets/video/fun-costume-basketball.mp4', poster: 'assets/video/fun-costume-basketball-poster.jpg',
      title: 'Costume basketball', caption: 'Costume pickup basketball at school.', alt: 'A pickup basketball game at school with players in a banana suit and scrubs', duration: '0:54', group: 'fun' },
    { id: 'ocsefhacks-demo', w: 406, h: 720, src: 'assets/video/ocsefhacks-demo.mp4', poster: 'assets/video/ocsefhacks-demo-poster.jpg',
      title: 'OCSEFHacks project demo', caption: 'OCSEFHacks project demo.', alt: 'A laptop showing the hackathon project dashboard with an indoor and outdoor comparison and a live sensor reading', duration: '0:35', group: ['builds', 'awards'], entry: 'ocsefhacks' },
    { id: 'tweb-trailer', w: 1280, h: 720, src: 'assets/video/tweb-trailer.mp4', poster: 'assets/video/tweb-trailer-poster.jpg',
      title: 'TWEB club trailer', caption: 'The TWEB club trailer: built by students and shown at Troy\'s prospective student event.', alt: 'The TWEB Troy Web Development Club trailer', duration: '1:06', group: 'leadership', project: 'tweb' }
  ];

  /* LIFE OUTSIDE THE LAB (fun.html): a collage, in this order, filterable
     by category (lifeCats). Videos play inline on hover or tap, muted
     until clicked.
     { type: 'text', cat, kicker, title, body, entry or link } is a written tile;
     { type: 'photo', cat, file } shows a photo slot by filename;
     { type: 'video', cat, id } shows a video from `videos`;
     { type: 'album', cat, id, title, intro, cover, files: [...], link } is a
     photo essay: one cover tile that opens all its photos in order. */
  var lifeCats = [
    { id: 'sports', label: 'Sports' }, { id: 'cooking', label: 'Cooking and food' }, { id: 'art', label: 'Art' },
    { id: 'friends', label: 'Friends' }, { id: 'everyday', label: 'Dogs and everyday' }, { id: 'music', label: 'Music' },
    { id: 'travel', label: 'Travel' }, { id: 'njrotc', label: 'NJROTC' }
  ];
  var life = [
    { type: 'text', cat: 'sports', kicker: 'Sports', title: 'Swim and dive', body: 'Troy High School Swim and Dive, 2024 to 2026. Scholar Athlete Award and Athletic Award in 2025 and 2026, and Crestview League winners with the team.', entry: 'swim' },
    { type: 'photo', cat: 'sports', file: 'swim-team-pool.jpg' },
    { type: 'photo', cat: 'sports', file: 'life-athletic-field-sunset.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-outdoor-venue.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-aquatics-center.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-pool-twilight.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-shark-arch.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-butterfly-stroke.jpg' },
    { type: 'video', cat: 'sports', id: 'soccer-night' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-photobooth.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-architectural-model.jpg' },
    { type: 'photo', cat: 'friends', file: 'community-outdoor-gathering.jpg' },
    { type: 'photo', cat: 'friends', file: 'life-school-friends-selfie.jpg' },
    { type: 'photo', cat: 'friends', file: 'life-outdoor-group-selfie.jpg' },
    { type: 'photo', cat: 'everyday', file: 'life-birthday-cake.jpg' },
    { type: 'photo', cat: 'art', file: 'art-lotus.jpg' },
    { type: 'photo', cat: 'art', file: 'art-creation-of-adam.jpg' },
    { type: 'video', cat: 'cooking', id: 'pancake' },
    { type: 'text', cat: 'music', kicker: 'Piano, for fun', title: 'Not only for competitions', body: 'Twelve years of classical piano, and I still sit down to play for the fun of it.', link: { label: 'Music', url: 'fun.html#music' } },
    { type: 'photo', cat: 'everyday', file: 'misc-dog-walk.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-meet-mtsac.jpg' },
    { type: 'photo', cat: 'friends', file: 'fun-pie-prep.jpg' },
    { type: 'photo', cat: 'friends', file: 'fun-pie-face.jpg' },
    { type: 'text', cat: 'sports', kicker: 'Sports', title: 'Soccer for fun', body: 'Pickup soccer at dusk, under the field lights.' },
    { type: 'photo', cat: 'cooking', file: 'cooking-tomahawk.jpg' },
    { type: 'photo', cat: 'cooking', file: 'cooking-tomahawk-2.jpg' },
    { type: 'photo', cat: 'cooking', file: 'cooking-tomahawk-3.jpg' },
    { type: 'photo', cat: 'cooking', file: 'cooking-ribeye.jpg' },
    { type: 'photo', cat: 'cooking', file: 'cooking-basque-cheesecake.jpg' },
    { type: 'photo', cat: 'cooking', file: 'china-food-buns.jpg' },
    { type: 'photo', cat: 'cooking', file: 'taiwan-souffle-pancakes.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-jv-finals.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'njrotc-military-ball.jpg' },
    { type: 'video', cat: 'sports', id: 'costume-basketball' },
    { type: 'photo', cat: 'njrotc', file: 'njrotc-friends.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-2.jpg' },
    { type: 'photo', cat: 'art', file: 'art-whiteboard-dragon.jpg' },
    { type: 'photo', cat: 'music', file: 'piano-theme-2026-medal.jpg' },
    { type: 'video', cat: 'music', id: 'barum' },
    { type: 'photo', cat: 'music', file: 'piano-kawai-stage.jpg' },
    { type: 'text', cat: 'travel', kicker: 'Travel', title: 'China and Taiwan', body: 'Summer trips across China and Taiwan.', entry: 'travel-2025' },
    { type: 'album', cat: 'travel', id: 'china', title: 'China', intro: 'Summer trip across China: Beijing, Shanghai, Hangzhou, Lushan, caves and waterfalls.', cover: 'china-greatwall.jpg',
      files: ['china-greatwall.jpg', 'china-greatwall-heroes.jpg', 'china-pku-campus.jpg', 'china-pku-lake.jpg', 'china-pku-pagoda.jpg', 'china-pku-cs.jpg', 'china-houhai-night.jpg', 'china-tiananmen-night.jpg', 'china-forbidden-gate.jpg', 'china-forbidden-city.jpg', 'china-red-wall.jpg', 'china-lushan-lake.jpg', 'china-lushan-waterfall.jpg', 'china-huanglong-waterfall.jpg', 'china-lushan-hang.jpg', 'china-monkey.jpg', 'china-whitedeer-academy.jpg', 'china-whitedeer-pavilion.jpg', 'china-whitedeer-stele.jpg', 'china-longgong-gate.jpg', 'china-cave.jpg', 'china-hangzhou-qianwang.jpg', 'china-shanghai-yuyuan.jpg', 'china-shanghai-yuyuan-street.jpg', 'china-shanghai-aerial.jpg', 'china-shanghai-towers.jpg', 'china-shanghai-bund-night.jpg', 'china-soccer-night.jpg', 'china-food-buns.jpg', 'china-hanfu-dinner.jpg'] },
    { type: 'album', cat: 'travel', id: 'taiwan', title: 'Taiwan', intro: 'Summer trip across Taiwan: Alishan, Sun Moon Lake, Jiufen, Taipei.', cover: 'taiwan-alishan.jpg',
      files: ['taiwan-alishan.jpg', 'taiwan-alishan-three-gen.jpg', 'taiwan-alishan-tree.jpg', 'taiwan-alishan-pond.jpg', 'taiwan-sun-moon-lake.jpg', 'taiwan-jiufen.jpg', 'taiwan-shilin-market.jpg', 'taiwan-arcade-hoops.jpg', 'taiwan-sky-stairs.jpg', 'taiwan-rain-statue.jpg', 'taiwan-piano-cafe.jpg', 'taiwan-souffle-pancakes.jpg'] },
    { type: 'photo', cat: 'travel', file: 'travel-golden-gate.jpg' },
    { type: 'photo', cat: 'everyday', file: 'misc-dog-nap.jpg' },
    { type: 'text', cat: 'sports', kicker: 'Sports', title: 'Badminton', body: 'Badminton with friends, indoors.' },
    { type: 'photo', cat: 'sports', file: 'fun-badminton.jpg' },
    { type: 'photo', cat: 'sports', file: 'fun-badminton-2.jpg' },
    { type: 'photo', cat: 'sports', file: 'china-lushan-hang.jpg' },
    { type: 'photo', cat: 'sports', file: 'taiwan-alishan.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-team-friends.jpg' },
    { type: 'video', cat: 'sports', id: 'soccer-goal' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-1.jpg' },
    { type: 'text', cat: 'sports', kicker: 'Outdoors', title: 'Hiking', body: 'Hiking, swimming, and piano filled the summer before 10th grade.' },
    { type: 'photo', cat: 'cooking', file: 'cooking-cheese-bread.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-rodin.jpg' },
    { type: 'photo', cat: 'everyday', file: 'misc-apple-park-meet.jpg' },
    { type: 'photo', cat: 'art', file: 'art-jojo.jpg' },
    { type: 'photo', cat: 'everyday', file: 'aimi-shirt.jpg' },
    { type: 'text', cat: 'njrotc', kicker: 'NJROTC', title: 'Petty Officer Second Class', body: 'Navy Junior ROTC from 2024 to 2026, reaching Petty Officer Second Class. Our NJROTC team also flew in aerial drone competitions.', entry: 'njrotc' },
    { type: 'photo', cat: 'njrotc', file: 'drone-sd-trophies.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'drone-medals.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'drone-course.jpg' },
    { type: 'video', cat: 'music', id: 'airport' },
    { type: 'photo', cat: 'everyday', file: 'misc-dog-belly.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-4.jpg' },
    { type: 'photo', cat: 'music', file: 'piano-home.jpg' },
    { type: 'text', cat: 'travel', kicker: 'Travel', title: 'Around the Bay Area', body: 'Crissy Field, the Palace of Fine Arts, a few statues, and a visitor event at Apple Park.' },
    { type: 'photo', cat: 'travel', file: 'travel-sf-palace.jpg' },
    { type: 'video', cat: 'music', id: 'practice' },
    { type: 'photo', cat: 'art', file: 'art-dragonite.jpg' },
    { type: 'photo', cat: 'art', file: 'art-fanart-group.jpg' },
    { type: 'text', cat: 'art', kicker: 'Art', title: 'Graphite, mostly', body: 'I draw in graphite, and on whatever whiteboard is nearby.', link: null },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-3.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-formal.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-nasa-houston.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-china-eeg-exhibit.jpg' },
    { type: 'photo', cat: 'everyday', file: 'fun-model-kit.jpg' },
    { type: 'photo', cat: 'everyday', file: 'fun-pokemon-30th.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-selfie.jpg' },
    { type: 'photo', cat: 'music', file: 'piano-carol.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-rocks.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-holiday-arch.jpg' },
    { type: 'photo', cat: 'everyday', file: 'misc-rocket-trail.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-bikes.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-china-quantum-exhibit.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-5.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-hoco-6.jpg' },
    { type: 'photo', cat: 'sports', file: 'fun-badminton-3.jpg' },
    { type: 'photo', cat: 'sports', file: 'china-soccer-night.jpg' },
    { type: 'photo', cat: 'sports', file: 'taiwan-arcade-hoops.jpg' },
    { type: 'photo', cat: 'everyday', file: 'misc-dog-plush.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-medals.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-oceanone.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'njrotc-intel-visit.jpg' },
    { type: 'photo', cat: 'friends', file: 'friends-troy-formal-selfie.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-meet-esperanza.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'njrotc-memphis.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'njrotc-ball-night.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'njrotc-intel-tour.jpg' },
    { type: 'photo', cat: 'music', file: 'taiwan-piano-cafe.jpg' },
    { type: 'photo', cat: 'njrotc', file: 'drone-sd-team.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-team-pool-2.jpg' },
    { type: 'photo', cat: 'travel', file: 'nss-dc-team.jpg' },
    { type: 'photo', cat: 'everyday', file: 'misc-fullerton-chinese-school.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-team-bus.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-meet-mtsac-2.jpg' },
    { type: 'photo', cat: 'sports', file: 'swim-team-pool-3.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-bear.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-apple-park.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-sf-columns.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-bear-2.jpg' },
    { type: 'photo', cat: 'travel', file: 'travel-apple-park-rainbow.jpg' },
  ];

  var photoGroups = [
    { id: 'research', label: 'Research' }, { id: 'builds', label: 'Builds' },
    { id: 'awards', label: 'Awards' }, { id: 'leadership', label: 'Leadership' }, { id: 'music', label: 'Music' }, { id: 'art', label: 'Art' }, { id: 'fun', label: 'Fun' }, { id: 'china', label: 'China trip' }, { id: 'taiwan', label: 'Taiwan trip' }
  ];

  window.RJ = {
    profile: profile, categories: categories, people: people, orgs: orgs,
    entries: entries, research: research, projects: projects, currently: currently,
    academics: academics, skills: skills, interests: interests,
    leadership: leadership, awardFields: awardFields,
    launch: launch, portfolio: portfolio, photoSlots: photoSlots, gallery: gallery, photoGroups: photoGroups, videos: videos, life: life, lifeCats: lifeCats
  };
})();
