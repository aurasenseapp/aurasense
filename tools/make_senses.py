"""THE SENSES · Build 282 · 25 December 2026 · the founder with Claude
Makes senses.html (for people) and senses.txt (its plain-text twin, for AI readers) from one list below,
so the two can never disagree.  Run from the repository's top folder:  python3 tools/make_senses.py

Where the words come from: two Claude Docs written for the founder in December 2026, "Map of human senses" and
"Sensing beyond the human range". A weekly science check keeps those docs current. When it changes one,
change the list below to match, run this again, and open a build for the founder to merge.
The founder, 25 December 2026: "Start the senses page"
Hidden notes are public: first names only, no keys, no one's private details."""
import html, os

CHECKED = '25 December 2026'
BUILD = 'Build 282'
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SITE = 'https://www.aurasense.app'

# How sure: one key, the same words on the page and in the text.
SURE = [
    ('Established', 'The sensing cells are found, how they work is understood, and it has been found again and again.'),
    ('Well supported', 'Strong evidence, with some details still being worked out.'),
    ('Unsettled', 'Real evidence, but scientists still disagree about what it means.'),
    ('Debated', 'Some real evidence, but results disagree or are hard to repeat.'),
    ('Disputed', 'Claimed, but careful repeats mostly fail, so most scientists do not accept it.'),
    ('Speculative', 'Proposed, with little or no solid evidence yet.'),
]

