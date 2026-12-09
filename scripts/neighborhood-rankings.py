"""Builds the San Diego neighborhood ranking articles (Dec 2026), modeled on Florida Coastal's
"Best Florida beach towns for X" guides.

Every rank comes from the 0 to 3 trait scores in src/lib/neighborhoods.ts, with the tie breaks
written next to each article, so the lists can be rebuilt any time the scores change. Prices are
the rough price tiers from the same file (no medians until MLS data is loaded). Each neighborhood's
paragraph reuses its own page copy (tagline, getting around, trade offs), so nothing here says
more than the neighborhood pages already do.

Fair housing: articles rank places by what they have (walkability, surf, trails, commute), never by
who lives there or who a place "suits". No families, retirees or young professionals lists.

    node --experimental-strip-types --no-warnings scripts/dump-neighborhoods.mts > /tmp/hoods.json
    python3 scripts/neighborhood-rankings.py /tmp/hoods.json > /tmp/rankings.json

The JSON is a list of draft rows for the `articles` review queue (published false, draft_status built).
"""
import html
import json
import sys
from datetime import date

H = {n["slug"]: n for n in json.load(open(sys.argv[1]))}
ALL = list(H.values())
YEAR = 2026
TODAY = date.today().isoformat()
e = html.escape

SHORT_PRICE = {1: "Mostly under $1M", 2: "$1M to $1.5M", 3: "$1.5M to $2.5M", 4: "$2.5M and up"}
WORD = {0: "Long", 1: "Slow", 2: "Fair", 3: "Easy"}
REGION = {
    "Coastal North County": "Coastal North County",
    "Inland North County": "Inland North County",
    "Central Coast": "Central coast",
    "Urban Core": "Urban core",
    "South Bay & Coronado": "South Bay",
    "East County": "East County",
    "Backcountry": "Backcountry",
}


def link(n, text=None):
    return f'<a href="/neighborhoods/{n["slug"]}">{e(text or n["name"])}</a>'


def lower_first(s):
    """Lowercase the first letter unless the first word is an acronym (HOA, OB)."""
    words = s.split()
    proper = len(words) > 1 and words[0][:1].isupper() and words[1][:1].isupper()  # "Mira Mesa", "Montgomery Field"
    acronym = len(s) > 1 and s[1].isupper()
    return s if not s or proper or acronym else s[:1].lower() + s[1:]


def price_words(tier):
    return lower_first(SHORT_PRICE[tier])


def and_list(xs):
    xs = list(xs)
    return xs[0] if len(xs) == 1 else ", ".join(xs[:-1]) + " and " + xs[-1]


def catch(n):
    xs = [lower_first(x.rstrip(".")) for x in n["tradeoffs"]]
    if any("," in x for x in xs) and len(xs) > 1:
        return "; ".join(xs) + "."
    return and_list(xs) + "."


def sea_miles(n):
    return next(a["miles"] for a in n["air"] if a["name"].startswith("San Diego"))


def score(n, keys):
    """Sort key: higher is better for every key; a leading '-' means lower is better."""
    out = []
    for k in keys:
        neg = k.startswith("-")
        k = k.lstrip("-")
        v = n["tier"] if k == "tier" else sea_miles(n) if k == "sea" else n["t"][k]
        out.append(v if neg else -v)
    return tuple(out)


NOT_THE_PLACE: set = set()  # slugs whose photo is not of the place itself
PHOTOS_FOR_TOP = 5  # Mark (Dec 9 2026): a photo for the top 5 on each list


# Where a photo shows one spot in the neighborhood, the caption names the spot.
CAPTIONS = {
    "ocean-beach": "Sunset Cliffs, at the south end of Ocean Beach",
    "ramona": "The Cedar Creek Falls trail near Ramona",
    "point-loma": "The Old Point Loma Lighthouse",
    "downtown": "Downtown San Diego",
}


