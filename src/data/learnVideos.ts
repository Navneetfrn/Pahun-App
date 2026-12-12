/**
 * Free craft videos on YouTube, shown in Learn until artisans post their own classes.
 * Pahun only links out: tapping a card opens the video on YouTube (a new tab on the web).
 * Every link was checked as public and playable on 12 Dec 2026. Channels are government
 * (Doordarshan, Ministry of Textiles, PIB, Sansad TV), design schools (Dsource) or
 * craft platforms where master artisans teach (MeMeraki).
 *
 * kind: 'how' = learn to make it yourself, 'doc' = documentary / how artisans make it.
 */
export type LearnVideo = {
  id: string; // YouTube video id
  craft: string;
  state: string;
  channel: string;
  mins: number;
  kind: 'how' | 'doc';
};

export const FEATURED_VIDEO = 'tVWf6fF0boI';

export const LEARN_VIDEOS: LearnVideo[] = [
  // Bihar
  { id: 'tVWf6fF0boI', craft: 'Madhubani painting with Manoj Kumar Choudhary', state: 'Bihar', channel: 'Doordarshan National', mins: 24, kind: 'doc' },
  { id: '7Eb5VO4GQUQ', craft: 'Madhubani painting for beginners', state: 'Bihar', channel: 'MeMeraki', mins: 4, kind: 'how' },
  { id: 'XO7KPnENbf4', craft: 'Madhubani: art from a sacred land', state: 'Bihar', channel: 'Sarmaya Arts Foundation', mins: 11, kind: 'doc' },
  { id: '8LJRgXZEhQk', craft: 'Sikki grass craft', state: 'Bihar', channel: 'Doordarshan National', mins: 25, kind: 'doc' },
  { id: 'qeBlXNP5i60', craft: 'Tussar silk of Bhagalpur', state: 'Bihar', channel: 'Ministry of Textiles', mins: 16, kind: 'doc' },
  // Maharashtra
  { id: 'xRSGQuttSEI', craft: 'Warli art step by step', state: 'Maharashtra', channel: 'Painting Vlogs with Trivenika', mins: 13, kind: 'how' },
  { id: 'IYzu_UOLdEw', craft: 'Warli art', state: 'Maharashtra', channel: 'Doordarshan National', mins: 25, kind: 'doc' },
  // Madhya Pradesh
  { id: 'VqqUqzIOOvs', craft: 'Gond art with Venkat Raman Singh Shyam', state: 'Madhya Pradesh', channel: 'MeMeraki', mins: 13, kind: 'how' },
  { id: '098AQXbWELY', craft: 'Maheshwari sarees', state: 'Madhya Pradesh', channel: 'Ministry of Textiles', mins: 18, kind: 'doc' },
  // Odisha
  { id: 'iQZ2K72Q1Ws', craft: 'Odisha Pattachitra painting', state: 'Odisha', channel: 'MeMeraki', mins: 14, kind: 'how' },
  { id: 'irZjbeg4N-k', craft: 'Dhokra metal casting, Dhenkanal', state: 'Odisha', channel: 'Dsource (IIT Bombay)', mins: 7, kind: 'doc' },
  // West Bengal
  { id: '_70sO1RJhcc', craft: 'Kalighat painting for beginners', state: 'West Bengal', channel: 'MeMeraki', mins: 14, kind: 'how' },
  { id: 'UXyvGSUZEvE', craft: 'Natural colours for Bengal Pattachitra', state: 'West Bengal', channel: 'MeMeraki', mins: 15, kind: 'how' },
  { id: 'yot6WYMVAhQ', craft: 'Kantha stitch embroidery', state: 'West Bengal', channel: 'Purple Initiatives', mins: 10, kind: 'how' },
  // Andhra Pradesh
  { id: 'wtswzRaANRM', craft: 'Kalamkari with Siva Reddy', state: 'Andhra Pradesh', channel: 'MeMeraki', mins: 9, kind: 'how' },
  { id: 'aiRIwb_Ma5E', craft: 'Kalamkari: the art that speaks', state: 'Andhra Pradesh', channel: 'Chai Bisket', mins: 17, kind: 'doc' },
  { id: 'GakjMS_XQm8', craft: 'Kondapalli toys', state: 'Andhra Pradesh', channel: 'Peepul Tree', mins: 2, kind: 'doc' },
  // Telangana
  { id: '7O2diYrQEco', craft: 'Pochampally Ikat', state: 'Telangana', channel: 'Ministry of Textiles', mins: 16, kind: 'doc' },
  { id: 'SPQeDlKYooE', craft: 'Cheriyal scroll painting', state: 'Telangana', channel: 'Dsource (IIT Bombay)', mins: 11, kind: 'doc' },
  // Tamil Nadu
  { id: 'a5nRWog7OxA', craft: 'Tanjore painting for beginners', state: 'Tamil Nadu', channel: 'MeMeraki', mins: 26, kind: 'how' },
  { id: 'agruu0qNn9E', craft: 'Making a Kanchipuram silk saree', state: 'Tamil Nadu', channel: 'Project LooM', mins: 8, kind: 'doc' },
  // Karnataka
  { id: '9oEyMRFt1mM', craft: 'Bidri craft of Bidar', state: 'Karnataka', channel: 'Ministry of Textiles', mins: 17, kind: 'doc' },
  { id: '7SM38YUcem0', craft: 'Channapatna toys', state: 'Karnataka', channel: 'The News Minute', mins: 6, kind: 'doc' },
  // Gujarat
  { id: 'U-rut4HufwI', craft: 'Lippan mirror art for beginners', state: 'Gujarat', channel: 'Tiktik Craft', mins: 10, kind: 'how' },
  { id: 'EYrP0o2fiSc', craft: 'Mata ni Pachedi with Roshan Chitara', state: 'Gujarat', channel: 'Doordarshan National', mins: 24, kind: 'doc' },
  { id: 'a5XpjPOxutg', craft: 'Kutch embroidery', state: 'Gujarat', channel: 'Ministry of Textiles', mins: 18, kind: 'doc' },
  { id: 'gLnzNHNDmUs', craft: 'Tangaliya shawls', state: 'Gujarat', channel: 'Ministry of Textiles', mins: 16, kind: 'doc' },
  { id: 'Woup2yPwO5E', craft: 'Bandhani tie-dye, Kutch', state: 'Gujarat', channel: 'Dsource (IIT Bombay)', mins: 11, kind: 'doc' },
  { id: 'EuKt8U2xU8E', craft: 'Ajrakh block printing, Kutch', state: 'Gujarat', channel: 'Rods Cones Hammers', mins: 22, kind: 'doc' },
  { id: '0fERfcdcLzo', craft: 'Rogan art of Nirona', state: 'Gujarat', channel: 'Sansad TV', mins: 3, kind: 'doc' },
  // Rajasthan
  { id: 'sJkd5PII0JA', craft: 'Miniature painting with Padma Shri J. P. Lakhiwal', state: 'Rajasthan', channel: 'Doordarshan National', mins: 27, kind: 'doc' },
  { id: '02T5tvcOGys', craft: 'Kavad storytelling boxes', state: 'Rajasthan', channel: 'Doordarshan National', mins: 20, kind: 'doc' },
  { id: 'oKyGvH9O2XM', craft: 'Bone inlay furniture', state: 'Rajasthan', channel: 'Doordarshan National', mins: 24, kind: 'doc' },
  { id: 'RgdhrafoEQU', craft: 'Jaipur blue pottery', state: 'Rajasthan', channel: 'Peepul Tree', mins: 3, kind: 'doc' },
  { id: 'DomJbn324dE', craft: 'Pichwai painting explained', state: 'Rajasthan', channel: 'MeMeraki', mins: 6, kind: 'doc' },
  // Uttar Pradesh
  { id: '4AD2k7cn9LY', craft: 'Chikankari of Lucknow', state: 'Uttar Pradesh', channel: 'Ministry of Textiles', mins: 18, kind: 'doc' },
  { id: 'qePrUqWiWd8', craft: 'Black pottery with Angad Prajapati', state: 'Uttar Pradesh', channel: 'Doordarshan National', mins: 21, kind: 'doc' },
  { id: '3wwZ8nGPOgY', craft: 'Durries of Mirzapur', state: 'Uttar Pradesh', channel: 'Ministry of Textiles', mins: 18, kind: 'doc' },
  { id: 'xdRlfWOMtcQ', craft: 'Woodcraft of Saharanpur', state: 'Uttar Pradesh', channel: 'Ministry of Textiles', mins: 16, kind: 'doc' },
  // Punjab
  { id: 'BZvX0TlP7OM', craft: 'Phulkari embroidery stitch', state: 'Punjab', channel: 'Knotty Tutorial', mins: 5, kind: 'how' },
  // Jammu & Kashmir
  { id: '57qVGlbfkLQ', craft: 'Pashmina of Kashmir', state: 'Jammu & Kashmir', channel: 'Ministry of Textiles', mins: 16, kind: 'doc' },
  { id: 'grCCO_hUelk', craft: 'Papier-mâché of Kashmir', state: 'Jammu & Kashmir', channel: 'Ministry of Textiles', mins: 16, kind: 'doc' },
  // Himachal Pradesh
  { id: 'ZjqwzF19IJE', craft: 'Weaving Kullu shawls', state: 'Himachal Pradesh', channel: 'PIB India', mins: 8, kind: 'doc' },
  // Assam
  { id: 'DdAUQAgBQpc', craft: 'Muga silk', state: 'Assam', channel: 'Ministry of Textiles', mins: 15, kind: 'doc' },
  // Manipur
  { id: 'fLEBjOEZfhA', craft: 'Longpi black stone pottery', state: 'Manipur', channel: 'Doordarshan Manipur', mins: 27, kind: 'doc' },
];

export const youtubeUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;
/** 16:9 thumbnail with no black bars. */
export const youtubeThumb = (id: string, big = false) => ({ uri: `https://i.ytimg.com/vi/${id}/${big ? 'maxresdefault' : 'mqdefault'}.jpg` });
