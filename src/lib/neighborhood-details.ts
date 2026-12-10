// The practical details for each neighborhood page: schools, getting
// around, fees, risks and who should think twice. Shown in "The details"
// table and reused by the FAQ.
//
// Schools name the districts (and the main high school where one clearly
// serves most of the area). Never add ratings or anything about who lives
// somewhere. Schools are assigned by address, so the page always says to
// confirm with the district.

import type { Neighborhood, Region } from "@/lib/neighborhoods";

export type NeighborhoodDetails = {
  schools: string;
  gettingAround: string;
  fees?: string; // HOA and Mello-Roos notes; falls back to a general line
  headsUp: string;
  thinkTwice: string;
  weather?: string; // falls back to the region's weather
};

// Hand written trade off bullets where splitting the sentence reads badly.
const TRADEOFF_BULLETS: Record<string, string[]> = {
  oceanside: ["A long drive to downtown San Diego", "The feel changes block to block, so the street matters"],
  "del-mar": ["Among the most expensive places in the county", "Very limited inventory", "Busy summers"],
  "carmel-valley": ["Suburban and car dependent", "HOAs and Mello Roos taxes are common, so check those costs"],
  "4s-ranch": ["Car dependent", "Far from the beach", "HOA and Mello Roos costs are common"],
  "pacific-beach": ["Busy and loud near Garnet and the beach, especially on summer weekends", "Parking is tough"],
  "point-loma": ["Older housing stock", "Only one or two roads in and out of the peninsula"],
  eastlake: ["Far from the beach and downtown", "Mello Roos and HOA costs are common"],
  "rancho-bernardo": ["Car dependent and far from the beach", "Some neighborhoods are older and quiet"],
  "mission-valley": ["Almost everything is a condo with HOA dues", "Heavy traffic on the 8", "Parts of the valley floor sit in the river's flood zone"],
  tierrasanta: ["Car dependent and far from the beach", "Fire risk on canyon edges", "Parts were a WWII training ground, so read the disclosures"],
  "mira-mesa": ["Jets from MCAS Miramar are part of life", "Heavy traffic on Mira Mesa Boulevard", "Mostly older homes, and you'll drive for most things"],
  "torrey-hills": ["No real town center", "The 5 and 805 merge is one of the busiest in the county", "Mello Roos and HOA fees are common"],
  "national-city": ["Noise and truck traffic near the freeways and the bayfront industry", "The feel changes a lot block to block"],
  "otay-ranch": ["Car dependent and far from the beach", "Mello Roos and HOA costs on most homes", "A slow commute north at rush hour"],
  "rancho-penasquitos": ["Car dependent and far from the beach", "Fire risk on canyon edges", "Most homes are 40 or more years old"],
  "del-cerro": ["Car dependent", "Hillside homes can sit in fire hazard zones", "Streets near SDSU see students and game day traffic"],
  "san-carlos": ["Car dependent and far from the beach", "Homes near the open space can sit in fire hazard zones", "Summers run warmer than the coast"],
  "allied-gardens": ["Older homes often need updates", "Heavy traffic on Mission Gorge Road", "A drive to the beach"],
  "normal-heights": ["Older homes need careful inspections", "Parking is tight near Adams Avenue", "Homes near the 805 and 15 hear the freeway"],
  "spring-valley": ["The feel changes a lot street to street", "Hot summers", "A long drive to the beach"],
  "lemon-grove": ["A small downtown with few restaurants", "Summers run warm", "The feel changes block to block"],
  "rancho-san-diego": ["Car dependent and far from the coast", "Hot summers", "Fire risk near open space"],
};

export function tradeoffBullets(n: Neighborhood): string[] {
  return TRADEOFF_BULLETS[n.slug] ?? toBullets(n.tradeoffs);
}

export const REGION_WEATHER: Record<Region, string> = {
  "Coastal North County":
    "Mild all year. Expect gray mornings in May and June, and the warmest, clearest days in September and October.",
  "Inland North County":
    "Warmer and sunnier than the coast. Summer afternoons often reach the 90s, and winter nights get cool.",
  "Central Coast":
    "Mild all year, with marine layer mornings in May and June. Summer weekends bring crowds to the beaches.",
  "Urban Core":
    "Mild all year, a few degrees warmer than the beach and usually clearer in early summer.",
  "South Bay & Coronado":
    "Mild all year, with marine layer mornings in late spring. Inland parts run warmer in summer.",
  "East County":
    "Hot, dry summers that often pass 95, and cool winter nights. Santa Ana winds in fall.",
  Backcountry:
    "Real seasons: hot summers, cold nights, and frost in winter. Santa Ana winds in fall raise the fire risk.",
};

const DEFAULT_FEES =
  "Condos and townhomes have monthly HOA dues. Ask about dues, reserves and any special assessments early.";

