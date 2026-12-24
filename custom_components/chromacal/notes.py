"""On This Day: a short note about today's holiday or observance.

Off by default (the On This Day Notes switch). Every note is written for
ChromaCal, kept short enough to be a sensor state (HA caps states at 255
characters), and checked against a solid source before it ships. No
outside service: the text is bundled, like the rest of ChromaCal.

Notes are keyed by the event's name exactly as the calendars spell it
(tests check every key still matches a real event). A month-long
observance can also have one note per day in DAILY_NOTES; a day without
its own note falls back to the observance's EVENT_NOTES entry.
"""

from __future__ import annotations

from collections.abc import Iterable
from dataclasses import dataclass
from datetime import date

from .scheduling.models import HolidayEvent

# HA rejects a state longer than this.
MAX_NOTE_LENGTH = 255


@dataclass(frozen=True)
class DayNote:
    event: str
    icon: str
    text: str


EVENT_NOTES: dict[str, str] = {
    "New Year's Day": (
        "January is named for Janus, the Roman god of doorways and beginnings. "
        "He had two faces, one looking back at the old year and one looking "
        "ahead to the new. The Romans started their year on January 1 more "
        "than 2,000 years ago."
    ),
    "Epiphany / Three Kings' Day": (
        "Epiphany comes 12 days after Christmas. In Western churches it remembers "
        "the wise men who followed a star to the infant Jesus. In Spain and much "
        "of Latin America it's Three Kings' Day, with gifts for children and a "
        "ring-shaped cake."
    ),
    "MLK Day": (
        "Dr. Martin Luther King Jr. was born on January 15, 1929. His holiday "
        "was signed into law in 1983 and first observed in 1986, on the third "
        "Monday of January. It's also a national day of service: a day on, "
        "not a day off."
    ),
    "Australia Day": (
        "Australia Day marks January 26, 1788, when the First Fleet of British "
        "ships arrived at Sydney Cove. For many First Nations people it's a day "
        "of mourning, and some call it Survival Day, so it's a day to reflect "
        "as well as celebrate."
    ),
    "Lunar New Year": (
        "Lunar New Year begins on a new moon between January 21 and February "
        "20. Families clean house beforehand to sweep out last year's bad luck, "
        "gather for a big meal, and give red envelopes of money, because red "
        "stands for good luck."
    ),
    "Advent / Christmas Season": (
        "Advent is the season of waiting before Christmas, starting four Sundays "
        "before December 25. Many families light one more candle on an Advent "
        "wreath each Sunday. Counting down with an Advent calendar began with "
        "German Lutherans in the 1800s."
    ),
    "Hanukkah": (
        "Hanukkah lasts eight nights and remembers the rededication of the Temple "
        "in Jerusalem. Tradition holds that one day's worth of oil kept the lamp "
        "lit for eight days, so one more candle is lit on the menorah each night."
    ),
    "Yule (Winter Solstice)": (
        "In the Northern Hemisphere the winter solstice is the longest night of "
        "the year (south of the equator, it's the longest day). From here the "
        "nights shorten, so many cultures marked it with fires, candles and "
        "evergreens: the light comes back."
    ),
    "Christmas Eve": (
        "On Christmas Eve 1914, during World War I, soldiers along parts of the "
        "Western Front stopped fighting and sang carols across the trenches. In "
        "some places they met in no man's land to trade small gifts. It became "
        "known as the Christmas Truce."
    ),
    "Christmas Day": (
        "Christmas celebrates the birth of Jesus. Holiday lights began as "
        "candles on trees, until 1882, when Edward Johnson, who worked with "
        "Thomas Edison, lit a tree with 80 electric bulbs he wired by hand in red, "
        "white and blue."
    ),
    "Kwanzaa": (
        "Kwanzaa was created in 1966 by Dr. Maulana Karenga to celebrate African "
        "American culture and family. It runs December 26 to January 1, and each "
        "night a candle is lit for one of seven principles, starting with "
        "Umoja, unity."
    ),
    "Boxing Day": (
        "Boxing Day, the day after Christmas, is often traced to the old British "
        "custom of giving servants and tradespeople a Christmas box of money or "
        "gifts. Today in the UK, Canada and Australia it's a day for family, "
        "sports and sales."
    ),
    "New Year's Eve": (
        "On New Year's Eve 1907, a lighted ball was lowered from the flagpole of "
        "One Times Square in New York for the first time. A ball has marked "
        "midnight there almost every year since."
    ),
    "Black History Month": (
        "Historian Carter G. Woodson started Negro History Week in 1926, in the "
        "week of Abraham Lincoln's and Frederick Douglass's February birthdays. "
        "It grew into Black History Month, recognized nationally in 1976."
    ),
    "Imbolc": (
        "Imbolc is an old Gaelic festival that falls about halfway between the "
        "winter solstice and the spring equinox. It marks the start of spring and "
        "is tied to lambing season. In Ireland it's also the feast day of Saint "
        "Brigid."
    ),
    "American Heart Month": (
        "A U.S. law asks the president to declare February American Heart Month "
        "every year, so more people know about heart disease and support the work "
        "against it. It's a good night to check in on someone you love."
    ),
    "Groundhog Day": (
        "If the groundhog sees its shadow, the story goes, winter lasts six more "
        "weeks. German settlers brought the custom to Pennsylvania; back home, "
        "the animal was a badger. Studies have found the forecast isn't reliable."
    ),
    "Constitution Day (Mexico)": (
        "Mexico's constitution was approved on February 5, 1917, during the "
        "Mexican Revolution. It replaced the one from 1857 and, with many changes "
        "since, is still in force today. The day off is the first Monday of "
        "February."
    ),
    "Waitangi Day (NZ)": (
        "On February 6, 1840, Māori chiefs and representatives of the British "
        "Crown first signed the Treaty of Waitangi, which many regard as New "
        "Zealand's founding document. The day has been a national public holiday "
        "since 1974."
    ),
    "National Foundation Day (JP)": (
        "National Foundation Day marks the date when, by tradition, Japan's "
        "legendary first emperor, Jimmu, took the throne in 660 BC. Japan's "
        "constitution of 1889 was also announced on February 11."
    ),
    "Valentine's Day": (
        "Valentine's Day began as a feast day for a Christian martyr named "
        "Valentine. The first known link to romance is a poem by Geoffrey Chaucer "
        "from the 1380s, in which birds gather on Saint Valentine's Day to choose "
        "their mates."
    ),
    "Presidents' Day": (
        "By law this U.S. holiday is still called Washington's Birthday. George "
        "Washington was born on February 22, 1732, but since 1971 it has been on "
        "the third Monday of February, which can never fall on the 22nd."
    ),
    "Mardi Gras / Fat Tuesday": (
        "Mardi Gras is French for Fat Tuesday, the last day to enjoy rich foods "
        "before the Christian season of Lent. The first in what is now the United "
        "States is credited to French settlers near Mobile, Alabama, in 1703."
    ),
    "Carnival / Mardi Gras": (
        "Carnival is the festive season just before Lent, with parades, costumes "
        "and masks. It was a last chance to finish the butter, milk and meat that "
        "many Christians gave up during Lent, so pancakes and donuts are part of "
        "the fun."
    ),
    "Ash Wednesday": (
        "Ash Wednesday begins Lent, the season when many Christians prepare for "
        "Easter. At church, ashes are placed on the forehead or the top of the "
        "head as a sign of repentance. They come from burning last year's Palm "
        "Sunday palms."
    ),
}

