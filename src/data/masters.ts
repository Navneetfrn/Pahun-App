/**
 * Famous Indian craft masters: public information only.
 *
 * These people are NOT Pahun artisans or members, and nothing here says they use or endorse
 * Pahun. Each profile is written in our own words from the linked public source (Wikipedia,
 * which cites government award lists and the press). Keep it to facts the source states.
 *
 * Photos come only from Wikimedia Commons under a free licence (CC BY, CC BY-SA, public domain
 * or GODL-India for Government of India photos), cropped to a portrait and credited on screen.
 * Where no freely licensed photo exists, leave `photo` out: the app shows initials instead.
 */
import type { ImageSource } from 'expo-image';

export type MasterPhoto = { src: ImageSource; credit: string; licence: string; source: string };
export type Master = {
  id: string;
  name: string;
  craft: string;
  state: string;
  /** Birth and death years, where the source gives them. */
  years?: string;
  honours: string[];
  bio: string;
  source: { label: string; url: string };
  photo?: MasterPhoto;
};

const wiki = (title: string) => ({ label: 'Wikipedia', url: `https://en.wikipedia.org/wiki/${title}` });
const commons = (file: string) => `https://commons.wikimedia.org/wiki/File:${file}`;
const GODL = 'GODL-India';
const PRES = "President's Secretariat, Govt. of India";