const RURAL_FEES =
  "Most homes have no HOA. Ask about well, septic and shared road maintenance agreements, which can carry their own costs.";

const MELLO_ROOS =
  "Many newer neighborhoods carry Mello-Roos taxes on top of property tax, plus HOA dues. Ask for the total yearly tax bill on any home you look at.";

export const NEIGHBORHOOD_DETAILS: Record<string, NeighborhoodDetails> = {
  // Coastal North County
  oceanside: {
    schools: "Oceanside Unified for most of the city (Oceanside High, El Camino High). Some eastern areas are in Vista Unified.",
    gettingAround: "A car for most things. The Coaster runs south to downtown San Diego, the Sprinter runs inland to Escondido, and Amtrak stops downtown.",
    headsUp: "Conditions change a lot block to block, so look at the specific street. Homes near the harbor and San Luis Rey River can sit in flood zones.",
    thinkTwice: "You need to commute to downtown San Diego every day.",
  },
  carlsbad: {
    schools: "Carlsbad Unified for most of the city (Carlsbad High, Sage Creek High). Parts of La Costa are in San Dieguito Union or San Marcos Unified.",
    gettingAround: "Walk around the Village, a car for the rest. The Coaster stops at Carlsbad Village and Poinsettia.",
    fees: "Most master planned areas like La Costa, Aviara and Bressi Ranch have HOA dues, and some newer ones carry Mello-Roos taxes.",
    headsUp: "The inland half is newer and more uniform than the Village. Some canyon edge homes sit in high fire hazard zones.",
    thinkTwice: "You want an older, eclectic neighborhood feel at a lower price.",
  },
  leucadia: {
    schools: "Encinitas Union for kindergarten to 6th grade, then San Dieguito Union for middle and high school (San Dieguito Academy or La Costa Canyon High).",
    gettingAround: "Walk or bike along Highway 101, a car for the rest. The Encinitas Coaster station is a short ride south.",
    headsUp: "The train runs right through town and sounds its horn at crossings. Some homes on the coast sit above eroding bluffs.",
    thinkTwice: "You need newer construction or a big lot near the beach.",
  },
  encinitas: {
    schools: "Encinitas Union for kindergarten to 6th grade, then San Dieguito Union for middle and high school (San Dieguito Academy or La Costa Canyon High).",
    gettingAround: "Walk or bike downtown and along 101. The Coaster stops downtown, and the 5 is close for everything else.",
    headsUp: "Coastal inventory is thin and competitive. Some homes near the water sit above eroding bluffs, and the train runs through downtown.",
    thinkTwice: "You want space and a newer house without paying a coastal premium.",
  },
  cardiff: {
    schools: "Cardiff School District for kindergarten to 6th grade, then San Dieguito Union for middle and high school.",
    gettingAround: "Walk to the beach and the restaurant row on the coast, a car for most errands. The Encinitas and Solana Beach Coaster stations are close.",
    headsUp: "Very few homes come up for sale. Highway 101 along the beach gets busy on summer weekends.",
    thinkTwice: "You want nightlife or a big lot near the sand.",
  },
  "solana-beach": {
    schools: "Solana Beach School District for kindergarten to 6th grade, then San Dieguito Union (Earl Warren Middle, Torrey Pines High).",
    gettingAround: "Walk the Cedros Design District and to the beach. The Solana Beach station has the Coaster and Amtrak.",
    headsUp: "Several beachfront homes sit on bluffs with seawall and erosion issues. Ask about the bluff and any city permits.",
    thinkTwice: "You want lots of homes to choose from or a lower price point.",
  },
  "del-mar": {
    schools: "Del Mar Union for kindergarten to 6th grade, then San Dieguito Union (Carmel Valley Middle, Torrey Pines High).",
    gettingAround: "Walk the village and the beach. The Solana Beach train station is next door, and the 5 is a few minutes away.",
    headsUp: "Summer race season and the fair bring big crowds and traffic. Bluff erosion along the tracks is a long running issue, and the river valley floods in big storms.",
    thinkTwice: "You want quiet summers or a lower entry price.",
  },
  "rancho-santa-fe": {
    schools: "Rancho Santa Fe School District (R. Roger Rowe, kindergarten to 8th grade), then San Dieguito Union for high school.",
    gettingAround: "A car for everything. The village has a few shops and restaurants.",
    fees: "The Covenant has its own association with design review rules. Many gated communities add their own HOA dues.",
    headsUp: "Much of the area is in a very high fire hazard zone, so get insurance quotes early. Design rules can limit what you build or change.",
    thinkTwice: "You want to walk anywhere or live near the beach.",
  },
  // Inland North County
  "carmel-valley": {
    schools: "Del Mar Union and Solana Beach School District for elementary, then San Dieguito Union (Carmel Valley and Pacific Trails Middle, Torrey Pines High, Canyon Crest Academy).",
    gettingAround: "A car for most things. One Paseo and Del Mar Highlands are walkable from nearby homes, and the 5 and 56 are close. Without traffic it's about 10 to 15 minutes to Sorrento Valley and UTC, 10 to the Del Mar beaches, and 25 to downtown or the airport.",
    fees: MELLO_ROOS,
    headsUp: "Much of the housing is newer and similar in style. Some canyon edge homes sit in high fire hazard zones.",
    thinkTwice: "You want an older, character neighborhood or no Mello-Roos.",
  },
  "4s-ranch": {
    schools: "Poway Unified (Del Norte High for most of the area).",
    gettingAround: "A car for most things, though the town center has shops and restaurants within walking distance of many homes.",
    fees: MELLO_ROOS,
    headsUp: "Newer homes and planned streets throughout. Edges near open space sit in fire hazard zones.",
    thinkTwice: "You want to be near the beach or in an older neighborhood.",
  },
  "san-marcos": {
    schools: "San Marcos Unified (San Marcos High, Mission Hills High).",
    gettingAround: "A car for most things. The Sprinter connects to Oceanside and Escondido, and Highway 78 runs through the middle.",
    fees: "Newer areas like San Elijo Hills carry Mello-Roos taxes and HOA dues. Ask for the full yearly tax bill.",
    headsUp: "Highway 78 traffic is heavy at rush hour. Hillside neighborhoods sit in fire hazard zones.",
    thinkTwice: "You want a beach town feel.",
  },
  escondido: {
    schools: "Escondido Union for kindergarten to 8th grade, then Escondido Union High School District (Escondido High, Orange Glen, San Pasqual).",
    gettingAround: "A car for most things. Grand Avenue downtown is walkable, and the Sprinter and Escondido Transit Center connect to the coast.",
    headsUp: "Hot summers. Areas on the edges and in the hills sit in fire hazard zones, so get insurance quotes early.",
    thinkTwice: "You want ocean breezes or a short drive to the beach.",
  },
  // Central Coast
  "la-jolla": {
    schools: "San Diego Unified (La Jolla High for most of the area).",
    gettingAround: "Walk the Village and the coast, a car for most things. The trolley stops at UC San Diego and UTC.",
    headsUp: "Parking and traffic around the Village and the Cove are tough in summer. Some hillside streets are narrow and steep.",
    thinkTwice: "You want a lower entry price or an easy drive in and out on summer weekends.",
  },
  "pacific-beach": {
    schools: "San Diego Unified (Mission Bay High for most of the area).",
    gettingAround: "Walk and bike everywhere near Garnet Avenue, the boardwalk and the bay. A car for leaving the area.",
    headsUp: "Garnet Avenue is loud on weekend nights, and parking near the beach is hard. Lots of short term rentals near the water.",
    thinkTwice: "You want quiet nights close to the beach.",
  },
  "mission-beach": {
    schools: "San Diego Unified (Mission Bay High).",
    gettingAround: "Walk and bike the boardwalk and the bay. Parking is very limited, especially in summer.",
    headsUp: "Low lying and right on the water, so check flood zones and insurance. Summer crowds and short term rentals are heavy.",
    thinkTwice: "You want privacy, a yard or easy parking.",
  },
  "point-loma": {
    schools: "San Diego Unified (Point Loma High).",
    gettingAround: "A car for most things. Liberty Station, Shelter Island and the village spots are walkable from nearby homes.",
    headsUp: "Parts of Point Loma sit under the airport flight path, so listen for plane noise before you buy.",
    thinkTwice: "Plane noise would bother you, or you want to walk to a lot of restaurants.",
  },
  "ocean-beach": {
    schools: "San Diego Unified (Point Loma High).",
    gettingAround: "Walk and bike around Newport Avenue, the pier and Dog Beach. A car for leaving the area.",
    headsUp: "Planes from the airport pass overhead. Homes are often older and small, and parking near the beach is tight.",
    thinkTwice: "You want newer construction or a quiet, polished feel.",
  },
  "university-city": {
    schools: "San Diego Unified (Standley Middle, University City High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "The Blue Line trolley runs from UTC and UCSD to downtown, and the 5 and 805 are close. Without traffic it's about 5 minutes to Sorrento Valley, 10 to the La Jolla beaches, and 15 to downtown or the airport.",
    fees: DEFAULT_FEES,
    headsUp: "Construction and traffic around Westfield UTC and Genesee are constant. Some neighborhoods sit under the Miramar flight paths, so listen for jets before you buy.",
    thinkTwice: "You want a beach town feel or older character homes.",
  },
  "clairemont": {
    schools: "San Diego Unified. Clairemont High and Madison High serve much of the area, and schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things. The Blue Line trolley stops along Morena Boulevard, and the 5 and 52 are close. Without traffic it's about 10 minutes to Mission Bay and PB, 15 to UTC, and 15 to downtown or the airport.",
    fees: DEFAULT_FEES,
    headsUp: "Most homes are 60 or more years old, so plan for inspections and updates. Some neighborhoods sit under the Miramar flight paths, and canyon edge homes can sit in fire hazard zones.",
    thinkTwice: "You want new construction or a walkable downtown.",
  },
  // Urban Core
  "little-italy": {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk almost everywhere. The trolley and Coaster stop at the County Center and Santa Fe Depot, and the airport is minutes away.",
    fees: "Nearly everything is a condo with monthly HOA dues, and high rise dues can be high. Ask what's included and how healthy the reserves are.",
    headsUp: "Planes pass low overhead on approach to the airport. Weekend nights and the Saturday market bring crowds.",
    thinkTwice: "You want a yard or a single family house.",
  },
  "north-park": {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk and bike around 30th Street and University Avenue. Buses run often, and a car helps for the beach.",
    headsUp: "Street parking can be hard near the main corridors, and weekend nights get loud near the bars.",
    thinkTwice: "You want a big lot or a quiet street near the beach.",
  },
  "south-park": {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk to the 30th and Fern restaurants and Balboa Park, a car or bike for the rest.",
    headsUp: "Older homes, so plan for inspections on wiring, plumbing and foundations.",
    thinkTwice: "You want new construction or a big yard.",
  },
  "downtown": {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk almost everywhere. The trolley and Coaster stop downtown, and the airport is about 5 minutes away. Without traffic it's about 15 minutes to the beaches.",
    fees: "Nearly everything is a condo with monthly HOA dues, and high rise dues can be high. Ask what's included and how healthy the reserves are.",
    headsUp: "Padres games, concerts and conventions bring crowds and noise. Homelessness is visible in parts of the East Village, and some blocks feel very different from others.",
    thinkTwice: "You want a yard, quiet nights or a single family house.",
  },
  "golden-hill": {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk to 25th Street and Balboa Park, a car or bike for the rest. Without traffic it's about 5 minutes to downtown, 10 to the airport, and 15 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "The feel changes block to block, so walk the street before you buy. Older homes need inspections on wiring, plumbing and foundations.",
    thinkTwice: "You want a polished, quiet neighborhood with no rough edges.",
  },
  hillcrest: {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk almost everywhere, with frequent buses and Balboa Park next door. A car helps for the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Busy streets and limited parking, and most homes for sale are condos.",
    thinkTwice: "You want a single family house with a yard.",
  },
  kensington: {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk to the Adams Avenue shops in the village, a car for most things. The 8 and 15 are close.",
    headsUp: "Very few homes come up for sale, and the Spanish style houses are older, so plan for inspections.",
    thinkTwice: "You want to walk to the beach.",
  },
  "mission-hills": {
    schools: "San Diego Unified. The district also offers school choice and magnet programs across the city.",
    gettingAround: "Walk to the shops on Washington Street and Goldfinch, and Hillcrest is next door. A car for most things.",
    headsUp: "Parts of the neighborhood sit under the airport approach, so listen for plane noise. Many homes are historic and older.",
    thinkTwice: "Plane noise would bother you, or you want a newer house.",
  },
  // South Bay & Coronado
  coronado: {
    schools: "Coronado Unified (Coronado High).",
    gettingAround: "Walk and bike almost everywhere on the island. The ferry runs to downtown, and the bridge is the main way off.",
    headsUp: "Bridge traffic at rush hour, Navy jets from North Island, and sometimes beach closures from Tijuana River runoff on the south end.",
    thinkTwice: "You commute off the island every day at rush hour.",
  },
  "imperial-beach": {
    schools: "South Bay Union for kindergarten to 6th grade, then Sweetwater Union High School District (Mar Vista High).",
    gettingAround: "Walk and bike near the pier and Seacoast Drive, a car for most things. The trolley is a short drive inland.",
    headsUp: "Tijuana River sewage often closes the beaches, sometimes for long stretches. Check current water quality and recent closure history before you buy.",
    thinkTwice: "Swimming and surfing at your own beach every day is the main reason you'd move.",
  },
  "chula-vista": {
    schools: "Chula Vista Elementary School District for kindergarten to 6th grade, then Sweetwater Union High School District.",
    gettingAround: "A car for most things. The trolley runs through western Chula Vista to downtown San Diego.",
    fees: "Newer eastern areas like Otay Ranch carry Mello-Roos taxes and HOA dues. Ask for the full yearly tax bill.",
    headsUp: "Western Chula Vista is older and more urban, the east is newer and planned. They feel like different places.",
    thinkTwice: "You need to commute to North County.",
  },
  eastlake: {
    schools: "Chula Vista Elementary School District, then Sweetwater Union High School District (Eastlake High, Olympian High).",
    gettingAround: "A car for most things. The 125 toll road and the 805 are close.",
    fees: MELLO_ROOS,
    headsUp: "Hotter than the coast in summer. Most homes are newer and similar in style.",
    thinkTwice: "You want to be close to the beach or downtown.",
  },
  bonita: {
    schools: "Chula Vista Elementary School District, then Sweetwater Union High School District (Bonita Vista High).",
    gettingAround: "A car for everything. The 805 and 54 are close.",
    headsUp: "Some properties are semi rural with horses. Homes near the Sweetwater River can sit in flood zones.",
    thinkTwice: "You want to walk to shops and restaurants.",
  },
  // East County
  "la-mesa": {
    schools: "La Mesa Spring Valley for kindergarten to 8th grade, then Grossmont Union High School District (Helix Charter, Grossmont High).",
    gettingAround: "Walk La Mesa Village, take the trolley downtown, and drive for the rest.",
    headsUp: "Warmer than the coast in summer. Some hillside homes sit in fire hazard zones.",
    thinkTwice: "You want ocean breezes.",
  },
  "el-cajon": {
    schools: "Cajon Valley Union for kindergarten to 8th grade, then Grossmont Union High School District.",
    gettingAround: "A car for most things. The trolley runs from the El Cajon Transit Center to downtown.",
    headsUp: "Hot summers. Conditions vary a lot from one area to the next, so look at the specific street.",
    thinkTwice: "You want to be near the beach.",
  },
  santee: {
    schools: "Santee School District for kindergarten to 8th grade, then Grossmont Union High School District (Santana High, West Hills High).",
    gettingAround: "A car for most things. The trolley ends at Santee Town Center, and the 52 heads west.",
    fees: "Newer neighborhoods may carry Mello-Roos taxes and HOA dues. Ask for the full yearly tax bill.",
    headsUp: "Hot summers. Homes near open space and the river sit in fire hazard zones, so get insurance quotes early.",
    thinkTwice: "You want ocean breezes or a walkable downtown.",
  },
  lakeside: {
    fees: RURAL_FEES,
    schools: "Lakeside Union for kindergarten to 8th grade, then Grossmont Union High School District (El Capitan High).",
    gettingAround: "A car for everything.",
    headsUp: "Hot summers and real fire risk. Insurance can be expensive or hard to get for some properties.",
    thinkTwice: "You want shops, restaurants or the beach close by.",
  },
  alpine: {
    fees: RURAL_FEES,
    schools: "Alpine Union for kindergarten to 8th grade, then Grossmont Union High School District.",
    gettingAround: "A car for everything. Interstate 8 is the main route to the city.",
    headsUp: "Much of Alpine is in a very high fire hazard zone. Insurance can be expensive or hard to get, so get quotes before you commit.",
    thinkTwice: "You want a short commute or the beach nearby.",
  },
  // Coastal and Inland North County, added later
  olivenhain: {
    schools: "Encinitas Union for kindergarten to 6th grade, then San Dieguito Union for middle and high school (La Costa Canyon High).",
    gettingAround: "A car for everything. Downtown Encinitas is about 10 minutes away.",
    headsUp: "Much of the area sits in a high fire hazard zone with narrow roads, so get insurance quotes early. Some lots run on septic.",
    thinkTwice: "You want to walk to the beach or to restaurants.",
  },
  vista: {
    schools: "Vista Unified (Vista High, Rancho Buena Vista High).",
    gettingAround: "A car for most things. The Sprinter runs through town, and the 78 connects to the coast.",
    headsUp: "Warmer than the coast in summer, and Highway 78 traffic is heavy at rush hour. Hillside areas sit in fire hazard zones.",
    thinkTwice: "You want a beach town feel.",
  },
  fallbrook: {
    fees: RURAL_FEES,
    schools: "Fallbrook Union Elementary for kindergarten to 8th grade, then Fallbrook Union High School District (Fallbrook High).",
    gettingAround: "A car for everything. Main Avenue downtown is walkable, and the 15 is the main route south.",
    headsUp: "Fire risk is real, and some properties run on wells or septic. Fallbrook has no hospital of its own.",
    thinkTwice: "You need a short commute to San Diego.",
  },
  "valley-center": {
    fees: RURAL_FEES,
    schools: "Valley Center Pauma Unified (Valley Center High).",
    gettingAround: "A car for everything.",
    headsUp: "Rural roads, fire risk and properties on wells or septic. Insurance can be hard to get for some homes.",
    thinkTwice: "You want shops and restaurants close by.",
  },
  "rancho-bernardo": {
    schools: "Poway Unified (Rancho Bernardo High for most of the area).",
    gettingAround: "A car for most things. The 15 runs through the middle, with express lanes to the south.",
    fees: "Many neighborhoods have HOA dues, and some include golf or community center access.",
    headsUp: "Parts of Rancho Bernardo burned in 2007, so check the fire hazard zone and insurance for any address.",
    thinkTwice: "You want to be near the beach or a busy nightlife scene.",
  },
  poway: {
    schools: "Poway Unified (Poway High).",
    gettingAround: "A car for everything.",
    headsUp: "Many neighborhoods border open space and sit in fire hazard zones, so get insurance quotes early.",
    thinkTwice: "You want to walk to restaurants or live near the beach.",
  },
  "scripps-ranch": {
    schools: "San Diego Unified (Marshall Middle, Scripps Ranch High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 15 right there. Without traffic it's about 10 minutes to Poway, 15 to Sorrento Valley and UTC, and 25 to downtown or the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Much of the community sits in very high fire hazard zones, and the 2003 Cedar Fire burned hundreds of homes here. Get insurance quotes early. Some areas hear jets from Miramar.",
    thinkTwice: "You want to be near the beach or want nightlife.",
  },
  // Added Dec 9 2026: central San Diego and the rest of the South Bay
  "mission-valley": {
    schools: "San Diego Unified. Schools are assigned by address, and the district also offers school choice and magnet programs, so confirm with the district.",
    gettingAround: "The Green Line trolley runs the length of the valley to downtown and Santee, and the 8, 163, 805 and 15 all meet here. Without traffic it's about 10 minutes to downtown, the airport or Ocean Beach.",
    fees: "Most homes are condos with monthly HOA dues, and newer buildings can be on the higher side. Ask what's included and how healthy the reserves are.",
    headsUp: "Parts of the valley floor sit in the San Diego River flood zone, so check the flood map and insurance for any home. Game days at Snapdragon Stadium bring crowds and traffic.",
    thinkTwice: "You want a single family house with a yard or a beach town feel.",
  },
  tierrasanta: {
    schools: "San Diego Unified (De Portola Middle, Serra High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 15 and the 52 close by. Without traffic it's about 10 minutes to Mission Valley, 20 to downtown, and 25 to the beach.",
    fees: "Many homes and townhomes are in HOAs, so ask about dues and what they cover.",
    headsUp: "Canyon edge homes can sit in fire hazard zones, so get insurance quotes early. Parts of Tierrasanta were Camp Elliott, a WWII training area, and old ordnance has turned up in the canyons, so read the disclosures. Some areas hear helicopters from Miramar.",
    thinkTwice: "You want to walk to restaurants or live near the beach.",
  },
  "mira-mesa": {
    schools: "San Diego Unified (Wangenheim Middle, Mira Mesa High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 15 and 805 on either side. Without traffic it's about 5 to 10 minutes to Sorrento Valley and UTC, 15 to Del Mar, and 20 to downtown.",
    fees: DEFAULT_FEES,
    headsUp: "MCAS Miramar is next door, so jets and helicopters are part of daily life, and some streets are louder than others. Most homes are 40 or more years old.",
    thinkTwice: "You need quiet skies or want a beach town feel.",
  },
  "torrey-hills": {
    schools: "Torrey Hills is in Del Mar Union for kindergarten to 6th grade and San Dieguito Union for middle and high school (Torrey Pines High). Other pockets are in San Diego Unified, so confirm by address.",
    gettingAround: "A car for most things. The Sorrento Valley Coaster station is close, and the 5 and 805 meet here. Without traffic it's about 10 minutes to the Del Mar and Torrey Pines beaches and 20 to downtown.",
    fees: "Mello Roos taxes and HOA dues are common on the newer homes, so ask for both before you write an offer.",
    headsUp: "The 5 and 805 merge backs up at rush hour, and homes near the business parks see weekday traffic. Canyon edge homes can sit in fire hazard zones.",
    thinkTwice: "You want an older neighborhood with a walkable town center.",
  },
  "national-city": {
    schools: "National School District for kindergarten to 6th grade, then Sweetwater Union for middle and high school. Schools are assigned by address, so confirm with the district.",
    gettingAround: "The Blue Line trolley runs through town to downtown, and the 5 and 805 are close. Without traffic it's about 10 minutes to downtown and Coronado and 15 to the airport.",
    fees: DEFAULT_FEES,
    headsUp: "Homes near the freeways, the port and the industrial areas by the bay get more noise and truck traffic, so walk the street before you buy. Older homes need inspections on wiring, plumbing and foundations.",
    thinkTwice: "You want a polished, quiet neighborhood or newer construction.",
  },
  "otay-ranch": {
    schools: "Chula Vista Elementary for kindergarten to 6th grade, then Sweetwater Union for middle and high school (Olympian and Otay Ranch High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for everything, with the 125 and 805 close by. Without traffic it's about 20 to 25 minutes to downtown and 25 to the beach.",
    fees: "Most homes carry Mello Roos taxes and HOA dues, and together they can add several hundred dollars a month, so ask for both before you write an offer.",
    headsUp: "Some villages are still under construction, so expect new building nearby. The eastern edge borders open space that can sit in fire hazard zones.",
    thinkTwice: "You want to walk to the beach or live in an older neighborhood with character.",
  },
  // Added Dec 9 2026: the rest of central and East County
  "rancho-penasquitos": {
    schools: "Poway Unified (Mt. Carmel High and Westview High serve most of the area). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 15 and 56 on either side. Without traffic it's about 15 minutes to Sorrento Valley and UTC, 20 to Del Mar, and 25 to downtown.",
    fees: "Many older streets have no HOA, while newer pockets and townhomes do, and a few carry Mello Roos. Ask for both before you write an offer.",
    headsUp: "Homes along Black Mountain and the canyon edges can sit in fire hazard zones, so get insurance quotes early. Most homes are from the 1970s and 80s, so check roofs, plumbing and windows.",
    thinkTwice: "You want to walk to the beach or to restaurants.",
  },
  "del-cerro": {
    schools: "San Diego Unified (Lewis Middle, Patrick Henry High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 8 right below. Without traffic it's about 10 minutes to Mission Valley, 15 to downtown, and 20 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Hillside and canyon edge homes can sit in fire hazard zones, so get insurance quotes early. Some streets close to SDSU have student rentals, so walk the block on a weekend night.",
    thinkTwice: "You want to walk to shops and restaurants or live near the beach.",
  },
  "san-carlos": {
    schools: "San Diego Unified (Lewis Middle, Patrick Henry High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 8 and 125 close by. Without traffic it's about 15 minutes to Mission Valley, 20 to downtown, and 25 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Homes that back up to Mission Trails and Cowles Mountain can sit in fire hazard zones, so get insurance quotes early. Most homes are from the 1960s and 70s.",
    thinkTwice: "You want a beach town or a walkable main street.",
  },
  "allied-gardens": {
    schools: "San Diego Unified (Lewis Middle, Patrick Henry High). Schools are assigned by address, so confirm with the district.",
    gettingAround: "The Green Line trolley stops at Grantville, and the 8 and 15 are close. Without traffic it's about 10 minutes to Mission Valley, 15 to downtown, and 20 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Most homes are from the 1950s, so check the sewer line, electrical and foundation. Homes near the San Diego River can sit in a flood zone, so check the map.",
    thinkTwice: "You want newer construction or a beach town feel.",
  },
  "normal-heights": {
    schools: "San Diego Unified. Schools are assigned by address, and the district also offers school choice and magnet programs, so confirm with the district.",
    gettingAround: "Walk and bike around Adams Avenue, with buses on Adams and El Cajon Boulevard. The 805 and 15 are close, and without traffic it's about 10 minutes to downtown and 15 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Many homes are 90 or more years old, so check the foundation, wiring and sewer line. Some streets are historic districts with rules on exterior changes.",
    thinkTwice: "You want newer construction, a big yard or easy parking.",
  },
  "spring-valley": {
    schools: "La Mesa Spring Valley School District for kindergarten to 8th grade, then Grossmont Union for high school. Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for most things, with the 94 and 125 running through. Without traffic it's about 20 minutes to downtown and 30 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Spring Valley is unincorporated, so the county handles permits and services. Some hillside lots are steep or on septic, and homes near open space can sit in fire hazard zones.",
    thinkTwice: "You want a walkable town center or to be near the coast.",
  },
  "lemon-grove": {
    schools: "Lemon Grove School District for kindergarten to 8th grade, then Grossmont Union for high school. Schools are assigned by address, so confirm with the district.",
    gettingAround: "The Orange Line trolley stops downtown, and the 94 and 125 are close. Without traffic it's about 15 minutes to downtown and 25 to the beach.",
    fees: DEFAULT_FEES,
    headsUp: "Older homes need careful inspections, and homes near the 94 and the trolley line hear more noise. Walk the street before you buy, since it changes block to block.",
    thinkTwice: "You want a busy restaurant scene or a beach town feel.",
  },
  "rancho-san-diego": {
    schools: "A few elementary districts split the area (mostly Cajon Valley and La Mesa Spring Valley), then Grossmont Union for high school. Schools are assigned by address, so confirm with the district.",
    gettingAround: "A car for everything, with the 94, 125 and 8 nearby. Without traffic it's about 25 minutes to downtown and 35 to the beach.",
    fees: "Many neighborhoods have HOAs, and some newer ones carry Mello Roos, so ask for both before you write an offer.",
    headsUp: "Rancho San Diego is unincorporated, so the county handles permits and services. Homes on the hills and near open space can sit in high fire hazard zones, so get insurance quotes early.",
    thinkTwice: "You need a short commute or want to be near the beach.",
  },
  // Backcountry
  ramona: {
    fees: RURAL_FEES,
    schools: "Ramona Unified (Ramona High).",
    gettingAround: "A car for everything. Highway 67 is the main route to the city and backs up at rush hour.",
    headsUp: "Fire risk is real, and many properties run on wells or septic. Insurance can be expensive or hard to get.",
    thinkTwice: "You need a short commute or want city amenities close by.",
  },
  julian: {
    fees: RURAL_FEES,
    schools: "Julian Union for kindergarten to 8th grade, then Julian Union High School District (Julian High).",
    gettingAround: "A car for everything, and some winter days call for chains.",
    weather: "Four seasons at about 4,000 feet: warm summers, fall color, and some snow most winters.",
    headsUp: "Very high fire risk and limited services. Insurance can be hard to get, and many homes run on wells and septic.",
    thinkTwice: "You need to be near a hospital, a big grocery store or a job in the city.",
  },
};