# Where each note's facts were checked. A test fails if a note has no source.
NOTE_SOURCES: dict[str, tuple[str, ...]] = {
    "New Year's Day": (
        "https://en.wikipedia.org/wiki/Janus",
        "https://en.wikipedia.org/wiki/New_Year%27s_Day",
    ),
    "Epiphany / Three Kings' Day": (
        "https://en.wikipedia.org/wiki/Epiphany_(holiday)",
        "https://en.wikipedia.org/wiki/King_cake",
    ),
    "MLK Day": ("https://en.wikipedia.org/wiki/Martin_Luther_King_Jr._Day",),
    "Australia Day": ("https://en.wikipedia.org/wiki/Australia_Day",),
    "Lunar New Year": (
        "https://en.wikipedia.org/wiki/Chinese_New_Year",
        "https://en.wikipedia.org/wiki/Red_envelope",
    ),
    "Advent / Christmas Season": (
        "https://en.wikipedia.org/wiki/Advent",
        "https://en.wikipedia.org/wiki/Advent_wreath",
        "https://en.wikipedia.org/wiki/Advent_calendar",
    ),
    "Hanukkah": ("https://en.wikipedia.org/wiki/Hanukkah",),
    "Yule (Winter Solstice)": ("https://en.wikipedia.org/wiki/Winter_solstice",),
    "Christmas Eve": ("https://en.wikipedia.org/wiki/Christmas_truce",),
    "Christmas Day": ("https://en.wikipedia.org/wiki/Edward_Hibberd_Johnson",),
    "Kwanzaa": ("https://en.wikipedia.org/wiki/Kwanzaa",),
    "Boxing Day": ("https://en.wikipedia.org/wiki/Boxing_Day",),
    "New Year's Eve": ("https://www.timessquarenyc.org/nye/nye-history-times-square-ball",),
    "Black History Month": (
        "https://asalh.org/about-us/origins-of-black-history-month/",
        "https://en.wikipedia.org/wiki/Black_History_Month",
    ),
    "Imbolc": ("https://en.wikipedia.org/wiki/Imbolc",),
    "American Heart Month": ("https://en.wikipedia.org/wiki/American_Heart_Month",),
    "Groundhog Day": ("https://en.wikipedia.org/wiki/Groundhog_Day",),
    "Constitution Day (Mexico)": ("https://en.wikipedia.org/wiki/Constitution_of_Mexico",),
    "Waitangi Day (NZ)": ("https://en.wikipedia.org/wiki/Waitangi_Day",),
    "National Foundation Day (JP)": (
        "https://en.wikipedia.org/wiki/National_Foundation_Day_(Japan)",
    ),
    "Valentine's Day": ("https://en.wikipedia.org/wiki/Valentine%27s_Day",),
    "Presidents' Day": ("https://en.wikipedia.org/wiki/Presidents%27_Day",),
    "Mardi Gras / Fat Tuesday": (
        "https://en.wikipedia.org/wiki/Mardi_Gras",
        "https://en.wikipedia.org/wiki/Mardi_Gras_in_the_United_States",
    ),
    "Carnival / Mardi Gras": ("https://en.wikipedia.org/wiki/Carnival",),
    "Ash Wednesday": ("https://en.wikipedia.org/wiki/Ash_Wednesday",),
}

