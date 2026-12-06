<script>
	import Carousel from './Carousel.svelte';

	// The decrypted text of panels 6 to 2, in reading order (as seen from inside), with each
	// panel's own line breaks and blank rows, exactly as on the wall: Ovid's Metamorphoses
	// 1.89–150, the four ages. From panelN_plain.txt in the cipher repo. The vertical bars are
	// the wall's own verse marks.
	const PANELS = [
		{ panel: 6, verses: '89–101', text: `
Aurea prima sata est aetas, quae vindice
nullo, | sponte sua, sine lege fidem rectum
que colebat. | poena metusque aberant, nec
verba minantia fixo | aere legebantur, nec
supplex turba timebat | iudicis ora sui,
sed erant sine vindice tuti. | nondum caesa
suis, peregrinum ut viseret orbem, | monti
bus in liquidas pinus descenderat undas, |
nullaque mortales praeter sua litora no
rant; | nondum praecipites cingebant oppi
da fossae; | non tuba derecti, non aeris
cornua flexi, | non galeae, non ensis erat:
sine militis usu | mollia securae perage
bant otia gentes. | ipsa quoque inmunis
rastroque intacta nec ullis |` },
		{ panel: 5, verses: '102–113', text: `
saucia vomeribus per se dabat omnia
tellus, | contentique cibis nullo cogente
creatis | arbuteos fetus montanaque fraga
legebant | cornaque et in duris haerentia
mora rubetis | et quae deciderant patula
lovis arbore glandes. | ver erat aeternum,
placidique tepentibus auris | mulcebant
zephyri natos sine semine flores; | mox
etiam fruges tellus inarata ferebat, | nec
renovatus ager gravidis canebat aristis; |
flumina iam lactis, iam flumia nectaris
ibant, | flavaque de viridi stillabant
ilice mella. |

postquam saturno tenebrosa in tartara` },
		{ panel: 4, verses: '113–126', text: `
misso | sub love mundus erat, subiit argen
tea proles, | auro deterior, fulvo pretio
sior aere. | Iuppiter antiqui contraxit
tempora veris | perque hiemes aestusque et
inaequalis autumnos | et breve ver spatiis
exegit quattuor annum. | tum primum siccis
aer fervoribus ustus | canduit, et ventis
glacies adstricta pependit; | tum primum
subiere domos; domus antra fuerunt | et
densi frutices et vinctae cortice virgae. |
semina tum primum longis Cerealia sulcis |
obruta sunt, pressique iugo gemuere iu
venci. |
Tertia post illam successit aenea proles, |
saevior ingeniis et ad horrida promptior` },
		{ panel: 3, verses: '126–138', text: `
arma, | non scelerata tamen; |

de duro est ultima ferro. | protinus inru
pit venae peioris in aevum | omne nefas:
fugere pudor verumque fidesque; | in quo
rum subiere locum fraudesque dolusque |
insidiaeque et vis et amor sceleratus
habendi. | vela dabant ventis nec adhuc
bene noverat illos | navita, quaeque prius
steterant in montibus altis, | fluctibus
ignotis insultavere carinae, | communem
que prius ceu lumina solis et auras |
cautus humum longo signavit limite men
sor. | nec tantum segetes alimentaque
debita dives | poscebatur humus, sed` },
		{ panel: 2, verses: '138–150', text: `
itum est in viscera terrae, | qasque recon
diderat Stygiisque admoverat umbris, |
effodiuntur opes, inritamenta malorum. |
iamque nocens ferrum ferroque nocentius
aurum | prodierat, prodit bellum, quod
pugnat utroque, | sanguineaque manu crepi
tantia concutit arma. | vivitur ex rapto:
non hospes ab hospite tutus, | non socer
a genero, fratrum quoque gratia rara est;
inminet exitio vir coniugis, illa mariti,
| lurida terribilis miscent aconita
novercae, | filius ante diem patrios in
quirit in annos: | victa iacet pietas, et
virgo caede madentis | ultima caelestum
terras Astraea reliquit. |` },
	];

	// Each line as segments, so the verse bars can be drawn a little lighter than the text.
	const slides = PANELS.map((p) => ({
		...p,
		lines: p.text
			.slice(1)
			.split('\n')
			.map((line) => line.split(/(\|)/).filter(Boolean))
	}));
</script>

<div class="panel-texts">
<Carousel label="panel">
	{#each slides as slide}
		<figure class="slide">
			<div class="text" lang="la">
				{#each slide.lines as line}
					<div class="line">
						{#each line as seg}
							{#if seg === '|'}<span class="bar">|</span>{:else}{seg}{/if}
						{/each}
					</div>
				{/each}
			</div>
			<figcaption>Panel {slide.panel} · verses {slide.verses}</figcaption>
		</figure>
	{/each}
</Carousel>
</div>

<style>
	.panel-texts {
		margin-top: 2rem;
	}

	.slide {
		flex: 0 0 88%;
		margin: 0;
		scroll-snap-align: center;
		/* The text is sized to the slide, so the longest line (43 letters) always fits. */
		container-type: inline-size;
	}

	/* The plaque look of the inscription and the annealers.
	   Sizes are in cqi (hundredths of the slide's width). Browsers too old for that (Safari
	   before 16, Firefox before 110) use the line before each one instead: the same size worked
	   out from the window width, as a slide is 88% of the article, which is at most 720px and
	   otherwise 95% of the window. */
	.text {
		box-sizing: border-box;
		padding: min(31.7px, 4.18vw) min(34.9px, 4.6vw);
		padding: 5cqi 5.5cqi;
		border-radius: 6px;
		background: #d3e2c9;
		box-shadow:
			inset 0 0 0 8px #d3e2c9,
			inset 0 0 0 9px rgba(26, 31, 28, 0.45);
		color: #1a1f1c;
		font-family: 'Trajan Pro', Cinzel, 'Cormorant Garamond', Georgia, 'Times New Roman', serif;
		font-size: min(18.4px, 2.42vw);
		font-size: 2.9cqi;
		line-height: 1.75;
		letter-spacing: 0.08em;
		text-align: left;
		text-transform: uppercase;
		white-space: pre;
		overflow-x: auto; /* only if a wider font than expected is installed */
	}

	/* A blank row on the wall stays a blank row here. */
	.line:empty::before {
		content: ' ';
	}

	.bar {
		opacity: 0.4;
	}

	figcaption {
		margin-top: 0.5rem;
		font-size: 0.85rem;
		text-align: center;
	}

	@media (max-width: 600px) {
		.slide {
			flex-basis: 94%;
		}

		/* Tighter on phones, so the letters can be a little bigger. (The fallbacks: a slide is
		   94% of the article here, which is 95% of the window.) */
		.text {
			padding: 4.47vw 3.57vw;
			padding: 5cqi 4cqi;
			font-size: 2.86vw;
			font-size: 3.2cqi;
			letter-spacing: 0.04em;
			box-shadow:
				inset 0 0 0 5px #d3e2c9,
				inset 0 0 0 6px rgba(26, 31, 28, 0.45);
		}
	}
</style>