def figure(n):
    """The neighborhood's own photo, credited. Regional stand-ins are skipped, since a caption
    under a neighborhood's name would say the photo is of that place."""
    if not n.get("photo") or n.get("ph") or n["slug"] in NOT_THE_PLACE:
        return ""
    src = n["photo"].replace("w=1600", "w=1200")
    if n.get("photoUser"):
        ref = "utm_source=markscott&utm_medium=referral"
        credit = (f'Photo: <a href="https://unsplash.com/@{e(n["photoUser"])}?{ref}">{e(n["photoBy"])}</a> '
                  f'on <a href="https://unsplash.com/?{ref}">Unsplash</a>')
    else:
        credit = f"Photo: {e(n['photoBy'] or 'Mark Scott')}"
    return (f'<figure class="hood-photo"><img src="{e(src)}" alt="{e(n["name"])}" width="1200" height="675" loading="lazy">'
            f"<figcaption>{e(CAPTIONS.get(n['slug'], n['name']))}. {credit}</figcaption></figure>")


def first_sentence(s):
    return s.split(". ")[0].rstrip(".") + "."


# Each article: who qualifies, how they're ordered, the column the table shows, and the words.
ARTICLES = [
    dict(
        slug="most-walkable-neighborhoods-in-san-diego",
        img="little-italy",
        intro='The most walkable San Diego neighborhoods are',
        q1='What is the most walkable neighborhood in San Diego?',
        q2='What is the most affordable walkable neighborhood in San Diego?',
        cat="walkability",
        title="The Most Walkable Neighborhoods in San Diego (2026)",
        dek="Ten San Diego neighborhoods where coffee, dinner and errands fit inside a short walk, ranked with typical prices and the honest catch.",
        keep=lambda n: n["t"]["urban"] >= 2,
        order=["urban", "dining", "-tier"],
        n=10,
        col=("Where you walk", lambda n: n["highlights"][0]),
        angle=lambda n: n["d"]["gettingAround"] if n["d"] else "",
        method="We ranked every neighborhood we cover on our walkability score (how much of daily life sits within a short walk), then by how many restaurants and bars there are to walk to. Ties go to the more affordable neighborhood.",
        faq_extra=("Can you live in San Diego without a car?",
                   "In Little Italy, Hillcrest, North Park and Downtown, many days, yes: groceries, dinner and the trolley or bus are close by. In the beach towns most people keep a car for the bigger errands and the freeway, and walk or bike for the rest."),
        why="Walkability is the top search for people moving here, and it is the trait our quiz takers pick most.",
    ),
    dict(
        slug="best-san-diego-beach-neighborhoods",
        intro='The best San Diego neighborhoods for living near the beach are',
        q1='What is the best beach neighborhood in San Diego?',
        q2='What is the most affordable beach neighborhood in San Diego?',
        cat="the beach",
        title="The Best San Diego Neighborhoods to Live Near the Beach (2026)",
        dek="Where you can walk to the sand in San Diego County, ranked by how close the beach is and how much life there is around it.",
        keep=lambda n: n["t"]["beach"] >= 3,
        order=["beach", "urban", "dining", "-tier"],
        n=10,
        col=("Known for", lambda n: n["highlights"][0]),
        angle=None,
        method="Every neighborhood on this list scores a 3 out of 3 for beach access, which on our pages means you can walk to the sand from much of it. We ordered them by how walkable the rest of daily life is, then by restaurants and bars, with ties going to the more affordable place.",
        faq_extra=("Is it worth paying more to live within walking distance of the beach?",
                   "For a lot of people it is the whole point of living here, and homes close to the sand tend to hold their appeal. But a home a mile or two inland in the same town can cost far less and still put you on the sand in five minutes, so price both before you decide."),
        why="Beach neighborhoods are what most out of town buyers picture first; this gives them the honest version.",
    ),
    dict(
        slug="best-surf-towns-in-san-diego",
        intro='The best San Diego neighborhoods for surfers are',
        q1='What is the best surf town in San Diego?',
        q2='What is the most affordable surf town in San Diego?',
        cat="surf",
        title="The Best San Diego Neighborhoods for Surfers (2026)",
        dek="The San Diego neighborhoods where the surf check is a short walk, ranked with typical home prices and what to know before you buy.",
        keep=lambda n: n["t"]["surf"] >= 3,
        order=["surf", "beach", "urban", "-tier"],
        n=10,
        col=("Known for", lambda n: n["highlights"][0]),
        angle=None,
        method="Each place here scores a 3 out of 3 for surf on our neighborhood pages: well known breaks you can walk or bike to. We ordered them by beach access, then walkability, with ties going to the more affordable neighborhood.",
        faq_extra=("Where do beginners surf in San Diego?",
                   "Gentle, sandy bottom spots like Tourmaline in Pacific Beach, La Jolla Shores and Oceanside's beach breaks are where most people learn. Reef breaks like Swami's and Windansea are better left until you are comfortable."),
        why="Surf is a big reason people move to the coast here, and Mark lives in it.",
    ),
    dict(
        slug="best-san-diego-neighborhoods-for-hiking-and-outdoors",
        intro='The best San Diego neighborhoods for hiking and the outdoors are',
        q1='What is the best San Diego neighborhood for hiking?',
        q2='What is the most affordable San Diego neighborhood for the outdoors?',
        cat="trails and the outdoors",
        title="The Best San Diego Neighborhoods for Hiking and the Outdoors (2026)",
        dek="Inland San Diego neighborhoods with trailheads close to home, ranked with typical prices, commute and the catch.",
        keep=lambda n: n["t"]["trails"] >= 3,
        order=["trails", "commuteNorth", "commuteDowntown", "-tier"],
        n=10,
        col=("Commute", lambda n: f'{WORD[max(n["t"]["commuteDowntown"], n["t"]["commuteNorth"])]} {"north" if n["t"]["commuteNorth"] > n["t"]["commuteDowntown"] else "downtown"}'),
        angle=None,
        method="Everywhere on this list scores a 3 out of 3 for trails and the outdoors. Since most of them are inland, we ordered them by how easy the drive to the job centers is, North County first, then downtown, with ties going to the more affordable place.",
        faq_extra=("Which San Diego neighborhoods have the most open space?",
                   "Inland North County and East County. Poway, Scripps Ranch and San Marcos have big trail systems close by, Alpine and Julian sit near the Cleveland National Forest and Cuyamaca, and Ramona has Mount Woodson and the backcountry."),
        why="Balances the coast heavy lists and covers inland neighborhoods that get less attention.",
    ),
    dict(
        slug="best-san-diego-neighborhoods-for-restaurants-and-nightlife",
        img="north-park",
        intro='The best San Diego neighborhoods for restaurants and nightlife are',
        q1='What is the best San Diego neighborhood for restaurants and nightlife?',
        q2='What is the most affordable San Diego neighborhood for going out?',
        cat="restaurants and nightlife",
        title="The Best San Diego Neighborhoods for Restaurants and Nightlife (2026)",
        dek="Where San Diego goes out: ten neighborhoods with the most restaurants and bars close to home, ranked with prices and the catch.",
        keep=lambda n: n["t"]["dining"] >= 3,
        order=["dining", "urban", "beach", "-tier"],
        n=10,
        col=("Known for", lambda n: n["highlights"][0]),
        angle=lambda n: n["d"]["gettingAround"] if n["d"] else "",
        method="Every neighborhood here scores a 3 out of 3 for restaurants and bars. We ordered them by how walkable they are, so you can get home on foot, then by beach access, with ties going to the more affordable neighborhood.",
        faq_extra=("Which San Diego neighborhoods are lively but not loud?",
                   "Places like Solana Beach, Del Mar and South Park have a lot of good restaurants and tend to be quieter at night. Pacific Beach near Garnet and the Gaslamp downtown are the loudest on weekends."),
        why="A lifestyle list that tends to rank well in search and shares easily.",
    ),
    dict(
        slug="most-affordable-neighborhoods-in-san-diego",
        img="imperial-beach",
        intro='The most affordable San Diego neighborhoods that still have the most going on are',
        q1='What is the best affordable neighborhood in San Diego?',
        q2=None,
        cat="affordability",
        title="The Most Affordable Neighborhoods in San Diego County (2026)",
        dek="Ten San Diego County neighborhoods where a typical home is mostly under $1M, ranked by how much you get to do there.",
        keep=lambda n: n["tier"] == 1,
        order=["beach", "urban", "dining", "commuteDowntown"],
        n=10,
        col=("Best for", lambda n: n["tags"][0]),
        angle=lambda n: n["d"]["gettingAround"] if n["d"] else "",
        method="Every place on this list is in our lowest price range, where a typical home is mostly under $1M. We ordered them by beach access, then walkability, then restaurants, then the commute downtown, so the top of the list is where your money buys the most lifestyle.",
        faq_extra=("Where can you buy a house near the beach in San Diego for under $1M?",
                   "Oceanside and Imperial Beach are the two beach cities where much of the housing still sits under $1M, often as condos and townhomes near the water and single family homes a little inland. Expect to trade a longer commute for the price."),
        why="Affordability is the biggest worry for movers; this answers it without overpromising.",
        check="Under $1M is our rough price range, not a median. In Downtown and Hillcrest that mostly means condos. Worth checking a few current listings before approving.",
    ),
    dict(
        slug="best-san-diego-neighborhoods-for-a-downtown-commute",
        intro='The best San Diego neighborhoods for an easy commute downtown are',
        q1='What is the best neighborhood for commuting to downtown San Diego?',
        q2='What is the most affordable neighborhood with an easy commute downtown?',
        cat="a downtown commute",
        title="The Best San Diego Neighborhoods for an Easy Commute Downtown (2026)",
        dek="If you work downtown, these ten neighborhoods keep the drive, bus or trolley short, ranked with typical prices and the catch.",
        keep=lambda n: n["t"]["commuteDowntown"] >= 3 and n["slug"] != "downtown",
        order=["commuteDowntown", "urban", "beach", "-tier"],
        n=10,
        col=("Known for", lambda n: n["highlights"][0]),
        angle=lambda n: n["d"]["gettingAround"] if n["d"] else "",
        method="Each neighborhood here scores a 3 out of 3 for the commute downtown. We ordered them by walkability, then beach access, with ties going to the more affordable place. Downtown itself is left out, since you are already there.",
        faq_extra=("Can you commute downtown from North County?",
                   "You can, on the Coaster train from Oceanside, Carlsbad, Encinitas and Solana Beach, which skips the 5. By car it is often 45 minutes or more at rush hour, so if you go in every day, living closer in usually makes life easier."),
        why="Job based search, useful for relocating buyers who know where the office is.",
    ),
    dict(
        slug="best-san-diego-neighborhoods-for-north-county-jobs",
        intro='The best neighborhoods for an easy commute to Carlsbad, Sorrento Valley and UTC are',
        q1='Where should I live if I work in Carlsbad, Sorrento Valley or UTC?',
        q2='What is the most affordable neighborhood near the North County job centers?',
        cat="North County jobs",
        title="The Best Neighborhoods for Working in Carlsbad, Sorrento Valley and UTC (2026)",
        dek="Where to live for an easy commute to San Diego's north side job centers, ranked with typical prices, beach access and the catch.",
        keep=lambda n: n["t"]["commuteNorth"] >= 3,
        order=["commuteNorth", "beach", "urban", "-tier"],
        n=10,
        col=("Beach", lambda n: ["45+ min drive", "20 to 30 min", "Short drive", "Walk to it"][n["t"]["beach"]]),
        angle=lambda n: n["d"]["gettingAround"] if n["d"] else "",
        method="Everywhere on this list scores a 3 out of 3 for the commute to North County job centers like Carlsbad, Sorrento Valley and UTC. We ordered them by beach access, then walkability, with ties going to the more affordable place.",
        faq_extra=("Where do people who work in Sorrento Valley live?",
                   "Close by, Carmel Valley, University City, Del Mar and Scripps Ranch keep the drive short. Further north, Encinitas, Solana Beach and Carlsbad work well too, especially if you can time the 5 or take the Coaster to Sorrento Valley station."),
        why="Biotech and tech jobs drive a lot of relocations into North County.",
    ),
    dict(
        slug="san-diego-neighborhoods-closest-to-the-airport",
        img="coronado",
        intro='The San Diego neighborhoods closest to San Diego International are',
        q1='What San Diego neighborhood is closest to the airport?',
        q2='What is the most affordable neighborhood close to the San Diego airport?',
        cat="the airport",
        title="The San Diego Neighborhoods Closest to the Airport (2026)",
        dek="How far each San Diego neighborhood sits from San Diego International, starting with the ten closest, plus where McClellan Palomar fits in.",
        keep=lambda n: True,
        order=["-sea", "urban", "-tier"],
        n=10,
        col=("Miles to SAN", lambda n: f"About {sea_miles(n)}"),
        angle=lambda n: f"It is about {sea_miles(n)} {'mile' if sea_miles(n) == 1 else 'miles'} from San Diego International as the crow flies." + (" " + n["d"]["gettingAround"] if n["d"] else ""),
        method="We measured the straight line distance from the center of each neighborhood to San Diego International (SAN) and ranked the closest. Drive times depend on traffic, but everything here is usually 15 minutes or less outside rush hour. Ties go to the more walkable neighborhood.",
        faq_extra=("Is there another airport in San Diego County?",
                   "Yes. McClellan Palomar in Carlsbad mostly serves private and charter flights, and scheduled service there comes and goes. For much of North County it is far closer than San Diego International, so it is worth checking what is flying."),
        why="A quick, useful list for frequent travelers. Distances are calculated from map coordinates.",
        check="Distances are straight line, not drive time. The page says so.",
    ),
    dict(
        slug="best-san-diego-neighborhoods-for-land-and-horse-property",
        intro='The best San Diego neighborhoods for land and horse property are',
        q1='Where can you buy horse property in San Diego County?',
        q2='What is the most affordable place for acreage in San Diego County?',
        cat="land and horses",
        title="The Best San Diego Neighborhoods for Land and Horse Property (2026)",
        dek="Where to find acreage, room for horses and a rural feel in San Diego County, ranked with typical prices and the catch.",
        keep=lambda n: n["t"]["land"] >= 3,
        order=["land", "golf", "commuteNorth", "commuteDowntown", "-tier"],
        n=10,
        col=("Known for", lambda n: n["highlights"][0]),
        angle=None,
        method="Each neighborhood here scores a 3 out of 3 for land: acreage lots and properties zoned for horses are common. We ordered them by golf and equestrian facilities, then by the commute to North County jobs and downtown, with ties going to the more affordable place.",
        faq_extra=("What should you check before buying acreage in San Diego County?",
                   "Fire risk and insurance first, then water (well or district, and the cost), septic, zoning for animals, and road access. Many rural lots also sit in high fire hazard zones, so get an insurance quote before you write an offer."),
        why="A niche, high value search where there is little good local content.",
        check="Fire insurance is a real issue in most of these areas. The page says to get a quote first.",
    ),
]