# Observance name -> one note per day of its range, first day first.
DAILY_NOTES: dict[str, tuple[str, ...]] = {
    # Tied to its own February date where there is one.
    "Black History Month": (
        # 1
        (
            "On February 1, 1960, four Black college students sat down at a whites-"
            "only lunch counter in Greensboro, North Carolina, and asked to be "
            "served. Sit-ins soon spread to other cities, and by late July that "
            "counter was serving everyone."
        ),
        # 2
        (
            "Carter G. Woodson, whose parents had been enslaved, worked in West "
            "Virginia coal mines before he could finish school. He went on to earn a "
            "PhD at Harvard, and in 1926 he started the week that grew into Black "
            "History Month."
        ),
        # 3
        (
            "On February 3, 1870, the 15th Amendment was ratified. It says the right "
            "to vote can't be denied because of race. Many states still kept Black "
            "citizens from voting for decades, until the Voting Rights Act of 1965."
        ),
        # 4
        (
            "Rosa Parks was born on February 4, 1913. In 1955 she was arrested in "
            "Montgomery, Alabama, for refusing to give up her bus seat. The boycott "
            "that followed lasted 381 days, until segregated buses were ruled "
            "unconstitutional."
        ),
        # 5
        (
            "Phillis Wheatley was taken from West Africa as a child and enslaved in "
            "Boston. In 1773, at about 20, she became the first African American to "
            "publish a book of poetry. George Washington was among those who praised "
            "her work."
        ),
        # 6
        (
            "Harriet Tubman escaped slavery, then went back to Maryland about 13 "
            "times to lead some 70 people to freedom. In the Civil War she was a "
            "Union scout and spy, and guided a raid that freed more than 700 people."
        ),
        # 7
        (
            "Madam C.J. Walker was orphaned at seven and said she had only three "
            "months of schooling. She built a hair care company, and Guinness World "
            "Records lists her as the first woman to become a self-made millionaire."
        ),
        # 8
        (
            "George Washington Carver was born into slavery and became a scientist at "
            "Tuskegee Institute. He urged farmers to switch between cotton and crops "
            "like peanuts, which put nitrogen back into worn-out soil and food on the "
            "table."
        ),
        # 9
        (
            "On September 12, 1992, Dr. Mae Jemison became the first Black woman in "
            "space, aboard the shuttle Endeavour. Star Trek helped inspire her as a "
            "girl, and in 1993 she appeared in an episode of Star Trek: The Next "
            "Generation."
        ),
        # 10
        (
            "Katherine Johnson worked out flight paths for NASA. Before John Glenn "
            "became the first American to orbit the Earth, in 1962, he asked for her "
            "to check the new computer's numbers. She got the Presidential Medal of "
            "Freedom in 2015."
        ),
        # 11
        (
            "The Tuskegee Airmen were the first Black military pilots in the U.S. "
            "armed forces. They fought in World War II over North Africa and Europe, "
            "and the red-painted tails of their fighter planes gave them the nickname "
            "Red Tails."
        ),
        # 12
        (
            "The NAACP was founded on February 12, 1909, the 100th anniversary of "
            "Abraham Lincoln's birth. The group that started it was Black and white, "
            "and included W.E.B. Du Bois and Ida B. Wells. It is still working for "
            "civil rights today."
        ),
        # 13
        (
            "American flight schools turned Bessie Coleman away because she was Black "
            "and a woman. So she learned French, trained in France, and on June 15, "
            "1921, became the first Black woman to earn a pilot's license."
        ),
        # 14
        (
            "Frederick Douglass escaped slavery and became one of its most powerful "
            "opponents. He never knew his exact birthday, so he chose February 14, "
            'remembering that his mother called him her "Little Valentine."'
        ),
        # 15
        (
            "On April 15, 1947, Jackie Robinson took the field for the Brooklyn "
            "Dodgers as the first Black player in modern Major League Baseball. His "
            "number, 42, is retired by every team, and each April 15 every player "
            "wears it."
        ),
        # 16
        (
            "Ida B. Wells was born into slavery and became a journalist. She kept "
            "reporting the truth about lynching even after a mob destroyed her "
            "newspaper's office. In 2020 she was honored with a Pulitzer Prize "
            "special citation."
        ),
        # 17
        (
            "After seeing a crash at an intersection, Garrett Morgan designed a "
            "traffic signal in 1923 with a position between stop and go. He also "
            "invented a smoke hood, and in 1916 used it to rescue workers trapped "
            "under Lake Erie."
        ),
        # 18
        (
            "Toni Morrison was born on February 18, 1931, in Lorain, Ohio. She wrote "
            "novels about Black American lives, including Song of Solomon and "
            "Beloved. In 1993 she became the first Black woman to win the Nobel Prize "
            "in Literature."
        ),
        # 19
        (
            "As a lawyer, Thurgood Marshall won 29 of the 32 civil rights cases he "
            "argued before the U.S. Supreme Court, including the 1954 case that "
            "struck down school segregation. In 1967 he became the Court's first "
            "Black justice."
        ),
        # 20
        (
            "In 1968 Shirley Chisholm of Brooklyn became the first Black woman "
            "elected to the U.S. Congress. In 1972 she was the first Black candidate "
            "to seek a major party's nomination for president. Her book is called "
            "Unbought and Unbossed."
        ),
        # 21
        (
            "On November 14, 1960, six-year-old Ruby Bridges walked into an all-white "
            "New Orleans school with federal marshals beside her. Only one teacher "
            "there, Barbara Henry, would teach her, so she had a class of one."
        ),
        # 22
        (
            "Lewis Latimer, whose parents escaped slavery, drew the patent drawings "
            "for Alexander Graham Bell's telephone. Later he found a better way to "
            "make the carbon filaments inside early light bulbs, so fewer of them "
            "broke."
        ),
        # 23
        (
            "W.E.B. Du Bois was born on February 23, 1868, in Massachusetts. In 1895 "
            "he became the first Black American to earn a PhD from Harvard. He helped "
            "found the NAACP and wrote The Souls of Black Folk."
        ),
        # 24
        (
            "The National Museum of African American History and Culture opened in "
            "Washington, D.C., on September 24, 2016. Instead of cutting a ribbon, "
            "99-year-old Ruth Bonner and her family rang a bell from a historic Black "
            "church."
        ),
        # 25
        (
            "On February 25, 1870, Hiram Revels of Mississippi became the first Black "
            "U.S. senator. Everyone in the galleries stood to see him sworn in. He "
            "was a minister, born free in North Carolina, and served for about a "
            "year."
        ),
        # 26
        (
            "On January 20, 2009, Barack Obama was sworn in as the 44th president of "
            "the United States, the first Black American to hold the office. He was "
            "born in Hawaii in 1961."
        ),
        # 27
        (
            "Marian Anderson was born on February 27, 1897. In 1939, refused the use "
            "of Washington's Constitution Hall because she was Black, she sang at the "
            "Lincoln Memorial instead, to more than 75,000 people and millions on the "
            "radio."
        ),
        # 28
        (
            "On June 30, 2022, Ketanji Brown Jackson was sworn in as the first Black "
            "woman on the U.S. Supreme Court. She is also the first justice who had "
            "worked as a federal public defender."
        ),
    ),
}