export const MASTERS: Master[] = [
  {
    id: 'jivya-soma-mashe',
    name: 'Jivya Soma Mashe',
    craft: 'Warli painting',
    state: 'Maharashtra',
    years: '1934–2018',
    honours: ['Padma Shri, 2011', 'Shilp Guru, 2002', 'National Award, 1976'],
    bio: 'In the 1970s he began painting Warli art every day rather than only for rituals, and brought it recognition across India and abroad. Born in Dhamangaon village in what is now Palghar district.',
    source: wiki('Jivya_Soma_Mashe'),
    photo: { src: require('../../assets/images/masters/jivya-soma-mashe.jpg'), credit: 'Romain Mounier-Poulat', licence: 'CC BY-SA 4.0', source: commons('Jivya_Soma_Mashe.jpg') },
  },
  {
    id: 'bhuri-bai',
    name: 'Bhuri Bai',
    craft: 'Bhil painting',
    state: 'Madhya Pradesh',
    honours: ['Padma Shri, 2021', 'Shikhar Samman, Govt. of Madhya Pradesh'],
    bio: 'The first artist of the Bhil community to paint on paper, after she was encouraged at Bharat Bhavan in Bhopal. She comes from Pitol village in Jhabua district.',
    source: wiki('Bhuri_Bai'),
    photo: { src: require('../../assets/images/masters/bhuri-bai.jpg'), credit: PRES, licence: GODL, source: commons('Bhuri_Bai_receiving_Padma_Shri_award_(cropped).jpg') },
  },
  {
    id: 'jangarh-singh-shyam',
    name: 'Jangarh Singh Shyam',
    craft: 'Gond painting',
    state: 'Madhya Pradesh',
    years: '1962–2001',
    honours: ['Shikhar Samman, Govt. of Madhya Pradesh, 1986'],
    bio: 'One of the first Gond artists to paint on paper and canvas, starting the style now called Jangarh Kalam. He painted the dome of Bharat Bhavan in Bhopal and showed his work in Paris, Tokyo and New York.',
    source: wiki('Jangarh_Singh_Shyam'),
    photo: { src: require('../../assets/images/masters/jangarh-singh-shyam.jpg'), credit: 'Jimparsons73', licence: 'CC BY-SA 4.0', source: commons('JSS_at_BB.jpeg') },
  },
  {
    id: 'durga-bai-vyam',
    name: 'Durga Bai Vyam',
    craft: 'Gond painting',
    state: 'Madhya Pradesh',
    years: 'born 1973',
    honours: ['Padma Shri, 2022', 'Rani Durgawati Award, 2009'],
    bio: 'A Gond artist in Bhopal whose paintings draw on Gond folklore and mythology. She has illustrated many books, among them The Night Life of Trees, which won a Bologna Ragazzi Award in 2008.',
    source: wiki('Durga_Bai_Vyam'),
    photo: { src: require('../../assets/images/masters/durga-bai-vyam.jpg'), credit: 'Roshnivyam', licence: 'CC BY-SA 4.0', source: commons('Painter_Durga_Bai_Vyam.jpg') },
  },
  {
    id: 'bhajju-shyam',
    name: 'Bhajju Shyam',
    craft: 'Gond painting',
    state: 'Madhya Pradesh',
    years: 'born 1971',
    honours: ['Padma Shri, 2018'],
    bio: 'A Gond-Pardhan artist from Patangarh who began his career at Bharat Bhavan, Bhopal. His book The London Jungle Book (2004) brought Pardhan art to readers around the world.',
    source: wiki('Bhajju_Shyam'),
  },
  {
    id: 'jodhaiya-bai-baiga',
    name: 'Jodhaiya Bai Baiga',
    craft: 'Baiga painting',
    state: 'Madhya Pradesh',
    years: '1938–2024',
    honours: ['Padma Shri, 2023'],
    bio: 'A Baiga artist from Lorha village in Umaria district. She painted on canvas and paper, and also on clay, metal and wood.',
    source: wiki('Jodhaiya_Bai_Baiga'),
  },
  {
    id: 'ganga-devi',
    name: 'Ganga Devi',
    craft: 'Madhubani painting',
    state: 'Bihar',
    years: '1928–1991',
    honours: ['Padma Shri, 1984', 'National Master Craftsman Award'],
    bio: 'A leading Madhubani painter in the kachni (line drawing) style, credited with taking the art to audiences outside India. She painted the Kohbar Ghar mural at the Crafts Museum in Delhi.',
    source: wiki('Ganga_Devi_(painter)'),
  },
  {
    id: 'baua-devi',
    name: 'Baua Devi',
    craft: 'Madhubani painting',
    state: 'Bihar',
    honours: ['Padma Shri, 2017', 'National Award, 1984'],
    bio: 'From Jitwarpur village in Madhubani district. As a teenager she was among the artists who first moved Mithila painting from walls to paper, and she has practised it for about 60 years.',
    source: wiki('Baua_Devi'),
    photo: { src: require('../../assets/images/masters/baua-devi.jpg'), credit: PRES, licence: GODL, source: commons('The_President,_Shri_Pranab_Mukherjee_presenting_the_Padma_Shri_Award_to_Smt._Baoa_Devi,_at_a_Civil_Investiture_Ceremony,_at_Rashtrapati_Bhavan,_in_New_Delhi_on_March_30,_2017.jpg') },
  },
  {
    id: 'mahasundari-devi',
    name: 'Mahasundari Devi',
    craft: 'Madhubani painting',
    state: 'Bihar',
    years: '1922–2013',
    honours: ['Padma Shri, 2011', 'Tulsi Samman, 1995'],
    bio: 'A Madhubani painter whose work was honoured by both the Government of India and the Government of Madhya Pradesh.',
    source: wiki('Mahasundari_Devi'),
    photo: { src: require('../../assets/images/masters/mahasundari-devi.jpg'), credit: 'devi (Wikimedia Commons)', licence: 'CC BY 3.0', source: commons('Devi6.JPG') },
  },
  {
    id: 'godawari-dutta',
    name: 'Godawari Dutta',
    craft: 'Madhubani painting',
    state: 'Bihar',
    years: '1930–2024',
    honours: ['Padma Shri, 2019', 'Shilp Guru, 2006', 'National Award, 1980'],
    bio: 'Born in Bahadurpur, Darbhanga district. She painted in the black-and-white Kayastha style of Mithila art using bamboo sticks, and in 1983 founded a non-profit to promote Madhubani painting.',
    source: wiki('Godawari_Dutta'),
    photo: { src: require('../../assets/images/masters/godawari-dutta.jpg'), credit: PRES, licence: GODL, source: commons('The_President,_Smt._Pratibha_Devisingh_Patil_presenting_the_Shilp_Guru_Award-2006_to_Smt._Godawari_Dutta_for_her_invaluable_contribution_to_Mithila_Painting,_in_New_Delhi_on_December_15,_2008.jpg') },
  },
  {
    id: 'dulari-devi',
    name: 'Dulari Devi',
    craft: 'Madhubani painting',
    state: 'Bihar',
    years: 'born 1968',
    honours: ['Padma Shri, 2021'],
    bio: 'An artist and illustrator working in the Mithila art tradition.',
    source: wiki('Dulari_Devi_(artist)'),
  },
  {
    id: 'shanti-devi-paswan',
    name: 'Shanti Devi Paswan',
    craft: 'Godna painting',
    state: 'Bihar',
    honours: ['Padma Shri, 2024'],
    bio: 'She adapted Godna, a style rooted in tattoo art, into Mithila painting. Her work has been shown in the United States, Japan, Germany and other countries.',
    source: wiki('Shanti_Devi_Paswan'),
  },
  {
    id: 'paresh-rathwa',
    name: 'Paresh Rathwa',
    craft: 'Pithora painting',
    state: 'Gujarat',
    years: 'born 1968',
    honours: ['Padma Shri, 2023'],
    bio: 'A traditional Pithora painter from Chhota Udaipur district.',
    source: wiki('Paresh_Rathwa'),
  },
  {
    id: 'shree-lal-joshi',
    name: 'Shree Lal Joshi',
    craft: 'Phad painting',
    state: 'Rajasthan',
    years: '1931–2018',
    honours: ['National Award'],
    bio: 'Born in Shahpura, Bhilwara district, into a family of traditional Phad painters. He brought new themes and smaller formats to Phad, and also painted fresco-style murals.',
    source: wiki('Shree_Lal_Joshi'),
  },
  {
    id: 'arjun-prajapati',
    name: 'Arjun Prajapati',
    craft: 'Clay sculpture and pottery',
    state: 'Rajasthan',
    years: '1957–2020',
    honours: ['Padma Shri, 2010', 'National Award'],
    bio: 'A Jaipur artist known for pottery and clay sculpture, including his clay "Bani Thani".',
    source: wiki('Arjun_Prajapati'),
    photo: { src: require('../../assets/images/masters/arjun-prajapati.jpg'), credit: 'संजीव कुमार (Sanjeev Kumar)', licence: 'CC BY-SA 4.0', source: commons('Arjun_Prajapati.jpg') },
  },
  {
    id: 'shah-rasheed-ahmed-quadri',
    name: 'Shah Rasheed Ahmed Quadri',
    craft: 'Bidriware',
    state: 'Karnataka',
    years: 'born 1955',
    honours: ['Padma Shri, 2023', 'Rajyotsava Prashasti, 2006'],
    bio: 'A bidriware craftsman from Bidar, known for keeping this roughly 500-year-old metal inlay craft alive.',
    source: wiki('Shah_Rasheed_Ahmed_Quadri'),
  },
  {
    id: 'sudarshan-sahoo',
    name: 'Sudarshan Sahoo',
    craft: 'Stone carving',
    state: 'Odisha',
    years: 'born 1939',
    honours: ['Padma Vibhushan, 2021', 'Shilp Guru, 2003', 'Padma Shri, 1988', 'National Award, 1981'],
    bio: 'A sculptor from Puri. He set up the Sudarshan Crafts Museum in Puri in 1977 and an art and crafts village in Bhubaneswar in 1991.',
    source: wiki('Sudarshan_Sahoo'),
    photo: { src: require('../../assets/images/masters/sudarshan-sahoo.jpg'), credit: PRES, licence: GODL, source: commons('The_President,_Shri_Ram_Nath_Kovind_presenting_the_Padma_Vibhushan_Award_to_Shri_Sudarshan_Sahoo,_at_the_Civil_Investiture_Ceremony-III,_at_Rashtrapati_Bhavan,_in_New_Delhi_on_November_09,_2021.jpg') },
  },
  {
    id: 'raghunath-mohapatra',
    name: 'Raghunath Mohapatra',
    craft: 'Stone sculpture',
    state: 'Odisha',
    years: '1943–2021',
    honours: ['Padma Vibhushan, 2013', 'Padma Bhushan, 2001', 'Padma Shri'],
    bio: 'A sculptor from Puri who learned from his grandfather as a child. His stone statue of the Sun god stands in the Central Hall of Parliament, and he trained thousands of young sculptors.',
    source: wiki('Raghunath_Mohapatra'),
    photo: { src: require('../../assets/images/masters/raghunath-mohapatra.jpg'), credit: 'Krupasindhu Muduli', licence: 'CC BY-SA 4.0', source: commons('Padma_Vibhushan_Raghunath_Mohapatra_(Architect_and_Sculptor)_01.jpg') },
  },
  {
    id: 'kailash-chandra-meher',
    name: 'Kailash Chandra Meher',
    craft: 'Tussar Pattachitra',
    state: 'Odisha',
    years: 'born 1954',
    honours: ['Padma Shri, 2013'],
    bio: 'A painter of traditional Tussar Pattachitra as well as contemporary art.',
    source: wiki('Kailash_Chandra_Meher'),
    photo: { src: require('../../assets/images/masters/kailash-chandra-meher.jpg'), credit: 'Kailash Chandra Meher', licence: 'CC BY-SA 3.0', source: commons('Kailash_Meher.jpg') },
  },
  {
    id: 'chintakindi-mallesham',
    name: 'Chintakindi Mallesham',
    craft: 'Pochampally ikat weaving',
    state: 'Telangana',
    honours: ['Padma Shri, 2017'],
    bio: 'Invented the Lakshmi Asu machine, which cut the time weavers spend preparing yarn for Pochampally saris from about six hours to about ninety minutes.',
    source: wiki('Chintakindi_Mallesham'),
    photo: { src: require('../../assets/images/masters/chintakindi-mallesham.jpg'), credit: PRES, licence: GODL, source: commons('Shri_Chintakindi_Mallesham,_at_Rashtrapati_Bhavan,_in_New_Delhi_on_April_13,_2017_(cropped).jpg') },
  },
  {
    id: 'smriti-rekha-chakma',
    name: 'Smriti Rekha Chakma',
    craft: 'Loin-loom weaving',
    state: 'Tripura',
    years: 'born 1964',
    honours: ['Padma Shri, 2024'],
    bio: 'A Chakma weaver who uses vegetable-dyed cotton in traditional designs. She founded Ujeia Jadha to train rural and tribal women in weaving.',
    source: wiki('Smriti_Rekha_Chakma'),
  },
  {
    id: 'kamaladevi-chattopadhyay',
    name: 'Kamaladevi Chattopadhyay',
    craft: 'Champion of crafts and handloom',
    state: 'India',
    years: '1903–1988',
    honours: ['Padma Vibhushan, 1987', 'Padma Bhushan, 1955'],
    bio: 'A social reformer who worked to revive Indian handicrafts and handlooms after independence, to raise the earnings of women and craft communities. She is remembered as Hatkargha Maa for her work for weavers.',
    source: wiki('Kamaladevi_Chattopadhyay'),
  },
];

/** Shown wherever the list appears. Keep it plain: who they are to us, and who they are not. */
export const MASTERS_NOTE =
  'Public information about celebrated Indian craftspeople, shared to honour their work. They are not Pahun members and do not endorse Pahun.';