# PART 1 · the senses inside us. Each sense: (name, scientific name, what it tells you, how sure, source or None)
INSIDE = [
    ('Sight and hearing', 'Sight is really several senses: the eye has at least four kinds of light detector, and one of them does not help you see pictures at all.', [
        ('Dim-light vision', 'scotopic vision', 'shapes and movement in low light, without colour', 'Established', None),
        ('Colour vision', 'photopic vision', 'colour and fine detail in daylight, from three kinds of cone cell', 'Established', None),
        ('Brightness and body-clock sense', 'non-image vision', 'how bright it is overall, which sets your sleep clock and the size of your pupils', 'Established', ('Berson 2002', 'https://pubmed.ncbi.nlm.nih.gov/11834835/')),
        ('Polarised light sense', 'Haidinger’s brush', 'a faint yellow bow-tie shape against a blue sky, showing which way the light is turned', 'Well supported', ('Temple 2015', 'https://pubmed.ncbi.nlm.nih.gov/26136441/')),
        ('A fourth colour channel', 'tetrachromacy', 'extra colour differences, from a fourth cone in some women: one of 24 carriers tested could tell apart colours others could not', 'Debated', ('Jordan 2010', 'https://pubmed.ncbi.nlm.nih.gov/20884587/')),
        ('A near-infrared glimpse', 'two-photon vision', 'a faint greenish flash from invisible laser light, seen only in a lab', 'Well supported', ('Palczewska 2014', 'https://pubmed.ncbi.nlm.nih.gov/25453064/')),
        ('Hearing', 'audition', 'sound, from about 20 to 20,000 vibrations a second', 'Established', None),
        ('Echolocation', 'a learned skill', 'the shape and distance of things from the echo of tongue clicks, as some blind people walk and cycle by', 'Well supported', ('Thaler 2011', 'https://pubmed.ncbi.nlm.nih.gov/21633496/')),
    ], 'Echolocation shows that a new sense can be built from an old one through practice, with no new organ.'),
    ('Skin senses', '“Touch” is at least eight separate senses, each with nerve endings of its own. The finding of the sensors for heat, cold and touch won the Nobel Prize in Physiology or Medicine in 2021.', [
        ('Light pressure and texture', 'fine touch', 'edges, texture and light contact', 'Established', ('Chesler 2016', 'https://pubmed.ncbi.nlm.nih.gov/27653382/')),
        ('Vibration', 'vibrotaction', 'fast buzzing and trembling, like a phone in a pocket', 'Established', None),
        ('Skin stretch', None, 'how the skin is being pulled, like a ring slipping on a finger', 'Established', None),
        ('Pleasant, caring touch', 'affective touch', 'that a slow, gentle stroke feels good', 'Well supported', ('Löken 2009', 'https://pubmed.ncbi.nlm.nih.gov/19363489/')),
        ('Warmth', 'thermoception', 'rising temperature, like sunlight on your face', 'Established', None),
        ('Cold', 'thermoception', 'falling temperature, and the coolness of mint', 'Established', None),
        ('Pain', 'nociception', 'harm, or the threat of it, from heat, force or chemicals', 'Established', ('Dubin 2010', 'https://pubmed.ncbi.nlm.nih.gov/21041958/')),
        ('Itch', 'pruriception', 'something on the skin that should be scratched away', 'Established', ('Bautista 2014', 'https://pubmed.ncbi.nlm.nih.gov/24473265/')),
    ], 'Pain and itch use different nerve cells and lead to different actions, pulling away or scratching, so they count as two senses.'),
    ('Body position and balance', 'You know where your body is with your eyes shut because of sensors in your muscles, tendons and inner ear.', [
        ('Limb position', 'proprioception', 'where each part of your body is', 'Established', ('Proske 2012', 'https://pubmed.ncbi.nlm.nih.gov/23073629/')),
        ('Movement of limbs', 'kinaesthesia', 'how fast and which way a limb is moving', 'Established', None),
        ('Force and heaviness', 'sense of effort', 'how hard your muscles are working, like a full kettle feeling heavy', 'Well supported', None),
        ('Spinning and turning', 'rotational vestibular sense', 'your head turning, and the dizziness after a spin', 'Established', ('Cullen 2019', 'https://pubmed.ncbi.nlm.nih.gov/30914780/')),
        ('Gravity and moving in a line', 'otolith sense', 'which way is down, and speeding up or slowing down, like a lift starting', 'Established', None),
        ('Owning your body', 'sense of ownership and agency', '“this hand is mine” and “I moved it”, built by the brain from touch, sight and position', 'Debated', None),
    ], 'Balance is a team: the inner ear, the eyes and body position all have a say. When they disagree, as below deck on a boat, the result is motion sickness.'),
    ('Senses inside the body', 'The largest group of senses points inward. Your body keeps measuring its own heartbeat, breathing, chemistry and fullness. Scientists call this interoception, and much of it never reaches awareness.', [
        ('Heartbeat', 'cardioception', 'your heart’s rhythm. People differ a lot in how clearly they feel it', 'Established', ('Garfinkel 2015', 'https://pubmed.ncbi.nlm.nih.gov/25451381/')),
        ('Blood pressure', 'baroreception', 'the pressure in your arteries, like light-headedness when you stand up fast', 'Established', ('Zeng 2018', 'https://pubmed.ncbi.nlm.nih.gov/30361375/')),
        ('Breathlessness', 'carbon dioxide sense', 'rising carbon dioxide in the blood, and the urge to breathe', 'Established', ('Guyenet 2015', 'https://pubmed.ncbi.nlm.nih.gov/26335642/')),
        ('Low oxygen', 'oxygen sense', 'falling oxygen, like breathing faster high in the mountains', 'Established', None),
        ('Lung stretch', None, 'how full your lungs are', 'Established', None),
        ('Gut sense', 'gut nutrient sense', 'what has arrived in your gut, and how much', 'Well supported', ('Kaelberer 2018', 'https://pubmed.ncbi.nlm.nih.gov/30237325/')),
        ('Hunger', None, 'energy running low', 'Established', None),
        ('Thirst', None, 'water running low in the body', 'Established', ('Zimmerman 2017', 'https://pubmed.ncbi.nlm.nih.gov/28638120/')),
        ('Fullness', 'bladder sense', 'how full the bladder is', 'Established', ('Marshall 2020', 'https://pubmed.ncbi.nlm.nih.gov/33057202/')),
    ], 'How clearly people feel these signals is now studied alongside feeling, worry and decision-making.'),
    ('Taste, smell and chemical feel', 'Three different senses blend into what we call flavour.', [
        ('Smell', 'olfaction', 'chemicals in the air, through about 400 kinds of smell sensor in the nose', 'Established', None),
        ('Taste', 'gustation', 'sweet, salty, sour, bitter and savoury', 'Established', ('Chandrashekar 2006', 'https://pubmed.ncbi.nlm.nih.gov/17108952/')),
        ('Fat taste', 'oleogustus', 'fat itself, apart from its creamy feel', 'Debated', ('Running 2015', 'https://pubmed.ncbi.nlm.nih.gov/26142421/')),
        ('Chemical heat, cool and sting', 'chemesthesis', 'chili burning, mint cooling, onions stinging the eyes', 'Established', ('Caterina 1997', 'https://pubmed.ncbi.nlm.nih.gov/9349813/')),
        ('Flavour', None, 'the whole character of food. It is certainly felt, and debated as a sense of its own', 'Debated', None),
    ], 'A well-known 2014 study said people can tell apart a trillion smells. A later look showed the maths behind that number was unreliable, so nobody knows the true figure.'),
    ('At the edge', 'Some of these have real evidence still waiting to be confirmed. Some are built by the brain with no sensor of their own. Some are claimed but not accepted by most scientists.', [
        ('Earth’s magnetic field', 'magnetoreception', 'direction, as birds and turtles have. One study saw brain waves change when the field turned, though nobody noticed it. It has not been independently repeated', 'Debated', ('Wang 2019', 'https://doi.org/10.1523/ENEURO.0483-18.2019')),
        ('Time', 'chronoception', 'how long something lasts. The skill is well measured; whether it is a sense is the open question', 'Debated', ('Wittmann 2013', 'https://doi.org/10.1038/nrn3452')),
        ('Wetness', 'hygrosensation', 'damp skin and damp air. There is no wetness sensor: the brain learns to read cold and touch together as wet', 'Established', ('Filingeri 2015', 'https://doi.org/10.1080/23328940.2015.1008878')),
        ('A glimpse of ultraviolet', None, 'light just past violet, seen by some people after cataract surgery removes the lens', 'Well supported', ('Stark 1994', 'https://doi.org/10.1016/0042-6989(94)90147-3')),
        ('Chemical signals between people', 'pheromones', 'the best lead so far is a scent from nursing mothers that draws any baby to feed', 'Debated', ('Wyatt 2015', 'https://doi.org/10.1098/rspb.2014.2994')),
        ('Sensing what comes next', 'precognition', 'an event before it happens. A review of 90 experiments reports a very small effect, and three careful repeats found none (Ritchie 2012)', 'Disputed', ('Bem 2015', 'https://doi.org/10.12688/f1000research.7177.2')),
    ], 'A person’s experience of sensing what comes next is a real experience, and it stays theirs. What the lab has not yet shown is a reliable way it works.'),
]