# Where each daily note was checked, in the same order.
DAILY_NOTE_SOURCES: dict[str, tuple[str, ...]] = {
    "Black History Month": (
        "https://en.wikipedia.org/wiki/Greensboro_sit-ins",
        "https://en.wikipedia.org/wiki/Carter_G._Woodson",
        "https://en.wikipedia.org/wiki/Fifteenth_Amendment_to_the_United_States_Constitution",
        "https://en.wikipedia.org/wiki/Rosa_Parks",
        "https://en.wikipedia.org/wiki/Phillis_Wheatley",
        "https://en.wikipedia.org/wiki/Harriet_Tubman",
        "https://en.wikipedia.org/wiki/Madam_C._J._Walker",
        "https://en.wikipedia.org/wiki/George_Washington_Carver",
        "https://en.wikipedia.org/wiki/Mae_Jemison",
        "https://en.wikipedia.org/wiki/Katherine_Johnson",
        "https://en.wikipedia.org/wiki/Tuskegee_Airmen",
        "https://en.wikipedia.org/wiki/NAACP",
        "https://en.wikipedia.org/wiki/Bessie_Coleman",
        "https://en.wikipedia.org/wiki/Frederick_Douglass",
        "https://en.wikipedia.org/wiki/Jackie_Robinson",
        "https://en.wikipedia.org/wiki/Ida_B._Wells",
        "https://en.wikipedia.org/wiki/Garrett_Morgan",
        "https://en.wikipedia.org/wiki/Toni_Morrison",
        "https://en.wikipedia.org/wiki/Thurgood_Marshall",
        "https://en.wikipedia.org/wiki/Shirley_Chisholm",
        "https://en.wikipedia.org/wiki/Ruby_Bridges",
        "https://en.wikipedia.org/wiki/Lewis_Howard_Latimer",
        "https://en.wikipedia.org/wiki/W._E._B._Du_Bois",
        "https://en.wikipedia.org/wiki/National_Museum_of_African_American_History_and_Culture",
        "https://en.wikipedia.org/wiki/Hiram_R._Revels",
        "https://en.wikipedia.org/wiki/Barack_Obama",
        "https://en.wikipedia.org/wiki/Marian_Anderson",
        "https://en.wikipedia.org/wiki/Ketanji_Brown_Jackson",
    ),
}


def notes_for_date(
    today: date, holidays: Iterable[HolidayEvent], skipped: Iterable[str] = ()
) -> list[DayNote]:
    """Today's notes, one per event that has one, in calendar order.

    A holiday the user turned off (permanent skip) gets no note: the note
    belongs to the holiday, so it follows the holiday's own switch.
    """
    skipped_names = set(skipped)
    notes: list[DayNote] = []
    seen: set[str] = set()
    for event in holidays:
        if event.name in seen or event.name in skipped_names:
            continue
        if event.month != today.month or not event.day_start <= today.day <= event.day_end:
            continue
        daily = DAILY_NOTES.get(event.name, ())
        offset = today.day - event.day_start
        text = daily[offset] if offset < len(daily) else EVENT_NOTES.get(event.name)
        if not text:
            continue
        seen.add(event.name)
        notes.append(DayNote(event=event.name, icon=event.icon, text=text))
    return notes
