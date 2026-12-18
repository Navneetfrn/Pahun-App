/* Made by scripts/import-stories.py from the website's stories (Pahun-Website tools/stories). Do not edit by hand. */
import type { ImageSourcePropType } from 'react-native';

export type StoryBlock = { t: 'h' | 'p' | 'li' | 'ol' | 'img'; text: string; n?: number; img?: StoryImage; alt?: string };
export type Story = { id: string; title: string; summary: string; section: string; date: string; craft: string | null; img: StoryImage; alt: string; credit: string; web: string; blocks: StoryBlock[] };

export const STORY_IMG = {
  'mithila-radha-krishna': require('../../assets/images/stories/mithila-radha-krishna.jpg'),
  'mithila-doyennes': require('../../assets/images/stories/mithila-doyennes.jpg'),
  'moradabad-brass-pot': require('../../assets/images/stories/moradabad-brass-pot.jpg'),
  'bronze-nataraja': require('../../assets/images/stories/bronze-nataraja.jpg'),
  'sandstone-gate': require('../../assets/images/stories/sandstone-gate.jpg'),
  'carved-chariot-wheel': require('../../assets/images/stories/carved-chariot-wheel.jpg'),
  'saharanpur-chest': require('../../assets/images/stories/saharanpur-chest.jpg'),
  'wooden-elephant': require('../../assets/images/stories/wooden-elephant.jpg'),
  'painted-wood-face': require('../../assets/images/stories/painted-wood-face.jpg'),
  'wooden-toys': require('../../assets/images/stories/wooden-toys.jpg'),
  'agra-marble-inlay': require('../../assets/images/stories/agra-marble-inlay.jpg'),
  'marble-elephant': require('../../assets/images/stories/marble-elephant.jpg'),
  'zari-peacock': require('../../assets/images/stories/zari-peacock.jpg'),
  'kashmiri-cushions': require('../../assets/images/stories/kashmiri-cushions.jpg'),
  'kathputli-puppets': require('../../assets/images/stories/kathputli-puppets.jpg'),
  'durga-wall-hanging': require('../../assets/images/stories/durga-wall-hanging.jpg'),
  'pattachitra': require('../../assets/images/stories/pattachitra.jpg'),
  'bluepottery': require('../../assets/images/stories/bluepottery.jpg'),
  'banarasi': require('../../assets/images/stories/banarasi.jpg'),
  'cottage-handicraft-week': require('../../assets/images/stories/cottage-handicraft-week.jpg'),
  'handicrafts-week': require('../../assets/images/stories/handicrafts-week.jpg'),
  'mela-venue': require('../../assets/images/stories/mela-venue.jpg'),
  'mela-arches': require('../../assets/images/stories/mela-arches.jpg'),
  'wooden-bowls': require('../../assets/images/stories/wooden-bowls.jpg'),
  'metal-souvenirs': require('../../assets/images/stories/metal-souvenirs.jpg'),
  'carved-wooden-pillar': require('../../assets/images/stories/carved-wooden-pillar.jpg'),
  'carved-wooden-shrine': require('../../assets/images/stories/carved-wooden-shrine.jpg'),
  'brass-ganesha': require('../../assets/images/stories/brass-ganesha.jpg'),
  'radha-krishna-idol': require('../../assets/images/stories/radha-krishna-idol.jpg'),
} satisfies Record<string, ImageSourcePropType>;
export type StoryImage = keyof typeof STORY_IMG;