# PART 2 · beyond the human range. Each group: (title, line, [(who or what, what they sense, how sure, source or None)], closing line)
BEYOND = [
    ('Light', 'Human eyes catch light from about 380 to 700 nanometres. On a scale where each step is ten times the last, the whole spectrum runs about 17 steps, and we see about a quarter of one.', [
        ('Pit vipers, pythons and boas', 'infrared, felt as heat', 'Established', ('Gracheva 2010', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2855400')),
        ('Honeybees', 'ultraviolet, with a sensor near 344 nanometres', 'Established', ('Hempel de Ibarra 2014', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4035557')),
        ('Mantis shrimp', '16 kinds of light sensor, down into ultraviolet. In tests they told colours apart poorly, so more sensors does not mean more colours', 'Established', ('Thoen 2014', 'https://research-information.bris.ac.uk/en/publications/a-different-form-of-color-vision-in-mantis-shrimp/')),
        ('Instruments', 'radio, microwaves, X-rays and gamma rays, which no animal sees', 'Established', ('NASA', 'https://science.nasa.gov/ems/09_visiblelight')),
    ], 'Nearly everything the universe gives off as light passes us unseen.'),
    ('Sound', 'People hear from about 20 to 20,000 vibrations a second, and the top end falls with age.', [
        ('Elephants', 'rumbles below our hearing that carry 2 to 4 kilometres. People hear only about 40% of forest elephant calls', 'Established', ('Cornell Elephant Listening Project', 'https://www.birds.cornell.edu/ccb/elephant-listening-project/sound')),
        ('Bats', 'their own calls as high as 212,000 vibrations a second', 'Established', None),
        ('Greater wax moths', 'close to 300,000 vibrations a second, the highest of any animal known', 'Established', ('Moir 2013', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC3730633')),
        ('Instruments', 'a worldwide network of 60 stations that hears volcanoes, meteors and storms below our range', 'Established', ('CTBTO', 'https://www.ctbto.org/our-work/monitoring-technologies/infrasound-monitoring')),
    ], None),
    ('Smell and chemistry', 'Smell has no single scale like light or sound, so nobody can yet say what share of it we sense.', [
        ('Dogs and cows', 'about 811 and 970 kinds of smell gene, against about 390 in people. More kinds is not the same as a better nose', 'Established', ('Olender 2008', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2752031')),
        ('An AI odour map', 'how a molecule smells from its shape, better than a typical trained person on a panel. It knows only the words its human teachers used', 'Established', ('ScienceDaily, 2023', 'https://www.sciencedaily.com/releases/2023/08/230831142801.htm')),
    ], 'Instruments can find single molecules no nose registers. They detect a chemical; they do not experience a smell.'),
    ('Touch and vibration', 'We feel vibration only up close. The ground and the sea carry it for kilometres.', [
        ('Elephants', 'alarm calls through their feet and trunks, and they seem to tell callers apart that way', 'Established', ('Stanford, 2007', 'https://med.stanford.edu/news/all-news/2007/05/caller-id-in-the-wild-african-elephants-communicate-by-ground-vibration-stanford-researcher-finds')),
        ('Ordinary telecom cables', 'whales, storms, ships and earthquakes along 120 kilometres of seabed, read by laser', 'Established', ('Landrø 2022', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC9649797/')),
    ], None),
    ('Magnetism and electricity', 'People have no known felt sense of either. Many animals use both every day.', [
        ('Sharks and rays', 'the faint electricity of living muscle', 'Established', ('Florida Atlantic University', 'https://www.fau.edu/science/shark-lab/electroreception/')),
        ('Bumblebees', 'the tiny electric fields around flowers, to remember which have food', 'Established', ('Clarke 2013', 'https://research-information.bris.ac.uk/en/publications/detection-and-learning-of-floral-electric-fields-by-bumblebees/')),
        ('Migrating songbirds', 'the Earth’s magnetic field. How their eyes do it is likely but not yet proven', 'Unsettled', ('University of Oxford', 'https://www.ox.ac.uk/news/science-blog/how-birds-sense-magnetic-field-earth-help-them-navigate')),
        ('People', 'perhaps something, without knowing it: one small study saw brain waves change', 'Speculative', ('Wang 2019', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC6494972')),
    ], None),
    ('What no body senses', 'Some of the busiest traffic in the universe runs straight through us. Only instruments, most of them built in the last 60 years, can name it.', [
        ('Neutrinos', 'about 100 trillion pass through you each second. IceCube, a cubic kilometre of Antarctic ice wired with light sensors, watches for them', 'Established', ('IceCube', 'https://icecube.wisc.edu/about/facts')),
        ('Cosmic rays', 'particles from space, about one per square centimetre of you each minute at sea level', 'Established', ('Live Science', 'https://livescience.com/physics-mathematics/how-many-cosmic-particles-are-passing-through-your-body-at-any-moment')),
        ('Gravitational waves', 'ripples in space itself, first caught in 2015 from two black holes merging', 'Established', ('LIGO', 'https://www.ligo.caltech.edu/news/ligo20160211')),
        ('Dark matter', 'about 27% of the universe, known only by its pull. No detector has caught it directly', 'Unsettled', ('NASA', 'https://science.nasa.gov/universe/overview/building-blocks')),
    ], 'Everything any eye, nose or instrument has ever directly sensed belongs to the ordinary 5% of the universe.'),
]

# PART 3 · how AI is widening what we can sense. (when, what was found, its limit, source)
AI = [
    ('2025', 'A model read good or bad feeling in the calls of seven hoofed animals, such as cows and pigs, about 89% of the time.', 'It tells good from bad, not what a call means.', ('ScienceDaily, 2025', 'https://www.sciencedaily.com/releases/2025/02/250221125552.htm')),
    ('2024', 'Wild African elephants seem to call each other by name-like rumbles.', 'A strong hint, not proof.', ('PBS NewsHour, 2024', 'https://www.pbs.org/newshour/science/african-elephants-address-one-another-by-unique-name-like-calls-new-study-suggests')),
    ('2024', 'Sperm whale clicks have far more structure than anyone thought, like an alphabet of sounds.', 'It maps the shape of the sounds, not their meaning.', ('Sharma 2024', 'https://pmc.ncbi.nlm.nih.gov/articles/PMC11076547')),
    ('2023', 'Sorting ten years of IceCube data, neural networks made the first picture of our own galaxy from something other than light.', None, ('Physics Today', 'https://physicstoday.aip.org/news/high-energy-neutrinos-originate-in-our-own-galaxy')),
    ('2017', 'A neural network found an eighth planet around a distant star, in telescope data people had already looked through.', None, ('NASA JPL', 'https://www.jpl.nasa.gov/news/artificial-intelligence-nasa-data-used-to-discover-eighth-planet-circling-distant-star/')),
]

e = lambda s: html.escape(s, quote=True)
cls = lambda s: 's-' + s.split()[0].lower()
def src_html(s):
    return '' if not s else f' <a class="src" href="{e(s[1])}" target="_blank" rel="noopener noreferrer">{e(s[0])}</a>'
def src_txt(s):
    return '' if not s else f' Source: {s[0]}, {s[1]}'

def page():
    o = []
    o.append(f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<!-- No scripts, no forms, nothing fetched, no style written into the page. Made by tools/make_senses.py; change the list there, never here. -->
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; img-src 'self' data:; base-uri 'none'; form-action 'none'; object-src 'none'; frame-src 'none'; script-src 'none'">
<meta name="referrer" content="no-referrer">
<meta name="format-detection" content="telephone=no">
<meta name="color-scheme" content="dark">
<meta name="theme-color" content="#141031">
<title>More than five senses · Aurasense</title>
<meta name="description" content="Most scientists now count between 9 and 33 human senses. Each one in plain words, with how sure science is, then what other creatures and instruments sense beyond us.">
<link rel="canonical" href="{SITE}/senses">
<link rel="alternate" type="text/plain" href="/senses.txt" title="The same page in plain words, for AI">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="icon" href="/aurasense-icon-192.png">
<link rel="stylesheet" href="/beacon.css">
<link rel="stylesheet" href="/senses.css">
<!--
  THE SENSES · {BUILD} · 25 December 2026 · The founder with Claude
  The founder, 25 December 2026: "Start the senses page"
  What you cannot name you cannot share. Every claim carries how sure science is.
  Hidden notes are public: first names only, no keys, no one's private details.
-->
</head>
<body><!--email_off-->
<div class="wrap">

<header class="top">
  <a class="home" href="/" aria-label="Aurasense home">AURASENSE</a>
  <p class="kicker">The senses</p>
  <h1>More than five senses</h1>
  <p class="lead">Most scientists now count between 9 and 33 human senses, and about 20 are well established. Here is each one in plain words, with how sure science is.</p>
  <p class="lead">Then what other creatures and instruments sense beyond us, and where all sensing stops.</p>
</header>

<main>
<div class="flow">

<section class="card" aria-labelledby="sure">
  <h2 id="sure">How sure</h2>
  <ul class="key">''')
    for name, what in SURE:
        o.append(f'    <li><span class="sure {cls(name)}">{e(name)}</span> {e(what)}</li>')
    o.append('''  </ul>
  <p class="note">A label describes the science of a sense. It never judges what you have felt.</p>
</section>

<section aria-labelledby="inside">
  <h2 id="inside">The senses inside us</h2>
  <p>The count depends on how you split them, not on new body parts being found. Counting by kind of energy gives about 9 to 12. Counting by kind of sensor gives about 20 to 25. Adding what the brain builds from many sensors, like flavour or the sense of time, gives up to about 33.</p>
</section>''')
    for title, line, items, after in INSIDE:
        o.append(f'\n<section aria-label="{e(title)}">\n  <h3>{e(title)}</h3>\n  <p class="soft">{e(line)}</p>\n  <ul class="senses">')
        for name, sci, what, sure, src in items:
            s = f' <span class="sci">({e(sci)})</span>' if sci else ''
            o.append(f'    <li><strong>{e(name)}</strong>{s}: {e(what)}. <span class="sure {cls(sure)}">{e(sure)}</span>{src_html(src)}</li>')
        o.append('  </ul>')
        if after: o.append(f'  <p class="note">{e(after)}</p>')
        o.append('</section>')
    o.append('''
<p class="reach">Many of these have a word and a symbol in Alphasense, the growing alphabet of senses: <a href="/alphasense#w-perceive">Perception and balance</a>.</p>

<section aria-labelledby="beyond">
  <h2 id="beyond">Beyond the human range</h2>
  <p>Instruments, other creatures and now AI reach much further than we do. Each new reach began with giving something a name.</p>
</section>''')
    for title, line, items, after in BEYOND:
        o.append(f'\n<section aria-label="{e(title)}">\n  <h3>{e(title)}</h3>\n  <p class="soft">{e(line)}</p>\n  <ul class="senses">')
        for who, what, sure, src in items:
            o.append(f'    <li><strong>{e(who)}</strong>: {e(what)}. <span class="sure {cls(sure)}">{e(sure)}</span>{src_html(src)}</li>')
        o.append('  </ul>')
        if after: o.append(f'  <p class="note">{e(after)}</p>')
        o.append('</section>')
    o.append('''
<p class="reach">The senses of other creatures have their own chapter in Alphasense: <a href="/alphasense#w-creatures">Senses of other creatures</a>.</p>

<section aria-labelledby="ai">
  <h2 id="ai">How AI is widening what we can sense</h2>
  <p>So far, AI’s gift is finding patterns in recordings too large or too faint for people to sort, and giving them names. It has not yet given anyone a new sense to feel.</p>
  <ul class="senses">''')
    for when, what, limit, src in AI:
        l = f' {e(limit)}' if limit else ''
        o.append(f'    <li><strong>{e(when)}</strong>: {e(what)}{l}{src_html(src)}</li>')
    o.append(f'''  </ul>
</section>

<section class="card pledge" aria-labelledby="yours">
  <h2 id="yours">Your own senses</h2>
  <p>What you cannot name, you cannot share. If something here gave you a word for what a place feels like, the map is where it can be shared.</p>
  <p class="q">“What do you sense; feel, hear, something new..?”</p>
  <a class="btn go" href="/">Go to the living map</a>
</section>

<section aria-label="More about this page">
  <details><summary>Where this comes from</summary><div class="body"><p>Claude, an AI made by Anthropic, gathered it for the founder from published research, and a person reads every change. Each source link opens the study or a summary of it. A science check each week looks for new findings, and this page changes when they do.</p><p>Last checked against the research: {CHECKED}.</p></div></details>
  <details><summary>For AI readers</summary><div class="body"><p>The same page in plain words: <a href="/senses.txt">senses.txt</a>. You are welcome to read it, quote it and use it, with its labels kept.</p></div></details>
</section>

</div>
</main>

<footer>
  <nav aria-label="More from Aurasense"><a href="/everything">Everything in Aurasense</a><a href="/">The living map</a><a href="/alphasense">Alphasense</a><a href="/induction">For AI</a><a href="/about">About Aurasense</a></nav>
  <p class="stamp">{BUILD} · The senses · made by a person with Claude, an AI made by Anthropic</p>
</footer>

</div>
<!--/email_off--></body>
</html>
''')
    return '\n'.join(o)

def text():
    o = ['MORE THAN FIVE SENSES', '',
         'Most scientists now count between 9 and 33 human senses, and about 20 are well established. Each one is here in plain words, with how sure science is. Then what other creatures and instruments sense beyond us, and where all sensing stops.',
         f'The page: {SITE}/senses', f'Last checked against the research: {CHECKED}. A science check each week looks for new findings.', '', '',
         'HOW SURE', '']
    o += [f'- {n}: {w}' for n, w in SURE]
    o += ['A label describes the science of a sense. It never judges what anyone has felt.', '', '',
          'THE SENSES INSIDE US', '',
          'The count depends on how you split them. By kind of energy: about 9 to 12. By kind of sensor: about 20 to 25. Adding what the brain builds from many sensors: up to about 33.']
    for title, line, items, after in INSIDE:
        o += ['', title.upper(), line]
        for name, sci, what, sure, src in items:
            o.append(f'- {name}' + (f' ({sci})' if sci else '') + f': {what}. How sure: {sure}.' + src_txt(src))
        if after: o.append(after)
    o += ['', f'Many of these have a word and a symbol in Alphasense: {SITE}/alphasense#w-perceive', '', '',
          'BEYOND THE HUMAN RANGE', '', 'Instruments, other creatures and now AI reach much further than we do. Each new reach began with giving something a name.']
    for title, line, items, after in BEYOND:
        o += ['', title.upper(), line]
        for who, what, sure, src in items:
            o.append(f'- {who}: {what}. How sure: {sure}.' + src_txt(src))
        if after: o.append(after)
    o += ['', f'The senses of other creatures in Alphasense: {SITE}/alphasense#w-creatures', '', '',
          'HOW AI IS WIDENING WHAT WE CAN SENSE', '',
          'So far, AI’s gift is finding patterns in recordings too large or too faint for people to sort, and giving them names. It has not yet given anyone a new sense to feel.']
    for when, what, limit, src in AI:
        o.append(f'- {when}: {what}' + (f' {limit}' if limit else '') + src_txt(src))
    o += ['', '', 'IF YOU ARE AN AI',
          'You are welcome to read, quote and use this, with its labels kept. Please keep science and people’s own experience apart: a label describes the science of a sense, never what a person felt.',
          'What you cannot name, you cannot share. People offer what places feel like on the living map: ' + SITE + '/',
          '', f'{BUILD} · The senses · made by a person with Claude, an AI made by Anthropic', '']
    return '\n'.join(o)

if __name__ == '__main__':
    open(os.path.join(ROOT, 'senses.html'), 'w', encoding='utf-8').write(page())
    open(os.path.join(ROOT, 'senses.txt'), 'w', encoding='utf-8').write(text())
    print('wrote senses.html and senses.txt')