export function detailsFor(slug: string): NeighborhoodDetails | undefined {
  return NEIGHBORHOOD_DETAILS[slug];
}

export function feesFor(d: NeighborhoodDetails) {
  return d.fees ?? DEFAULT_FEES;
}

export function weatherFor(n: Neighborhood, d?: NeighborhoodDetails) {
  return d?.weather ?? REGION_WEATHER[n.region];
}

// Hospitals with emergency rooms, for the nearest hospital row.
const HOSPITALS: { name: string; lat: number; lng: number }[] = [
  { name: "Tri-City Medical Center", lat: 33.182, lng: -117.296 },
  { name: "Scripps Memorial Hospital Encinitas", lat: 33.0373, lng: -117.2832 },
  { name: "Scripps Memorial Hospital La Jolla", lat: 32.8848, lng: -117.2257 },
  { name: "Palomar Medical Center Escondido", lat: 33.1218, lng: -117.1222 },
  { name: "Palomar Medical Center Poway", lat: 32.9928, lng: -117.0453 },
  { name: "Sharp Memorial Hospital", lat: 32.7998, lng: -117.1544 },
  { name: "UC San Diego Medical Center Hillcrest", lat: 32.7547, lng: -117.166 },
  { name: "Sharp Coronado Hospital", lat: 32.6843, lng: -117.1717 },
  { name: "Sharp Chula Vista Medical Center", lat: 32.6268, lng: -117.0447 },
  { name: "Paradise Valley Hospital", lat: 32.6866, lng: -117.0828 },
  { name: "Sharp Grossmont Hospital", lat: 32.7795, lng: -117.0094 },
  { name: "Alvarado Hospital", lat: 32.7843, lng: -117.053 },
  { name: "Temecula Valley Hospital", lat: 33.4936, lng: -117.14 },
];