export const STORIES: Story[] = [
 {
  "id": "mithila-painting-exhibition-delhi",
  "title": "Doyennes of Mithila Painting: the National Museum show in Delhi",
  "summary": "A guide to the Doyennes of Mithila Painting exhibition at the National Museum, New Delhi (4 December 2026 to 21 March 2027): the story of Madhubani art from mud walls to paper.",
  "section": "Melas and events",
  "date": "18 December 2026",
  "craft": "madhubani",
  "img": "mithila-doyennes",
  "alt": "A framed Mithila painting of a goddess in red and black, hanging in a white gallery",
  "credit": "A framed Mithila painting at the National Museum. Photo: Pahun team",
  "web": "https://pahun.in/story-mithila-painting-exhibition-delhi.html",
  "blocks": [
   {
    "t": "h",
    "text": "What the exhibition is"
   },
   {
    "t": "p",
    "text": "Doyennes of Mithila Painting: From Mud Walls to Paper, 1970s is an exhibition of Mithila (Madhubani) paintings at the National Museum in New Delhi. It is part of The India Biennale '26 (art, architecture and design), with the Ministry of Culture, and its curatorial advisor is Dr. Jyotindra Jain. It brings together paintings by the women who first moved this art from the walls of their homes onto paper."
   },
   {
    "t": "li",
    "text": "Dates: 4 December 2026 to 21 March 2027"
   },
   {
    "t": "li",
    "text": "Time: 10:00 am to 9:00 pm"
   },
   {
    "t": "li",
    "text": "Where: Ajanta Gallery, 1st floor, National Museum, Janpath, New Delhi 110001"
   },
   {
    "t": "p",
    "text": "It is also listed on our melas and events page, and in the Melas tab of the Pahun app."
   },
   {
    "t": "h",
    "text": "Mithila or Madhubani?"
   },
   {
    "t": "p",
    "text": "The wall text in the gallery makes a point worth remembering. Mithila is a large cultural region of north Bihar, from Madhubani and Darbhanga to Samastipur, Vaishali, Muzaffarpur, Champaran, Monghyr, Saharsa and Purnea, and parts of Nepal. The tradition of ritual wall painting, in the kohbar ghar (the bridal chamber) and the gosain ghar (the family shrine), and of aripan floor painting, belongs to the whole region. The name \"Madhubani painting\" stuck because the government's Handicrafts Marketing and Service Extension Centre opened in Madhubani, gave women sheets of paper and helped them sell their work."
   },
   {
    "t": "img",
    "img": "mithila-radha-krishna",
    "alt": "A large framed Mithila painting in red and black with two women under a flowering tree",
    "text": "Fine line and pattern fill every part of the paper. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "From mud walls to paper"
   },
   {
    "t": "p",
    "text": "The turning point was the severe drought in Bihar in 1966 and 1967. As drought relief, the All India Handicrafts Board, at the suggestion of Pupul Jayakar, sent representatives to Mithila villages with sheets of paper so that the women could make portable paintings to sell in cities. Paper changed the art: from icons painted for a ritual to stories told by one painter, and from a shared family tradition to an individual artist's style."
   },
   {
    "t": "h",
    "text": "The styles you will see"
   },
   {
    "t": "li",
    "text": "Kachni: fine line drawing, often in black and red, with hatching instead of filled colour."
   },
   {
    "t": "li",
    "text": "Bharni: bold shapes filled with bright, solid colours, often gods and goddesses."
   },
   {
    "t": "li",
    "text": "Godna: rows of small motifs that come from tattoo designs, used to tell stories such as that of the folk hero Raja Salhesh."
   },
   {
    "t": "p",
    "text": "The show names the first generation of painters on paper, among them Godavari Dutt, Sita Devi, Mahasundari Devi and Baua Devi. Read more in our story What is Madhubani painting?"
   },
   {
    "t": "h",
    "text": "Tips for your visit"
   },
   {
    "t": "li",
    "text": "Go on a weekday morning if you want the gallery quiet."
   },
   {
    "t": "li",
    "text": "Read the wall texts: they explain each idiom and who painted in it."
   },
   {
    "t": "li",
    "text": "Look closely at the borders. Each painter's border is almost a signature."
   },
   {
    "t": "h",
    "text": "Buy Mithila art from the painter"
   },
   {
    "t": "p",
    "text": "If the exhibition makes you want a painting of your own, buy it from the person who painted it. See Madhubani in the Pahun app, follow the painters, and your payment is held until the piece reaches you."
   }
  ]
 },
 {
  "id": "moradabad-brass",
  "title": "Moradabad brass: the handmade metal craft of Peetal Nagri",
  "summary": "Why Moradabad in Uttar Pradesh is called Peetal Nagri, the brass city: how handmade brassware is cast, engraved and enamelled, its GI tag, and how to care for brass at home.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "moradabad",
  "img": "moradabad-brass-pot",
  "alt": "A large round golden metal pot with a lid, covered in a raised floral pattern",
  "credit": "A large embossed metal pot at a crafts fair. Photo: Pahun team",
  "web": "https://pahun.in/story-moradabad-brass.html",
  "blocks": [
   {
    "t": "h",
    "text": "The city of brass"
   },
   {
    "t": "p",
    "text": "Moradabad, on the Ramganga river in western Uttar Pradesh, is known across India as Peetal Nagri, the city of brass. Thousands of families here work in metal: casting, beating, engraving, polishing and plating. Moradabad brassware is sold in Indian markets and exported to homes and hotels around the world, and the craft carries a Geographical Indication (GI) tag."
   },
   {
    "t": "h",
    "text": "How Moradabad brassware is made"
   },
   {
    "t": "li",
    "text": "Casting: molten brass is poured into sand moulds to make figures, lamps and bowls."
   },
   {
    "t": "li",
    "text": "Sheet work: flat brass sheet is cut, beaten and soldered into vases, trays and pots."
   },
   {
    "t": "li",
    "text": "Engraving (nakashi): the craftsman taps patterns into the metal with a small chisel and hammer. Flowers, vines and geometric patterns can cover a whole piece."
   },
   {
    "t": "li",
    "text": "Embossing: the pattern is pushed out from the inside so it stands up from the surface, like the pot in the photo above."
   },
   {
    "t": "li",
    "text": "Enamel and colour: lines are filled with coloured enamel or lacquer, an echo of the meenakari tradition."
   },
   {
    "t": "li",
    "text": "Finishing: pieces are polished, then often lacquered so they stay bright. Some are plated in nickel, silver or copper tones."
   },
   {
    "t": "h",
    "text": "Brass, bronze or plated?"
   },
   {
    "t": "p",
    "text": "Brass is copper and zinc; bronze is copper and tin. Solid brass is heavy for its size and does not stick to a magnet. Cheap \"brass look\" pieces are often iron or aluminium with a thin coat: a magnet test or a scratch on the base shows you quickly. Ask the maker what the metal is and how it was finished. A good artisan is proud to tell you."
   },
   {
    "t": "h",
    "text": "Caring for brass at home"
   },
   {
    "t": "li",
    "text": "Lacquered brass: wipe with a soft dry cloth only. Polish removes the lacquer."
   },
   {
    "t": "li",
    "text": "Bare brass: clean with tamarind pulp, or lemon and salt, then rinse, dry fully and buff."
   },
   {
    "t": "li",
    "text": "Keep it dry. Water left on brass makes dark spots."
   },
   {
    "t": "h",
    "text": "Buy from the maker"
   },
   {
    "t": "p",
    "text": "Most brassware in shops passes through several traders. On Pahun you buy from the artisan family directly, and they set the price. See Moradabad brassware in the Pahun app, or read how to choose a handmade brass idol."
   }
  ]
 },
 {
  "id": "swamimalai-bronze",
  "title": "Swamimalai bronze icons and the lost-wax casting of Tamil Nadu",
  "summary": "How Swamimalai bronze idols like Nataraja are made by lost-wax casting, a Chola-era method still used in Thanjavur district, Tamil Nadu, and what the GI tag protects.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "swamimalaibronzeicons",
  "img": "bronze-nataraja",
  "alt": "A large dark bronze Nataraja, the dancing Shiva, with one leg raised inside a ring of fire",
  "credit": "A large bronze Nataraja, the dancing Shiva. Photo: Pahun team",
  "web": "https://pahun.in/story-swamimalai-bronze.html",
  "blocks": [
   {
    "t": "h",
    "text": "A village of image makers"
   },
   {
    "t": "p",
    "text": "Swamimalai is a temple town near Kumbakonam in Thanjavur district, Tamil Nadu, on the banks of the Kaveri. Its families of sthapathis (traditional sculptors) have cast bronze icons of gods and goddesses for temples for generations, in the line of the great Chola bronzes made over a thousand years ago. Swamimalai Bronze Icons received a Geographical Indication (GI) tag in 2008."
   },
   {
    "t": "h",
    "text": "How lost-wax casting works"
   },
   {
    "t": "p",
    "text": "Every Swamimalai icon is one of a kind, because the mould is broken to free it."
   },
   {
    "t": "ol",
    "text": "Wax model: the sculptor shapes the figure in a mix of beeswax and resin, following the proportions set out in the Shilpa Shastras.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "Clay coat: the wax is covered in layers of fine clay from the Kaveri's banks, then thicker clay, leaving a channel for the metal.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Melting out: the mould is heated, the wax runs out and leaves a hollow in the exact shape of the figure. This is why it is called lost-wax casting, madhuchishta vidhana.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "Pouring: molten metal is poured in. Traditionally temple icons use panchaloha, an alloy of five metals.",
    "n": 4
   },
   {
    "t": "ol",
    "text": "Chasing: when the mould is broken, the sculptor spends days or weeks with chisels and files on the eyes, jewellery and fingers.",
    "n": 5
   },
   {
    "t": "h",
    "text": "Reading a Nataraja"
   },
   {
    "t": "p",
    "text": "The most famous South Indian bronze is Nataraja, Shiva as Lord of Dance. He dances inside a ring of flames (the cycle of creation and destruction), holds a small drum (the sound of creation) and fire, and stands on a small figure who stands for ignorance. His raised hand says \"do not fear\"."
   },
   {
    "t": "h",
    "text": "How to recognise a real cast bronze"
   },
   {
    "t": "li",
    "text": "It is heavy. Resin and hollow \"bronze finish\" pieces feel light."
   },
   {
    "t": "li",
    "text": "Fine details are chased by hand, so the two eyes or two hands are never perfectly identical."
   },
   {
    "t": "li",
    "text": "The base often shows tool marks and the colour of the metal where it is not patinated."
   },
   {
    "t": "li",
    "text": "A sthapathi can tell you the alloy and how long the piece took. Ask."
   },
   {
    "t": "h",
    "text": "Buy from the sculptor"
   },
   {
    "t": "p",
    "text": "See Swamimalai bronze icons in the Pahun app. Commission a piece in the size you want, and your payment is held until it reaches you."
   }
  ]
 },
 {
  "id": "konark-stone-carving",
  "title": "Konark stone carving: the chariot wheels of Odisha",
  "summary": "The stone carvers of Konark and Puri in Odisha, the Sun Temple's famous chariot wheel, the stones they carve and how this GI-tagged craft lives on in homes today.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "konarkstonecarving",
  "img": "carved-chariot-wheel",
  "alt": "A carved and painted chariot wheel with a figure at its hub and decorated spokes",
  "credit": "A carved, painted chariot wheel in the spirit of Konark's wheels. Photo: Pahun team",
  "web": "https://pahun.in/story-konark-stone-carving.html",
  "blocks": [
   {
    "t": "h",
    "text": "A temple built as a chariot"
   },
   {
    "t": "p",
    "text": "The Sun Temple at Konark, on the coast of Odisha, was built in the 13th century as the giant chariot of Surya, the sun god, pulled by seven horses on twenty-four carved stone wheels. It is a UNESCO World Heritage Site, and the temple appears on the back of the Indian ten-rupee note. The spokes and rims of every wheel are covered in carvings of flowers, animals and people, and the wheels are said to work as sundials."
   },
   {
    "t": "h",
    "text": "The carvers who carry it on"
   },
   {
    "t": "p",
    "text": "The stone carvers of Puri and Konark still work by hand with chisels and hammers, and Konark Stone Carving has had a Geographical Indication (GI) tag since 2008. Their work ranges from small Konark wheels and figures of gods for homes to large pieces for temples and gardens."
   },
   {
    "t": "h",
    "text": "The stones"
   },
   {
    "t": "li",
    "text": "Khondalite: the hard, grey-brown stone of the Konark temple."
   },
   {
    "t": "li",
    "text": "Soapstone: soft and smooth, in white, grey and green, good for fine detail and small pieces."
   },
   {
    "t": "li",
    "text": "Sandstone: warm in colour and easy to carve in large panels and gateways."
   },
   {
    "t": "img",
    "img": "sandstone-gate",
    "alt": "A tall carved sandstone gateway with columns and an arched top, in a garden",
    "text": "Stone carving on a grand scale: a carved sandstone gateway. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "How a carving is made"
   },
   {
    "t": "ol",
    "text": "The carver draws the design straight onto the stone.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "The rough shape is cut away with heavy chisels.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Details are cut with finer chisels and files, sometimes over weeks.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "The piece is smoothed with sand and stones, and sometimes polished or painted.",
    "n": 4
   },
   {
    "t": "h",
    "text": "Spotting the real thing"
   },
   {
    "t": "p",
    "text": "Cast resin and powdered \"stone\" copies are common at tourist stalls. Real carved stone is cold, heavy and shows tiny chisel marks in the deep parts of the design. Cast copies have rounded, soft edges and bubbles on the back."
   },
   {
    "t": "h",
    "text": "Buy from the carver"
   },
   {
    "t": "p",
    "text": "See Konark stone carving in the Pahun app and buy directly from the carver. Heavy pieces are packed and shipped with care, and you pay only when the piece reaches you."
   }
  ]
 },
 {
  "id": "saharanpur-wood-carving",
  "title": "Saharanpur wood carving: sheesham furniture, boxes and elephants",
  "summary": "The GI-tagged wood craft of Saharanpur, Uttar Pradesh: carved sheesham wood furniture, jali screens, brass inlay boxes and elephants, and how to choose and care for them.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "saharanpurwoodcraft",
  "img": "wooden-elephant",
  "alt": "A carved wooden elephant painted in gold and red, with a decorated saddle cloth",
  "credit": "A carved and painted wooden elephant. Photo: Pahun team",
  "web": "https://pahun.in/story-saharanpur-wood-carving.html",
  "blocks": [
   {
    "t": "h",
    "text": "India's wood carving town"
   },
   {
    "t": "p",
    "text": "Saharanpur, in the far west of Uttar Pradesh near the Shivalik hills, is one of the biggest centres of wood carving in India. Its workshops make carved furniture, screens, boxes, trays, mirrors, elephants and small figures, sold across India and exported around the world. Saharanpur Wood Craft has had a Geographical Indication (GI) tag since 2014."
   },
   {
    "t": "h",
    "text": "The wood"
   },
   {
    "t": "p",
    "text": "The classic wood is sheesham (Indian rosewood): hard, heavy, with a beautiful dark grain that takes carving and polish well. Mango wood, lighter and cheaper, is used for many everyday pieces, and some workshops use teak or walnut."
   },
   {
    "t": "img",
    "img": "saharanpur-chest",
    "alt": "A carved wooden chest with a domed lid and fine brass inlay patterns",
    "text": "A Saharanpur-style wooden chest with brass inlay. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "Styles to look for"
   },
   {
    "t": "li",
    "text": "Deep carving: vines, flowers and leaves cut in layers so they stand out from the wood."
   },
   {
    "t": "li",
    "text": "Jali: lattice screens cut right through the wood, for room dividers and doors."
   },
   {
    "t": "li",
    "text": "Brass inlay: thin brass wire and sheet set into grooves in the wood, forming stars and flowers."
   },
   {
    "t": "li",
    "text": "Painted pieces: elephants and boxes finished in gold and bright colours, like the elephant above."
   },
   {
    "t": "h",
    "text": "How to choose a good piece"
   },
   {
    "t": "li",
    "text": "Check the joints. Good boxes and furniture are joined, not just stapled or glued."
   },
   {
    "t": "li",
    "text": "Look inside the carving. Hand carving is crisp in the deep parts; machine-routed work is shallow and identical."
   },
   {
    "t": "li",
    "text": "Ask whether the wood was seasoned. Unseasoned wood cracks in dry or air-conditioned rooms."
   },
   {
    "t": "h",
    "text": "Caring for carved wood"
   },
   {
    "t": "p",
    "text": "Dust with a soft brush, keep it out of direct sun and away from damp walls, and once or twice a year rub in a little wax polish or linseed oil."
   },
   {
    "t": "h",
    "text": "Buy from the carver"
   },
   {
    "t": "p",
    "text": "See Saharanpur wood craft in the Pahun app, or read about India's temple wood carving and wooden toys."
   }
  ]
 },
 {
  "id": "indian-wooden-toys",
  "title": "Indian wooden toys: Channapatna, Kondapalli, Etikoppaka and Varanasi",
  "summary": "A guide to India's traditional handmade wooden toys: Channapatna and Etikoppaka lacquer toys, Kondapalli figures and Varanasi lacquerware, all GI-tagged and safe, natural gifts for children.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "channapatna",
  "img": "wooden-toys",
  "alt": "Rows of small carved and painted wooden figures laid out in the sun",
  "credit": "Painted wooden figures laid out at a crafts fair. Photo: Pahun team",
  "web": "https://pahun.in/story-indian-wooden-toys.html",
  "blocks": [
   {
    "t": "h",
    "text": "Why handmade wooden toys"
   },
   {
    "t": "p",
    "text": "Long before plastic, Indian children played with toys turned, carved and painted by hand. Four toy-making traditions have Geographical Indication (GI) tags today, and each looks very different. They also make thoughtful gifts: light, durable and, in the lacquer traditions, coloured with natural dyes."
   },
   {
    "t": "h",
    "text": "Channapatna toys, Karnataka"
   },
   {
    "t": "p",
    "text": "Channapatna, between Bengaluru and Mysuru, is called the toy town of Karnataka. Toys are turned on a lathe from soft ivory wood, then coloured by pressing a stick of coloured lac against the spinning wood. The heat of friction melts the lac into a smooth, glossy coat. Tradition links the craft to Tipu Sultan, who is said to have invited Persian craftsmen to teach local artisans."
   },
   {
    "t": "h",
    "text": "Etikoppaka toys, Andhra Pradesh"
   },
   {
    "t": "p",
    "text": "In Etikoppaka village near Visakhapatnam, toys are also turned and lacquered, but from soft ankudu wood and with colours made from seeds, bark, roots and leaves. Spinning tops, rattles, kitchen sets and little figures come out in soft reds, yellows and greens."
   },
   {
    "t": "h",
    "text": "Kondapalli toys, Andhra Pradesh"
   },
   {
    "t": "p",
    "text": "Kondapalli, near Vijayawada, makes carved figures rather than turned ones, from a light local wood called tella poniki. Scenes of village life, the Dasavatara of Vishnu, and elephants with howdahs are popular, painted in bright colours."
   },
   {
    "t": "img",
    "img": "painted-wood-face",
    "alt": "Close-up of a carved wooden figure with a blue painted face and a carved headdress",
    "text": "Carved and painted wood up close. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "Varanasi lacquerware toys, Uttar Pradesh"
   },
   {
    "t": "p",
    "text": "Varanasi's lacquerware and toys, GI-tagged since 2015, include brightly lacquered rattles, tops, and wooden dolls, as well as small figures for the home shrine."
   },
   {
    "t": "h",
    "text": "Choosing safe toys for young children"
   },
   {
    "t": "li",
    "text": "Ask if the colours are natural dyes or lac. Many Channapatna and Etikoppaka artisans use only natural colours."
   },
   {
    "t": "li",
    "text": "For babies, choose pieces bigger than their mouth, with no small parts."
   },
   {
    "t": "li",
    "text": "Smooth turned toys should feel glassy, with no splinters."
   },
   {
    "t": "h",
    "text": "Buy from the toy maker"
   },
   {
    "t": "p",
    "text": "See Channapatna toys, Etikoppaka toys and Kondapalli toys in the Pahun app, and buy directly from the makers."
   }
  ]
 },
 {
  "id": "agra-marble-inlay",
  "title": "Agra marble inlay (pietra dura): the craft of the Taj Mahal",
  "summary": "How Agra marble inlay, or parchinkari, sets semi-precious stones into white Makrana marble, the GI-tagged craft behind the Taj Mahal, and how to tell real inlay from a painted copy.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "agrastoneinlaycraft",
  "img": "agra-marble-inlay",
  "alt": "Two white marble plates with flowers inlaid in red, orange, blue and green stone",
  "credit": "Marble plates with inlaid flowers. Photo: Pahun team",
  "web": "https://pahun.in/story-agra-marble-inlay.html",
  "blocks": [
   {
    "t": "h",
    "text": "Flowers made of stone"
   },
   {
    "t": "p",
    "text": "Look closely at the walls of the Taj Mahal and you will see flowers and vines that are not painted at all. They are made of thin pieces of coloured stone cut to shape and set into the white marble. This is pietra dura, called parchinkari in India, and the families of Agra still practise it today. The Agra Stone Inlay Craft received its Geographical Indication (GI) tag in 2025."
   },
   {
    "t": "h",
    "text": "How marble inlay is made"
   },
   {
    "t": "ol",
    "text": "The design is drawn on white marble, traditionally from Makrana in Rajasthan, the same quarry as the Taj Mahal.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "The artisan carves shallow hollows in the marble, exactly the shape of each petal and leaf.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Thin slices of stone, such as lapis lazuli, malachite, carnelian, jasper, onyx and mother of pearl, are shaped on a small grinding wheel to fit each hollow.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "Each piece is fixed in place, and the whole surface is ground flat and polished until stone and marble feel like one.",
    "n": 4
   },
   {
    "t": "p",
    "text": "A single flower can have dozens of pieces, and a table top can take months."
   },
   {
    "t": "h",
    "text": "Real inlay or a painted copy?"
   },
   {
    "t": "li",
    "text": "Shine a torch through the edge of the marble. Real marble glows; soapstone, resin or glass does not."
   },
   {
    "t": "li",
    "text": "Feel it. Real marble and stone are cold to the touch and heavy."
   },
   {
    "t": "li",
    "text": "Look at the joins. Real inlay shows tiny lines where each stone meets the next; painted copies have smooth, continuous colour."
   },
   {
    "t": "li",
    "text": "Look at a petal in light: real stones have natural veins and shade changes."
   },
   {
    "t": "h",
    "text": "Caring for marble inlay"
   },
   {
    "t": "p",
    "text": "Wipe with a soft damp cloth. Avoid lemon, vinegar and strong cleaners, which etch marble, and use coasters under hot dishes."
   },
   {
    "t": "h",
    "text": "Buy from the Agra artisan"
   },
   {
    "t": "p",
    "text": "See Agra stone inlay in the Pahun app. Buying from the artisan means you know the stones are real and the money reaches the person who set them."
   }
  ]
 },
 {
  "id": "rajasthan-marble-craft",
  "title": "Painted marble of Rajasthan: elephants, idols and Makrana stone",
  "summary": "Rajasthan's marble craft: Makrana marble, Jaipur's marble idols and painted marble elephants with gold work, and how to choose real carved marble over resin copies.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": null,
  "img": "marble-elephant",
  "alt": "A white marble elephant painted with a red and gold saddle cloth and a carved howdah, next to a marble Buddha",
  "credit": "A painted marble elephant with a carved howdah. Photo: Pahun team",
  "web": "https://pahun.in/story-rajasthan-marble-craft.html",
  "blocks": [
   {
    "t": "h",
    "text": "Marble from Makrana"
   },
   {
    "t": "p",
    "text": "Makrana, a town in Rajasthan's Nagaur district, has been quarried for white marble for centuries. Its stone is famous for its fine grain and pure white colour: Makrana marble was used for the Taj Mahal and the Victoria Memorial in Kolkata. Around the quarries, and in Jaipur, Kishangarh and Agra, artisans carve that marble into idols, elephants, lamps, plates and boxes."
   },
   {
    "t": "h",
    "text": "Jaipur's marble idols"
   },
   {
    "t": "p",
    "text": "A few streets in old Jaipur are lined with workshops where carvers make marble murtis of gods and goddesses for temples and homes around the world. A figure is rough-cut, carved with chisels and hand drills, smoothed and polished, and often painted and decorated with gold. Large temple idols can take months."
   },
   {
    "t": "h",
    "text": "Painted marble elephants"
   },
   {
    "t": "p",
    "text": "The elephant, a symbol of good fortune and royalty in Rajasthan, is one of the most loved marble pieces. Painters cover the carved white elephant in a saddle cloth of red, green and gold, with mirror-like dots and floral borders, and often add a carved howdah on top, like the one in our photo."
   },
   {
    "t": "h",
    "text": "Real marble or resin?"
   },
   {
    "t": "li",
    "text": "Real marble is cold, heavy and slightly translucent at thin edges."
   },
   {
    "t": "li",
    "text": "Resin and \"cultured marble\" are light, warm to the touch and often have a seam where the mould closed."
   },
   {
    "t": "li",
    "text": "Scratch the base gently with a coin: resin marks easily, marble does not."
   },
   {
    "t": "h",
    "text": "Caring for marble"
   },
   {
    "t": "p",
    "text": "Dust with a soft brush and wipe with a damp cloth. Never use acid cleaners. For painted pieces, avoid water on the paint."
   },
   {
    "t": "h",
    "text": "Buy from the carver"
   },
   {
    "t": "p",
    "text": "Explore Rajasthan's crafts on our craft map of India, or read about Agra marble inlay. Marble artisans on Pahun sell directly to you."
   }
  ]
 },
 {
  "id": "zari-zardozi-embroidery",
  "title": "Zari and zardozi: the gold-thread embroidery of India",
  "summary": "What zari and zardozi embroidery are, the GI-tagged zardozi of Lucknow and Banaras, the tools and metal threads artisans use, and how to tell real zari from plastic imitation.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "lucknowzardozi",
  "img": "zari-peacock",
  "alt": "A peacock with a fanned tail embroidered in gold and bright colours on a dark green ground, with a gold patterned border",
  "credit": "A peacock panel worked in gold and colour. Photo: Pahun team",
  "web": "https://pahun.in/story-zari-zardozi-embroidery.html",
  "blocks": [
   {
    "t": "h",
    "text": "Embroidery with metal"
   },
   {
    "t": "p",
    "text": "Zari is thread wrapped in fine metal, traditionally silver or gold. Zardozi, from the Persian for \"gold sewing\", is the embroidery made with it, along with metal wires, sequins, beads and stones. It reached its height at the Mughal court, on robes, tent hangings and saddle cloths, and today it is the shine on bridal lehengas, sherwanis, clutches and wall panels."
   },
   {
    "t": "h",
    "text": "Lucknow and Banaras"
   },
   {
    "t": "p",
    "text": "Two cities hold Geographical Indication (GI) tags for the craft: Lucknow Zardozi (2013) and Banaras Zardozi (2021). Workshops in and around both cities, and in Bareilly, Agra and Hyderabad, employ thousands of embroiderers, many of them working at home."
   },
   {
    "t": "h",
    "text": "The tools and threads"
   },
   {
    "t": "li",
    "text": "Karchob: the wooden frame the cloth is stretched on. Several artisans often sit around one frame."
   },
   {
    "t": "li",
    "text": "Aari: a hooked needle that pulls thread through from below, making fast chain stitches."
   },
   {
    "t": "li",
    "text": "Salma and dabka: fine coiled wire springs, cut into short pieces and sewn on like beads."
   },
   {
    "t": "li",
    "text": "Kasab: the metal-wrapped thread itself."
   },
   {
    "t": "li",
    "text": "Sitara and sequins: small stars and discs of metal."
   },
   {
    "t": "h",
    "text": "Real zari, tested zari or plastic?"
   },
   {
    "t": "p",
    "text": "Pure gold or silver zari is now rare and costly. Most good work uses tested zari, copper wire plated with silver and gold, which still has a soft, warm shine. Cheap embroidery uses metallised polyester, which looks bright but feels plasticky and can melt."
   },
   {
    "t": "li",
    "text": "Real metal zari feels slightly cold and heavy, and keeps its shape when bent."
   },
   {
    "t": "li",
    "text": "Look at the back: hand zardozi is neat but irregular, and machine work is perfectly even."
   },
   {
    "t": "li",
    "text": "Ask the maker which zari they used. Each kind is honest at its own price."
   },
   {
    "t": "h",
    "text": "Caring for zardozi"
   },
   {
    "t": "p",
    "text": "Dry clean only, store wrapped in soft cotton or muslin (not plastic), and refold it every few months so the metal does not crack along the folds."
   },
   {
    "t": "h",
    "text": "Buy from the embroiderer"
   },
   {
    "t": "p",
    "text": "See Lucknow zardozi in the Pahun app and order directly from the artisans, including made-to-order pieces."
   }
  ]
 },
 {
  "id": "kashmiri-crewel-embroidery",
  "title": "Kashmiri crewel embroidery: chain-stitch cushions and curtains",
  "summary": "Kashmir crewel embroidery, GI-tagged in 2025: wool chain stitch made with an aari hook on cotton, used for cushions, curtains and bedspreads, and how it differs from sozani.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "kashmircrewel",
  "img": "kashmiri-cushions",
  "alt": "A pair of silver metal swans in front of cushions embroidered with bright flowers in chain stitch on black and cream",
  "credit": "Chain-stitch embroidered cushions in the Kashmiri style, behind a pair of metal swans. Photo: Pahun team",
  "web": "https://pahun.in/story-kashmiri-crewel-embroidery.html",
  "blocks": [
   {
    "t": "h",
    "text": "Flowers in wool"
   },
   {
    "t": "p",
    "text": "Crewel embroidery is worked in wool yarn on a cotton or cotton-jute base, and in Kashmir it is done almost entirely in chain stitch. The patterns are the gardens of the valley: chinar leaves, irises, tulips, vines and birds, often in many colours on cream, black or red cloth. Kashmir Crewel received a Geographical Indication (GI) tag in 2025."
   },
   {
    "t": "h",
    "text": "The aari hook"
   },
   {
    "t": "p",
    "text": "The Kashmiri crewel artisan, traditionally a man working at home, uses an aari, a fine hook like a crochet needle. The cloth is held taut and the hook pulls the wool up through it in a continuous loop, one chain after another. A skilled artisan works fast and fills large shapes with rows of chain stitch that follow the curve of each petal."
   },
   {
    "t": "h",
    "text": "What crewel is made into"
   },
   {
    "t": "li",
    "text": "Cushion covers, the most popular piece today"
   },
   {
    "t": "li",
    "text": "Curtains and upholstery fabric"
   },
   {
    "t": "li",
    "text": "Bedspreads, throws and wall hangings"
   },
   {
    "t": "li",
    "text": "Bags and jackets"
   },
   {
    "t": "h",
    "text": "Crewel, sozani and aari: the difference"
   },
   {
    "t": "li",
    "text": "Crewel: wool on cotton, chain stitch with a hook, bold flowers."
   },
   {
    "t": "li",
    "text": "Sozani (or sozni): fine needle embroidery in silk or wool, often on pashmina shawls. Kashmir Sozani Craft has its own GI tag (2008)."
   },
   {
    "t": "li",
    "text": "Aari is the hook; the same chain stitch is also used on Kashmiri carpets of embroidered felt (namda)."
   },
   {
    "t": "h",
    "text": "How to tell hand crewel from machine work"
   },
   {
    "t": "li",
    "text": "Hand chain stitch rides slightly up and down, with tiny irregularities. Machine chain stitch is perfectly uniform."
   },
   {
    "t": "li",
    "text": "Turn it over: hand crewel shows a neat line of small running stitches on the back."
   },
   {
    "t": "li",
    "text": "The wool on hand pieces is thick and soft, not shiny acrylic."
   },
   {
    "t": "h",
    "text": "Caring for crewel"
   },
   {
    "t": "p",
    "text": "Dry clean, or hand wash cool with mild soap, without wringing. Dry in the shade."
   },
   {
    "t": "h",
    "text": "Buy from the artisan"
   },
   {
    "t": "p",
    "text": "See Kashmir crewel in the Pahun app and buy directly from artisans in the valley."
   }
  ]
 },
 {
  "id": "kathputli-puppets",
  "title": "Kathputli: the string puppets of Rajasthan",
  "summary": "Kathputli, Rajasthan's GI-tagged string puppets: how the carved wooden puppets are made and dressed, the puppeteer families who perform with them, and the stories they tell.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "kathputlisofrajasthan",
  "img": "kathputli-puppets",
  "alt": "Rajasthani string puppets in bright red, green and white costumes hanging under a patterned canopy",
  "credit": "Kathputli puppets hanging in a crafts shop. Photo: Pahun team",
  "web": "https://pahun.in/story-kathputli-puppets.html",
  "blocks": [
   {
    "t": "h",
    "text": "Puppets that tell stories"
   },
   {
    "t": "p",
    "text": "Kath means wood and putli means doll: a kathputli is a wooden string puppet from Rajasthan. For centuries, families of travelling puppeteers carried them from village to village, setting up a small stage with a cloth backdrop and performing stories of kings, heroes and lovers to music and a whistle-like voice. Kathputlis of Rajasthan have had a Geographical Indication (GI) tag since 2008."
   },
   {
    "t": "h",
    "text": "How a kathputli is made"
   },
   {
    "t": "ol",
    "text": "The head and body are carved from a single piece of light wood, often mango.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "The face is painted with big almond eyes, arched brows and a moustache for the men.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "The puppet is dressed in bright cloth, mirror work, gota (gold ribbon) and tiny jewellery. Kathputlis usually have no legs: the long skirt or jama hides that.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "Strings are tied to the head, hands and waist, and joined to a wooden control or the puppeteer's fingers.",
    "n": 4
   },
   {
    "t": "h",
    "text": "The stories"
   },
   {
    "t": "p",
    "text": "Classic shows tell the tale of Amar Singh Rathore, a 17th-century Rajput hero, with court dancers, a snake charmer, a horse rider and a juggler. Today puppeteers also perform stories about health, schooling and the environment."
   },
   {
    "t": "h",
    "text": "Where to see a kathputli show"
   },
   {
    "t": "li",
    "text": "In Jaipur, Udaipur and Jodhpur, at cultural centres, museums and many heritage hotels in the evening."
   },
   {
    "t": "li",
    "text": "At crafts melas such as Surajkund and Dilli Haat. See our guide to Delhi's crafts melas."
   },
   {
    "t": "h",
    "text": "Choosing a puppet to take home"
   },
   {
    "t": "li",
    "text": "Pick a pair, a man and a woman, the traditional way to hang them."
   },
   {
    "t": "li",
    "text": "Check that the strings are knotted firmly and the face is hand painted, not a printed sticker."
   },
   {
    "t": "li",
    "text": "Larger puppets with real wooden heads, not plastic or papier-mache, last for decades."
   },
   {
    "t": "h",
    "text": "Buy from the puppet makers"
   },
   {
    "t": "p",
    "text": "See Kathputlis of Rajasthan in the Pahun app, and support the families who still make and perform them."
   }
  ]
 },
 {
  "id": "durga-in-indian-folk-art",
  "title": "Durga in Indian folk art: Kalighat, Pattachitra, Pipli and Madhubani",
  "summary": "How Goddess Durga appears in Indian folk art and handicrafts, from Kalighat painting and Bengal patachitra to Pipli applique, Madhubani and the clay idols of Durga Puja.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "pipliappliquework",
  "img": "durga-wall-hanging",
  "alt": "A wall hanging of the goddess Durga with many arms, riding a lion and defeating the demon Mahishasura, inside a floral border",
  "credit": "A Durga wall hanging seen at a crafts fair. Photo: Pahun team",
  "web": "https://pahun.in/story-durga-in-indian-folk-art.html",
  "blocks": [
   {
    "t": "h",
    "text": "The goddess who rides a lion"
   },
   {
    "t": "p",
    "text": "Durga, the warrior goddess, is one of the most painted and sculpted figures in Indian art. She is usually shown with ten arms, each holding a weapon given by the gods, riding a lion and killing the buffalo demon Mahishasura. The scene is called Mahishasuramardini, and every craft tradition shows it in its own way."
   },
   {
    "t": "h",
    "text": "Kalighat painting, Kolkata"
   },
   {
    "t": "p",
    "text": "In the 19th century, painters near the Kalighat temple in Kolkata made quick, bold watercolours on paper for pilgrims: big sweeping outlines, soft shading and plain backgrounds. Durga and her family were favourite subjects."
   },
   {
    "t": "h",
    "text": "Patachitra of Bengal and Odisha"
   },
   {
    "t": "p",
    "text": "The patuas of Bengal paint scroll paintings and sing the story as they unroll them, and Durga is a favourite subject. In Odisha, the chitrakars of Raghurajpur paint her in the dense, bordered style of Pattachitra."
   },
   {
    "t": "h",
    "text": "Pipli applique, Odisha"
   },
   {
    "t": "p",
    "text": "In Pipli, on the road from Bhubaneswar to Puri, artisans cut shapes of coloured cloth and stitch them onto a base to make canopies, umbrellas, lamps and wall hangings, including for the Rath Yatra of Puri. Pipli Applique Work has had a Geographical Indication (GI) tag since 2008."
   },
   {
    "t": "h",
    "text": "Madhubani and the clay idols of Kumartuli"
   },
   {
    "t": "p",
    "text": "Mithila painters show Durga in the double-line, pattern-filled style of Madhubani. And every autumn, the potters of Kumartuli in north Kolkata shape thousands of clay Durga idols for the pandals of Durga Puja, which UNESCO lists as Intangible Cultural Heritage."
   },
   {
    "t": "h",
    "text": "Choosing a Durga artwork"
   },
   {
    "t": "li",
    "text": "Ask the maker which tradition it belongs to, and what each element means."
   },
   {
    "t": "li",
    "text": "For a wall hanging, check if it is painted, appliqued or embroidered. Each has its own care: dry clean textiles and keep paintings out of direct sun."
   },
   {
    "t": "li",
    "text": "Buy before Navratri and Durga Puja: artisans are busiest in September and October."
   },
   {
    "t": "h",
    "text": "Buy from the artist"
   },
   {
    "t": "p",
    "text": "See Pipli applique in the Pahun app, or explore painters and textile artisans on our craft map."
   }
  ]
 },
 {
  "id": "pattachitra",
  "title": "What is Pattachitra? The cloth paintings of Odisha",
  "summary": "Pattachitra, the GI-tagged cloth and palm-leaf painting of Raghurajpur near Puri, Odisha: its link to Lord Jagannath, natural colours, how it is made and how to buy a real one.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "pattachitra",
  "img": "pattachitra",
  "alt": "A Pattachitra painting of Radha and Krishna in rich red, blue and gold with a dense decorative border",
  "credit": "Odisha Pattachitra of Radha and Krishna. Photo: Satya Narayan Baral, CC BY-SA 4.0",
  "web": "https://pahun.in/story-pattachitra.html",
  "blocks": [
   {
    "t": "h",
    "text": "Painting on cloth"
   },
   {
    "t": "p",
    "text": "Patta means cloth and chitra means picture. Pattachitra is the traditional painting of Odisha, made by families of painters called chitrakars. The best known centre is the heritage village of Raghurajpur, near Puri, where almost every house is a studio. The craft has a Geographical Indication (GI) tag as Orissa Pattachitra."
   },
   {
    "t": "h",
    "text": "Lord Jagannath and the painters"
   },
   {
    "t": "p",
    "text": "Pattachitra is closely tied to the Jagannath temple at Puri. Every year, before the Rath Yatra, the temple deities are said to fall ill and rest out of sight for about two weeks. During this time, called anasara, painted patta images of the gods are worshipped in their place, and the chitrakars paint them. Jagannath, his brother Balabhadra and sister Subhadra, Krishna's life and the Dasavatara are the classic subjects."
   },
   {
    "t": "h",
    "text": "How Pattachitra is made"
   },
   {
    "t": "ol",
    "text": "Cotton cloth is coated with a paste of chalk and tamarind-seed gum, dried and polished with a stone until it is smooth like leather.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "The border is painted first, then the main figures, without a pencil sketch.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Colours come from nature: white from conch shell, black from lamp soot, red, yellow and other colours from stones and minerals.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "The finished painting is coated with lacquer to protect it and give it a soft shine.",
    "n": 4
   },
   {
    "t": "h",
    "text": "Palm-leaf painting (tala pattachitra)"
   },
   {
    "t": "p",
    "text": "The same painters etch fine drawings on dried palm leaves with an iron stylus and rub in lamp black. The leaves are stitched together into folding panels that open like a fan."
   },
   {
    "t": "h",
    "text": "How to tell a real Pattachitra"
   },
   {
    "t": "li",
    "text": "The cloth is stiff and smooth, with a slight shine from the coating, not a canvas weave."
   },
   {
    "t": "li",
    "text": "Lines are fine and confident, and borders are complete on all four sides."
   },
   {
    "t": "li",
    "text": "Prints are flat and have no texture at the edges of the colour."
   },
   {
    "t": "h",
    "text": "Buy from the chitrakar"
   },
   {
    "t": "p",
    "text": "See Pattachitra in the Pahun app and buy directly from painters in Odisha."
   }
  ]
 },
 {
  "id": "jaipur-blue-pottery",
  "title": "Jaipur blue pottery: the pottery made without clay",
  "summary": "Jaipur blue pottery, Rajasthan's GI-tagged craft: made from quartz, not clay, glazed in cobalt blue and fired at low heat. Its Persian roots, how it is made and how to care for it.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "bluepottery",
  "img": "bluepottery",
  "alt": "Blue and white glazed pottery with floral patterns on display",
  "credit": "Blue pottery. Photo: PJeganathan, CC BY-SA 3.0",
  "web": "https://pahun.in/story-jaipur-blue-pottery.html",
  "blocks": [
   {
    "t": "h",
    "text": "Pottery with no clay"
   },
   {
    "t": "p",
    "text": "Most pottery is made of clay. Jaipur blue pottery is not. Its body is made from ground quartz stone mixed with powdered glass, Multani mitti (fuller's earth), borax and gum. That is why it is white, slightly translucent and fragile, and why it is fired at a much lower heat than clay. Blue Pottery of Jaipur has a Geographical Indication (GI) tag."
   },
   {
    "t": "h",
    "text": "From Persia to Jaipur"
   },
   {
    "t": "p",
    "text": "The glazing technique travelled from Persia and Central Asia to India with the Mughals, and the cobalt-blue tiles of Mughal monuments are its cousins. In Jaipur, the craft was supported by the rulers in the 19th century, nearly disappeared in the 20th, and was revived by artists in the 1950s and 60s. Today it is one of the best-known crafts of Rajasthan."
   },
   {
    "t": "h",
    "text": "How blue pottery is made"
   },
   {
    "t": "ol",
    "text": "The quartz dough is rolled into a thin sheet and pressed into a mould, or shaped by hand.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "Once dry, the piece is smoothed and coated with a white slip.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Patterns are painted by hand with oxides: cobalt for the famous deep blue, copper for turquoise and green.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "A clear glaze is applied and the piece is fired once in a closed kiln.",
    "n": 4
   },
   {
    "t": "h",
    "text": "What to buy"
   },
   {
    "t": "p",
    "text": "Plates, vases, tiles, door knobs, coasters, lamp bases and small bowls. Persian flowers, birds and arabesques are the classic patterns."
   },
   {
    "t": "h",
    "text": "Care"
   },
   {
    "t": "li",
    "text": "Blue pottery is decorative. Use it for dry food, flowers and display rather than hot curries or the microwave."
   },
   {
    "t": "li",
    "text": "Wipe with a damp cloth. Do not soak it."
   },
   {
    "t": "li",
    "text": "Small bubbles and slight unevenness are signs of hand work, not faults."
   },
   {
    "t": "h",
    "text": "Buy from the potter"
   },
   {
    "t": "p",
    "text": "See blue pottery in the Pahun app and buy directly from Jaipur's potters."
   }
  ]
 },
 {
  "id": "what-is-a-gi-tag",
  "title": "What is a GI tag? A buyer's guide to Geographical Indication crafts",
  "summary": "What a Geographical Indication (GI) tag means for Indian handicrafts and handlooms, which crafts have one, how to check a GI product is genuine, and why it matters when you buy handmade.",
  "section": "Buying guides",
  "date": "18 December 2026",
  "craft": null,
  "img": "banarasi",
  "alt": "A Banarasi silk sari with gold brocade woven into the silk",
  "credit": "A Banarasi brocade sari, a GI-tagged weave. Photo: public domain, Wikimedia Commons",
  "web": "https://pahun.in/story-what-is-a-gi-tag.html",
  "blocks": [
   {
    "t": "h",
    "text": "What a GI tag is"
   },
   {
    "t": "p",
    "text": "A Geographical Indication (GI) is a name or sign used on products that come from a specific place and owe their qualities or reputation to that place. In India, GIs are registered under the Geographical Indications of Goods (Registration and Protection) Act, 1999, which came into force in 2003. The GI Registry is in Chennai, and Darjeeling Tea was the first product registered."
   },
   {
    "t": "p",
    "text": "For crafts, a GI tag means that only producers from the registered region, working in the registered way, may sell their goods under that name. A \"Banarasi sari\" should be woven in and around Varanasi; \"Channapatna toys\" should come from Channapatna."
   },
   {
    "t": "h",
    "text": "Which crafts have a GI tag?"
   },
   {
    "t": "p",
    "text": "Hundreds of Indian handicrafts and handlooms are registered, from Madhubani painting and Pattachitra to Jaipur blue pottery, Moradabad brass, Kashmiri crewel and Swamimalai bronzes. Our craft map of India shows GI crafts state by state, and the Pahun app shows each craft's GI number."
   },
   {
    "t": "h",
    "text": "Registered proprietor and authorised users"
   },
   {
    "t": "p",
    "text": "A GI is registered by an association, cooperative or body that represents the producers (the registered proprietor). Individual artisans and businesses then register as authorised users. Authorised users may use the GI name and, for many crafts, the official GI logo."
   },
   {
    "t": "h",
    "text": "How to check a GI product"
   },
   {
    "t": "li",
    "text": "Look up the craft and its application number on the GI Registry's public search (search.ipindia.gov.in)."
   },
   {
    "t": "li",
    "text": "Ask the seller if they are an authorised user, and where the piece was made."
   },
   {
    "t": "li",
    "text": "Buy from the maker, or from a seller who names the maker and the village."
   },
   {
    "t": "h",
    "text": "Why it matters"
   },
   {
    "t": "p",
    "text": "Machine-made copies sold under famous craft names take money away from the families who built that name over generations. Buying genuine GI crafts keeps those families working and the skills alive."
   },
   {
    "t": "h",
    "text": "On Pahun"
   },
   {
    "t": "p",
    "text": "Every craft in the Pahun app shows whether it is GI-tagged and its registry number, with links to the source, and every artisan is verified with a visit."
   }
  ]
 },
 {
  "id": "national-handicrafts-week",
  "title": "National Handicrafts Week (8 to 14 December): what it is and how to join in",
  "summary": "National Handicrafts Week is celebrated every year from 8 to 14 December by India's Ministry of Textiles. What happens, where to go in Delhi, and simple ways to support artisans that week.",
  "section": "Melas and events",
  "date": "18 December 2026",
  "craft": null,
  "img": "handicrafts-week",
  "alt": "A tall standee from the Ministry of Textiles: Celebration of National Handicrafts Week, from 8th Dec. to 14th Dec. 2026",
  "credit": "The Ministry of Textiles standee for National Handicrafts Week 2026. Photo: Pahun team",
  "web": "https://pahun.in/story-national-handicrafts-week.html",
  "blocks": [
   {
    "t": "h",
    "text": "A week for India's makers"
   },
   {
    "t": "p",
    "text": "Every year from 8 to 14 December, India celebrates National Handicrafts Week. It is led by the Ministry of Textiles and the office of the Development Commissioner (Handicrafts), and it puts the spotlight on the millions of artisans who make India's handicrafts, from weavers and potters to metal workers and painters."
   },
   {
    "t": "h",
    "text": "What happens during the week"
   },
   {
    "t": "li",
    "text": "Exhibitions and sales of handicrafts in government emporiums and crafts centres"
   },
   {
    "t": "li",
    "text": "Live demonstrations, where artisans show how they work"
   },
   {
    "t": "li",
    "text": "Workshops for children and adults"
   },
   {
    "t": "li",
    "text": "Talks and award events honouring master craftspeople"
   },
   {
    "t": "img",
    "img": "cottage-handicraft-week",
    "alt": "A banner reading Cottage Celebrating Handicraft Week, Discover the Magic of Handmade, 8th to 14th December 2026",
    "text": "Cottage Celebrating Handicraft Week at the Central Cottage Industries Emporium. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "In Delhi in 2026"
   },
   {
    "t": "p",
    "text": "The Central Cottage Industries Emporium on Janpath held Cottage Celebrating Handicraft Week from 8 to 14 December 2026. It is listed with past events on our melas page. While you are on Janpath, the Doyennes of Mithila Painting exhibition at the National Museum runs until 21 March 2027."
   },
   {
    "t": "h",
    "text": "Five ways to support artisans, any week"
   },
   {
    "t": "ol",
    "text": "Buy one handmade piece directly from the person who made it.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "Ask the maker's name and village, and share their story with friends.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Pay the price the maker asks. Bargaining hard hurts artisans most.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "Gift handmade for weddings and festivals instead of mass-produced gifts.",
    "n": 4
   },
   {
    "t": "ol",
    "text": "Take a class: many artisans teach their craft in person.",
    "n": 5
   },
   {
    "t": "h",
    "text": "Follow artisans on Pahun"
   },
   {
    "t": "p",
    "text": "Handicrafts Week ends, but artisans keep making. Open the Pahun app to follow makers, see new work and buy directly from them all year."
   }
  ]
 },
 {
  "id": "delhi-crafts-melas",
  "title": "Crafts melas in Delhi: Dilli Haat, Surajkund, IITF and more",
  "summary": "A guide to the best crafts melas in and around Delhi: Dilli Haat, Surajkund International Crafts Mela, the India International Trade Fair and Dastkar's bazaars, with tips for buying handmade.",
  "section": "Melas and events",
  "date": "18 December 2026",
  "craft": null,
  "img": "mela-arches",
  "alt": "A walkway under tall metal arches decorated with large flowers and colourful flags, between trees",
  "credit": "Decorated arches at a Delhi crafts mela. Photo: Pahun team",
  "web": "https://pahun.in/story-delhi-crafts-melas.html",
  "blocks": [
   {
    "t": "h",
    "text": "Why melas"
   },
   {
    "t": "p",
    "text": "A crafts mela is the best place to meet artisans in person: you see the work, hear the story behind it and buy straight from the maker. Delhi and its neighbours host some of the biggest crafts melas in India."
   },
   {
    "t": "h",
    "text": "Dilli Haat"
   },
   {
    "t": "p",
    "text": "An open-air crafts bazaar run by Delhi Tourism, with stalls that change every couple of weeks so artisans from different states get a turn. There is a small entry ticket, and food stalls from every state. The original Dilli Haat is opposite INA market, and there are more at Pitampura and Janakpuri."
   },
   {
    "t": "h",
    "text": "Surajkund International Crafts Mela"
   },
   {
    "t": "p",
    "text": "Held every February at Surajkund in Faridabad, Haryana, since 1987, it is one of the largest crafts fairs in the world. Each year has a theme state and partner countries, with hundreds of artisans, folk dance and music."
   },
   {
    "t": "h",
    "text": "India International Trade Fair (IITF)"
   },
   {
    "t": "p",
    "text": "Held every November at Bharat Mandapam (Pragati Maidan). It is a trade fair, not only crafts, but the state pavilions are full of handlooms and handicrafts sold by artisans and state emporiums."
   },
   {
    "t": "h",
    "text": "Dastkar bazaars"
   },
   {
    "t": "p",
    "text": "Dastkar, a society that has worked with craftspeople for decades, holds bazaars in Delhi through the year, including the Nature Bazaar. Many artisans sell their own work there."
   },
   {
    "t": "img",
    "img": "mela-venue",
    "alt": "A mela ground with colourful painted walls, flags and a sign reading Seating Area under a blue sky",
    "text": "Painted walls and flags at a mela ground. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "Tips for a good day at a mela"
   },
   {
    "t": "li",
    "text": "Go early on a weekday. Weekends are crowded."
   },
   {
    "t": "li",
    "text": "Carry cash and UPI. Many artisans take both."
   },
   {
    "t": "li",
    "text": "Ask for the artisan's phone number or Pahun page, so you can order again after the mela ends."
   },
   {
    "t": "li",
    "text": "Read how to tell handmade from machine-made before you go."
   },
   {
    "t": "h",
    "text": "Every mela in one place"
   },
   {
    "t": "p",
    "text": "Our melas and meets page lists upcoming and past melas, and the Melas tab in the Pahun app reminds you before they start."
   }
  ]
 },
 {
  "id": "handmade-vs-machine-made",
  "title": "Handmade or machine-made? How to tell at a crafts mela",
  "summary": "Simple checks to tell handmade from machine-made crafts: metal, wood, textiles, paintings and pottery. What to look for, what to ask the seller, and why handmade costs more.",
  "section": "Buying guides",
  "date": "18 December 2026",
  "craft": null,
  "img": "metal-souvenirs",
  "alt": "A crowded shop table of gold-coloured metal figures, bowls and souvenirs",
  "credit": "A table of metal souvenirs. Some are hand made, many are not. Photo: Pahun team",
  "web": "https://pahun.in/story-handmade-vs-machine-made.html",
  "blocks": [
   {
    "t": "h",
    "text": "Why it is hard to tell"
   },
   {
    "t": "p",
    "text": "Walk through any market and you will see the same designs again and again. Some are made by hand by artisans; many are made in factories, sometimes abroad, and sold with the name of a famous Indian craft. Prices can look similar. Here is how to tell the difference."
   },
   {
    "t": "h",
    "text": "Metal"
   },
   {
    "t": "li",
    "text": "Hand engraving and chasing have small differences from one side to the other. Cast factory pieces are identical, with soft edges."
   },
   {
    "t": "li",
    "text": "Solid brass and bronze are heavy and do not stick to a magnet. Plated iron does."
   },
   {
    "t": "h",
    "text": "Wood"
   },
   {
    "t": "img",
    "img": "wooden-bowls",
    "alt": "Rows of dark wooden bowls painted with flowers, stacked on a red cloth",
    "text": "Hand-turned wooden bowls: small differences between each one are a good sign. Photo: Pahun team"
   },
   {
    "t": "li",
    "text": "Hand carving is crisp deep down in the design. Machine routing is shallow and the same in every piece."
   },
   {
    "t": "li",
    "text": "Turned bowls and toys show faint lathe rings, and each is a little different in size."
   },
   {
    "t": "h",
    "text": "Textiles"
   },
   {
    "t": "li",
    "text": "Handloom has tiny irregularities in the weave and slightly uneven edges (selvedge)."
   },
   {
    "t": "li",
    "text": "Hand block printing shows small gaps or overlaps where blocks meet. Screen and digital prints are perfect."
   },
   {
    "t": "li",
    "text": "Hand embroidery is irregular on the back; machine embroidery is perfectly even and often has a backing paper."
   },
   {
    "t": "h",
    "text": "Paintings"
   },
   {
    "t": "li",
    "text": "Brush lines change in thickness. Prints are flat and the same everywhere."
   },
   {
    "t": "li",
    "text": "Natural colours sit on the surface and can show brush marks."
   },
   {
    "t": "h",
    "text": "Pottery"
   },
   {
    "t": "li",
    "text": "Hand-thrown and hand-painted pots vary slightly in shape and pattern."
   },
   {
    "t": "li",
    "text": "Factory ceramics have perfectly repeated patterns, often from a decal."
   },
   {
    "t": "h",
    "text": "Five questions to ask the seller"
   },
   {
    "t": "ol",
    "text": "Who made this, and where?",
    "n": 1
   },
   {
    "t": "ol",
    "text": "How long did it take?",
    "n": 2
   },
   {
    "t": "ol",
    "text": "What is it made of?",
    "n": 3
   },
   {
    "t": "ol",
    "text": "Can I see you work on one? (At a mela, many artisans will show you.)",
    "n": 4
   },
   {
    "t": "ol",
    "text": "Is this craft GI-tagged, and are you an authorised user? See what a GI tag is.",
    "n": 5
   },
   {
    "t": "h",
    "text": "Why handmade costs more"
   },
   {
    "t": "p",
    "text": "A hand-engraved tray or a handloom sari can take days or weeks. When you pay for handmade, you pay for that time and skill, and keep a craft alive. On Pahun every artisan is verified with a visit and sets their own price."
   }
  ]
 },
 {
  "id": "indian-wood-carving",
  "title": "Indian wood carving: temple doors, pillars and home shrines",
  "summary": "India's traditions of carved wood: temple doors and pillars, carved home shrines (mandirs), Chettinad doors, Gujarat's havelis and Saharanpur's workshops, and how to choose a carved mandir.",
  "section": "Craft stories",
  "date": "18 December 2026",
  "craft": "saharanpurwoodcraft",
  "img": "carved-wooden-shrine",
  "alt": "A tall dark carved wooden shrine with a figure of Ganesha, with two children looking at it",
  "credit": "A large carved wooden shrine at a crafts fair. Photo: Pahun team",
  "web": "https://pahun.in/story-indian-wood-carving.html",
  "blocks": [
   {
    "t": "h",
    "text": "Wood that tells stories"
   },
   {
    "t": "p",
    "text": "Long before stone, Indian temples and homes were built and decorated in wood. Wood carvers cut gods, flowers, animals and whole epics into doors, pillars, brackets and ceilings. Today the same skills make carved home shrines, doors, furniture and wall panels."
   },
   {
    "t": "h",
    "text": "Where the traditions live"
   },
   {
    "t": "li",
    "text": "Kerala: temple ceilings and roof brackets with dancing figures and gods, carved in teak and jackwood."
   },
   {
    "t": "li",
    "text": "Chettinad, Tamil Nadu: huge carved teak doors of the Chettiar mansions, with Lakshmi often at the top."
   },
   {
    "t": "li",
    "text": "Gujarat and Rajasthan: haveli facades with carved balconies, brackets and jali screens."
   },
   {
    "t": "li",
    "text": "Himachal Pradesh: wooden temples in the hills, with carved deodar doorways."
   },
   {
    "t": "li",
    "text": "Saharanpur, Uttar Pradesh: workshops making carved furniture, boxes and screens. Read our story on Saharanpur wood carving."
   },
   {
    "t": "img",
    "img": "carved-wooden-pillar",
    "alt": "Close-up of a deeply carved reddish wooden pillar with a figure, tied with red cloth",
    "text": "Deep carving on a wooden pillar. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "Choosing a carved wooden mandir"
   },
   {
    "t": "li",
    "text": "Wood: sheesham and teak are strong and last for generations. Mango wood is lighter and cheaper but softer."
   },
   {
    "t": "li",
    "text": "Size: measure the wall or corner first, and leave space above for a lamp's heat."
   },
   {
    "t": "li",
    "text": "Carving: look for crisp, deep cuts and well-finished backs."
   },
   {
    "t": "li",
    "text": "Joints: a good mandir is joined with wooden joints and screws, not only nails and glue."
   },
   {
    "t": "li",
    "text": "Finish: ask if the polish is food and lamp safe, and whether the wood was seasoned."
   },
   {
    "t": "h",
    "text": "Care"
   },
   {
    "t": "p",
    "text": "Dust with a soft brush, keep diyas on a metal plate, and wax-polish once or twice a year."
   },
   {
    "t": "h",
    "text": "Buy from the carver"
   },
   {
    "t": "p",
    "text": "See Saharanpur wood craft in the Pahun app or explore wood crafts across India on our craft map."
   }
  ]
 },
 {
  "id": "brass-idols",
  "title": "How to choose a handmade brass idol (murti) for your home",
  "summary": "A buying guide to brass and bronze idols: brass vs bronze vs panchaloha vs resin, how to check weight and finish, choosing the right size for a home mandir, and how to clean brass murtis.",
  "section": "Buying guides",
  "date": "18 December 2026",
  "craft": "moradabad",
  "img": "radha-krishna-idol",
  "alt": "A gold-toned figure of Radha and Krishna standing together, Krishna playing the flute",
  "credit": "A Radha Krishna figure in a gold tone. Photo: Pahun team",
  "web": "https://pahun.in/story-brass-idols.html",
  "blocks": [
   {
    "t": "h",
    "text": "What your idol is made of"
   },
   {
    "t": "li",
    "text": "Brass: copper and zinc. Warm gold colour, the most common metal for home idols. Much of India's brassware comes from Moradabad."
   },
   {
    "t": "li",
    "text": "Bronze: copper and tin. Darker, and the metal of South Indian temple icons such as Swamimalai bronzes."
   },
   {
    "t": "li",
    "text": "Panchaloha: a traditional alloy of five metals used for temple idols."
   },
   {
    "t": "li",
    "text": "Resin or polyresin with a gold finish: light and cheap. Fine as decor, but not metal."
   },
   {
    "t": "img",
    "img": "brass-ganesha",
    "alt": "A brass Ganesha wall piece with a sun-ray halo, on white cloth",
    "text": "A brass Ganesha with a sun-ray halo. Photo: Pahun team"
   },
   {
    "t": "h",
    "text": "Five checks before you buy"
   },
   {
    "t": "ol",
    "text": "Weight: solid metal is heavy for its size. A large idol that feels light is resin or hollow thin metal.",
    "n": 1
   },
   {
    "t": "ol",
    "text": "Magnet: brass and bronze are not magnetic. If a magnet sticks, it is plated iron.",
    "n": 2
   },
   {
    "t": "ol",
    "text": "Base: turn it over. Cast metal shows the metal's colour and file marks; resin shows a filled, painted base.",
    "n": 3
   },
   {
    "t": "ol",
    "text": "Details: hand-finished idols have sharp eyes, fingers and jewellery. Mass castings are soft and blurry.",
    "n": 4
   },
   {
    "t": "ol",
    "text": "Sound: tap gently with a fingernail. Metal rings; resin thuds.",
    "n": 5
   },
   {
    "t": "h",
    "text": "Choosing the size"
   },
   {
    "t": "p",
    "text": "Many families follow the custom of keeping idols in the home shrine small, often below the height of a hand, and placing them facing east or west. Measure your mandir and leave space for lamps and flowers."
   },
   {
    "t": "h",
    "text": "Cleaning brass idols"
   },
   {
    "t": "li",
    "text": "Rub with tamarind pulp, or lemon juice and salt, using a soft cloth or old toothbrush."
   },
   {
    "t": "li",
    "text": "Rinse with water, dry completely, and buff with a dry cloth."
   },
   {
    "t": "li",
    "text": "For a quicker clean, a paste of besan (gram flour) with a little water works well."
   },
   {
    "t": "li",
    "text": "Do not polish lacquered idols, only wipe them."
   },
   {
    "t": "h",
    "text": "Buy from the metal artisan"
   },
   {
    "t": "p",
    "text": "See Moradabad brassware in the Pahun app and Swamimalai bronzes. Commission an idol in the size you need, directly from the maker."
   }
  ]
 }
];

export const storyById = (id: string) => STORIES.find((s) => s.id === id);
