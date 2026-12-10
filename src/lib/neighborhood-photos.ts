// One photo per neighborhood, from Unsplash (free to use, credited on the
// page). "placeholder" marks a regional stand-in rather than a photo of that
// exact place — swap those for Mark's own shots first. To use your own,
// drop the file in /public/images/neighborhoods/ and set src to its path.

export type NeighborhoodPhoto = {
  src: string;
  by: string;
  user: string;
  id: string;
  placeholder?: boolean;
};

export const NEIGHBORHOOD_PHOTOS: Record<string, NeighborhoodPhoto> = {
  "oceanside": { src: "/images/neighborhoods/oceanside.jpg", by: "Mark Scott", user: "", id: "" },
  "carlsbad": { src: "/images/neighborhoods/carlsbad.jpg", by: "Mark Scott", user: "", id: "" },
  "leucadia": { src: "/images/neighborhoods/leucadia.jpg", by: "Mark Scott", user: "", id: "" },
  "encinitas": { src: "/images/neighborhoods/encinitas.jpg", by: "Mark Scott", user: "", id: "" },
  "cardiff": { src: "/images/neighborhoods/cardiff.jpg", by: "Mark Scott", user: "", id: "" },
  "solana-beach": { src: "/images/neighborhoods/solana-beach.jpg", by: "Mark Scott", user: "", id: "" },
  "la-jolla": { src: "https://images.unsplash.com/photo-1615856530122-bfac378b313b", by: "Alexia Laiter", user: "alaiterg", id: "NQqM9xQgcn8" },
  "pacific-beach": { src: "https://images.unsplash.com/photo-1611459711466-5926ba1a3d43", by: "KC Welch", user: "kcwelch330", id: "gJ0rhpCs3Zs" },
  "mission-beach": { src: "https://images.unsplash.com/photo-1630375604571-4e370942fa65", by: "Sean Mullowney", user: "sean_mullowney", id: "3BgUBmDKwiI" },
  "ocean-beach": { src: "/images/neighborhoods/ocean-beach-sunset-cliffs.jpg", by: "Jared Murray", user: "jaredmurray", id: "yPoAvYdiWiM" }, // Sunset Cliffs, at the south end of OB
  "point-loma": { src: "/images/neighborhoods/point-loma-lighthouse.jpg", by: "Carlos Gonzalez", user: "karurosux", id: "dGG65IPH5g0" }, // Old Point Loma Lighthouse, brightened
  "little-italy": { src: "https://images.unsplash.com/photo-1628237834470-795cf1ec58c7", by: "Kara Peak", user: "karapeakdesign", id: "uQLA85riEJA" },
  "north-park": { src: "/images/neighborhoods/north-park.jpg", by: "Mark Scott", user: "", id: "" },
  "hillcrest": { src: "https://images.unsplash.com/photo-1574731947907-b6cb422cbbbd", by: "Taylor Rooney", user: "rooney", id: "4LbH5G4RZ4Q" },
  "coronado": { src: "https://images.unsplash.com/photo-1671683886944-6478e6c84cbc", by: "Ana Lanza", user: "anitalanza", id: "aroQQ_iz0Jg" },
  "imperial-beach": { src: "https://images.unsplash.com/photo-1645217923596-f4d31dd0f548", by: "Trevor Gerzen", user: "tgerz", id: "ZLbQjFrR4MM" },
  "escondido": { src: "/images/neighborhoods/escondido.jpg", by: "Mark Scott", user: "", id: "" },
  "julian": { src: "https://images.unsplash.com/photo-1585248991867-541c4a76cedb", by: "Aubrey Odom", user: "octoberroses", id: "ukTcfBSGxHo" },
  "del-mar": { src: "/images/neighborhoods/del-mar.jpg", by: "Mark Scott", user: "", id: "" },
  "carmel-valley": { src: "/images/neighborhoods/carmel-valley.jpg", by: "Mark Scott", user: "", id: "" }, // Unsplash photo, color graded to match Mark's shots
  "south-park": { src: "/images/neighborhoods/south-park.jpg", by: "Mark Scott", user: "", id: "" },
  "kensington": { src: "https://images.unsplash.com/photo-1707078515416-d86759251d21", by: "Caroline Ross", user: "caroline_ross", id: "--bULIJx9ec", placeholder: true },
  "mission-hills": { src: "https://images.unsplash.com/photo-1707078515416-d86759251d21", by: "Caroline Ross", user: "caroline_ross", id: "--bULIJx9ec", placeholder: true },
  "chula-vista": { src: "https://images.unsplash.com/photo-1641353190354-a1d4c14df4da", by: "Alyssa Best", user: "alyssa_best", id: "4e7h5Fsjh8w", placeholder: true },
  "eastlake": { src: "https://images.unsplash.com/photo-1641353190354-a1d4c14df4da", by: "Alyssa Best", user: "alyssa_best", id: "4e7h5Fsjh8w", placeholder: true },
  "bonita": { src: "https://images.unsplash.com/photo-1641353190354-a1d4c14df4da", by: "Alyssa Best", user: "alyssa_best", id: "4e7h5Fsjh8w", placeholder: true },
  "alpine": { src: "https://images.unsplash.com/photo-1618942239192-9a77c29dd8f8", by: "israel palacio", user: "othentikisra", id: "IZOiAJ6zFG8", placeholder: true },
  "lakeside": { src: "https://images.unsplash.com/photo-1618942239192-9a77c29dd8f8", by: "israel palacio", user: "othentikisra", id: "IZOiAJ6zFG8", placeholder: true },
  "ramona": { src: "https://images.unsplash.com/photo-1602823997374-044b25c1577f", by: "Christopher-Lorenzo C", user: "remarketable", id: "rfp8zp98ahs" }, // Cedar Creek Falls trail, near Ramona
  "santee": { src: "https://images.unsplash.com/photo-1618942239192-9a77c29dd8f8", by: "israel palacio", user: "othentikisra", id: "IZOiAJ6zFG8", placeholder: true },
  "el-cajon": { src: "https://images.unsplash.com/photo-1618942239192-9a77c29dd8f8", by: "israel palacio", user: "othentikisra", id: "IZOiAJ6zFG8", placeholder: true },
  "la-mesa": { src: "https://images.unsplash.com/photo-1618942239192-9a77c29dd8f8", by: "israel palacio", user: "othentikisra", id: "IZOiAJ6zFG8", placeholder: true },
  "fallbrook": { src: "/images/neighborhoods/fallbrook.jpg", by: "Mark Scott", user: "", id: "" },
  "valley-center": { src: "/images/neighborhoods/valley-center.jpg", by: "Mark Scott", user: "", id: "" },
  "san-marcos": { src: "/images/neighborhoods/san-marcos.jpg", by: "Mark Scott", user: "", id: "" },
  "vista": { src: "/images/neighborhoods/vista.jpg", by: "Mark Scott", user: "", id: "" },
  "4s-ranch": { src: "/images/neighborhoods/4s-ranch.jpg", by: "Mark Scott", user: "", id: "" },
  "rancho-bernardo": { src: "/images/neighborhoods/rancho-bernardo.jpg", by: "Mark Scott", user: "", id: "" },
  "poway": { src: "/images/neighborhoods/poway.jpg", by: "Mark Scott", user: "", id: "" },
  "rancho-santa-fe": { src: "/images/neighborhoods/rancho-santa-fe.jpg", by: "Mark Scott", user: "", id: "" },
  "olivenhain": { src: "/images/neighborhoods/olivenhain.jpg", by: "Mark Scott", user: "", id: "" },
  "downtown": { src: "https://images.unsplash.com/photo-1777239297872-4272c41cfc6d", by: "Jason Zeis", user: "zeis", id: "mQlA8PdRsGg" }, // downtown skyline
  "golden-hill": { src: "https://images.unsplash.com/photo-1605140323076-5b4ac968e1cf", by: "Leslie Yu", user: "hey_yu2", id: "grdhVh8pCtg", placeholder: true },
  "university-city": { src: "https://images.unsplash.com/photo-1658624251209-9f2ceb189a56", by: "Cathy Poland", user: "cathypoland", id: "D84nx8Ukce8", placeholder: true },
  "clairemont": { src: "https://images.unsplash.com/photo-1614649791027-5bf204199f4d", by: "Cory Bjork", user: "corybjork", id: "c3mDifd49y8", placeholder: true },
  "scripps-ranch": { src: "https://images.unsplash.com/photo-1637073418586-0bfb61f55c94", by: "Dan Porcupile", user: "danhkd25", id: "2fb-UoKaY3U", placeholder: true },
  "mission-valley": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "tierrasanta": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "mira-mesa": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "torrey-hills": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "national-city": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "otay-ranch": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "rancho-penasquitos": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "del-cerro": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "san-carlos": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "allied-gardens": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "normal-heights": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "spring-valley": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "lemon-grove": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
  "rancho-san-diego": { src: "/images/neighborhoods-hero.jpg", by: "Mark Scott", user: "", id: "", placeholder: true }, // stand in until we have a photo of the place
};

export function photoUrl(p: NeighborhoodPhoto, width = 1200) {
  if (!p.src.startsWith("https://images.unsplash.com/")) return p.src;
  return `${p.src}?auto=format&fit=crop&w=${width}&q=75`;
}

export function photoCredit(p: NeighborhoodPhoto) {
  if (!p.user) return null;
  return {
    name: p.by,
    href: `https://unsplash.com/@${p.user}?utm_source=markscott&utm_medium=referral`,
    unsplash: "https://unsplash.com/?utm_source=markscott&utm_medium=referral",
  };
}