const SAN = { lat: 32.7338, lng: -117.1933 };
const CLD = { lat: 33.1283, lng: -117.28 };

function miles(a: { lat: number; lng: number }, b: { lat: number; lng: number }) {
  const r = 3958.8;
  const rad = Math.PI / 180;
  const dLat = (b.lat - a.lat) * rad;
  const dLng = (b.lng - a.lng) * rad;
  const h =
    Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * rad) * Math.cos(b.lat * rad) * Math.sin(dLng / 2) ** 2;
  return 2 * r * Math.asin(Math.sqrt(h));
}

function roundMiles(m: number) {
  return Math.max(1, Math.round(m));
}

export type Place = { name: string; note: string; miles: number };

/** Both airports, nearest first. */
export function airports(n: Neighborhood): Place[] {
  return [
    { name: "San Diego International (SAN)", note: "Main airport", miles: roundMiles(miles(n, SAN)) },
    { name: "McClellan Palomar (CLD)", note: "Airport in Carlsbad", miles: roundMiles(miles(n, CLD)) },
  ].sort((a, b) => a.miles - b.miles);
}

export function nearestHospital(n: Neighborhood): Place {
  const best = HOSPITALS.map((h) => ({ ...h, d: miles(n, h) })).sort((a, b) => a.d - b.d)[0];
  return { name: best.name, note: "Nearest hospital", miles: roundMiles(best.d) };
}

const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

/**
 * Turns a short paragraph into scannable bullets: one per sentence, and a
 * single sentence that's a plain list ("A, B, and C.") becomes one per item.
 */
export function toBullets(text: string): string[] {
  const sentences = text
    .split(/(?<=\.)\s+/)
    .map((x) => x.trim().replace(/\.$/, ""))
    .filter(Boolean);
  if (sentences.length > 1) return sentences;
  const one = sentences[0] ?? "";
  const parts = one.split(/,\s*(?:and\s+)?|\s+and\s+(?=[^,]*$)/).map((x) => x.trim()).filter(Boolean);
  const listy = parts.length >= 3 && parts.every((x) => x.split(" ").length <= 8);
  return listy ? parts.map(cap) : [one];
}