def build(a):
    pool = [n for n in ALL if a["keep"](n)]
    pool.sort(key=lambda n: score(n, a["order"]))
    top = pool[: a["n"]]
    rest = pool[a["n"]:]
    col_name, col_fn = a["col"]
    one, two, three = top[0], top[1], top[2]

    p = []
    p.append(
        f"<p>{e(a['intro'])} {link(one)}, {link(two)} and {link(three)}. "
        f"{e(one['tagline'])}</p>"
    )
    p.append(f"<p>{e(a['method'])} This is the ranked {YEAR} list, with a typical price and the catch for each.</p>")
    rows = "".join(
        f"<tr><td>{i}</td><td>{link(n)}</td><td>{e(REGION[n['region']])}</td><td>{e(SHORT_PRICE[n['tier']])}</td><td>{e(col_fn(n))}</td></tr>"
        for i, n in enumerate(top, 1)
    )
    p.append(
        '<div class="table-wrap"><table><thead><tr><th>Rank</th><th>Neighborhood</th><th>Area</th>'
        f"<th>Typical home</th><th>{e(col_name)}</th></tr></thead><tbody>{rows}</tbody></table></div>"
    )
    p.append('<p class="note">Prices are rough ranges for a typical home, not medians. Condos usually cost less, and in the urban core most homes are condos.</p>')
    for i, n in enumerate(top, 1):
        angle = a["angle"](n) if a["angle"] else ""
        p.append(f"<h2>{i}. {e(n['name'])}</h2>")
        if i <= PHOTOS_FOR_TOP and figure(n):
            p.append(figure(n))
        p.append(f"<p>{e(n['tagline'])}{' ' + e(angle) if angle else ''} The catch: {e(catch(n))}</p>")
        if not angle:  # no getting around line: list what the place is known for instead
            p.append("<ul>" + "".join(f"<li>{e(h)}</li>" for h in n["highlights"]) + "</ul>")
        p.append(f'<p><a href="/neighborhoods/{n["slug"]}">See the {e(n["name"])} guide</a></p>')
    if rest:
        p.append("<h2>Also worth a look</h2>")
        p.append(f"<p>Next on the list: {and_list(link(n) for n in rest[:8])}.</p>")

    tiers = sorted({n["tier"] for n in top})
    cheapest = next(n for n in top if n["tier"] == tiers[0])
    priciest = next(n for n in top if n["tier"] == tiers[-1])
    p.append("<h2>What does it cost?</h2>")
    if len(tiers) == 1:
        p.append(f"<p>Every neighborhood on this list falls in the same range: {e(price_words(tiers[0]))} for a typical home. The street, the lot and the condition of the house move the price more than the neighborhood does here.</p>")
    else:
        p.append(
            f"<p>A typical home on this list runs from {e(price_words(tiers[0]))} in places like {link(cheapest)} "
            f"to {e(price_words(tiers[-1]))} in places like {link(priciest)}. Condos and townhomes are usually the more affordable way in, "
            "and HOA and Mello Roos fees can add a few hundred dollars a month, so ask about both. "
            'Our <a href="/tools">cost of owning calculator</a> puts the whole monthly number together.</p>'
        )
    p.append("<h2>Not sure which one fits?</h2>")
    p.append(
        '<p>Take the <a href="/quiz">Where should I live in San Diego quiz</a> to see which neighborhoods match what you care about, '
        'or <a href="/book">book a 15 minute call</a> and I will walk you through the ones on your short list.</p>'
    )

    faq = [(a["q1"], f"{one['name']} tops our {YEAR} ranking. {one['tagline']}")]
    if a["q2"]:
        faq.append((a["q2"],
         f"On our list, {cheapest['name']} is the most affordable, with a typical home {price_words(cheapest['tier'])}."
         if len(tiers) > 1 else
         f"Everywhere on our list sits in the same price range, {price_words(tiers[0])} for a typical home, so the street and the house matter more than the neighborhood."))
    faq += [
        a["faq_extra"],
        ("How did you rank these neighborhoods?",
         f"{a['method']} The scores are the same 0 to 3 ratings shown on each neighborhood page, and prices are rough ranges, not medians."),
    ]
    words = sum(len(x.split()) for x in p) + sum(len(q.split()) + len(ans.split()) for q, ans in faq)
    lead = H[a["img"]] if a.get("img") else next((n for n in top if n["photo"] and not n["ph"]), one)
    check = a.get("check", "")
    placeholders = [n["name"] for n in top if n["ph"]]
    return {
        "title": a["title"],
        "slug": a["slug"],
        "category": "neighborhood-guides",
        "eyebrow": "Neighborhood Guides",
        "tags": ["neighborhood rankings", a["cat"]],
        "excerpt": a["dek"],
        "body": "\n".join(p),
        "faq": [list(x) for x in faq],
        "image_url": lead["photo"],
        "image_caption": f"{lead['name']}",
        "read_time": f"{max(3, round(words / 230))} min read",
        "published": False,
        "draft_status": "built",
        "built_on": TODAY,
        "why": a["why"],
        "check_note": " ".join(x for x in [check, "Ranks come from the 0 to 3 scores on the neighborhood pages; if one looks off, fix the score there and I'll rebuild the list."] if x),
        "_top": [n["slug"] for n in top],
        "_placeholders": placeholders,
    }


print(json.dumps([build(a) for a in ARTICLES], indent=1))
