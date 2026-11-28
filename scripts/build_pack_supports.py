#!/usr/bin/env python3
"""Parse a pack doc's support section (`A×B rank (theme) · …` entries, optionally under ### headings)
into src/content/supports/registry<Suffix>.ts, and write conversation-writer jobs.

Usage: python3 scripts/build_pack_supports.py wild|original [jobdir]
An entry starting with `×` (e.g. `×Young Link A`) reuses the previous entry's left-hand name.
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
src = (ROOT / 'scripts' / 'build_supports.py').read_text()
COMMON = eval(src[src.index('COMMON = {') + len('COMMON = '):src.index('\n}\n', src.index('COMMON = {')) + 2])
ss = (ROOT / 'scripts' / 'build_ss_supports.py').read_text()
SS = eval(ss[ss.index('SS = {') + len('SS = '):ss.index('\n}\n', ss.index('SS = {')) + 2])
# Skyward Sword names a later pack's doc may use
SS_GLOBAL = {f'SS {k}' if not k.startswith('SS ') else k: v for k, v in SS.items()}
SS_GLOBAL.update({'Hero of the Sky': 'heroOfTheSky', 'Fi': 'fi', 'Hylia': 'hylia', 'Demise': 'demise', 'Ghirahim': 'ghirahim', 'Groose': 'groose',
                  'Gondo': 'gondo', 'Scrapper': 'scrapper', 'Skipper': 'skipper', 'Gorko': 'gorko', 'Levias': 'levias', 'Koloktos': 'koloktos',
                  'Stalmaster': 'stalmaster', 'Scaldera': 'scaldera', 'Beamos': 'beamos', 'Crimson Loftwing': 'crimsonLoftwing', 'Moldorm': 'moldorm',
                  'Majora': 'majorasMask', 'Midna': 'midnaImp', 'Gohma': 'queenGohma', 'Keese': 'keese', 'Green ChuChu': 'chuchuGreen',
                  'Red ChuChu': 'chuchuRed', 'Granny (WW)': 'grandma', 'Rauru (OoT)': 'rauru', 'OoT Rauru': 'rauru', 'OoT Impa': 'impa',
                  'Queen Rutela': 'rutela', 'Ancient Robot': 'scrapper', 'Captain Keeta': 'captainKeeta', 'Argorok': 'argorok', 'Stallord': 'stallord',
                  'Colgera': 'colgera', 'Lynel': 'lynel', 'OoT Ganondorf': 'ganondorf', 'OoT Zelda': 'zelda', 'Grandma (WW)': 'grandma'})

PACKS = {
    'wild': dict(doc='docs/era-of-the-wild-pack.md', start='## 29. Support Options', end='## 30. Group Supports', suffix='Wild', game='wild', names={
        'Wild Link': 'heroOfTheWild', 'Wild Zelda': 'zeldaWild', 'Zelda': 'zeldaWild', 'Ganondorf': 'ganondorfWild', 'Wild Ganondorf': 'ganondorfWild',
        'Mipha': 'mipha', 'Daruk': 'daruk', 'Revali': 'revali', 'Urbosa': 'urbosa', 'Sidon': 'sidon', 'Yunobo': 'yunobo', 'Tulin': 'tulin', 'Riju': 'riju',
        'Mineru': 'mineru', 'Rauru': 'rauruZonai', 'Zonai Rauru': 'rauruZonai', 'Sonia': 'sonia', 'King Rhoam': 'kingRhoam', 'Master Kohga': 'kohga',
        'Kohga': 'kohga', 'Maz Koshia': 'mazKoshia', 'Purah': 'purah', 'Robbie': 'robbie', 'Impa': 'impaWild', 'Paya': 'paya', 'Teba': 'teba',
        'Kass': 'kass', 'Yona': 'yona', 'Dorephan': 'dorephan', 'Muzu': 'muzu', 'Bludo': 'bludo', 'Buliara': 'buliara', 'Hudson': 'hudson',
        'Grantéson': 'granteson', 'Tauro': 'tauro', 'Penn': 'penn', 'Kilton': 'kilton', 'Koltin': 'koltin', 'Satori': 'satori', 'Malanya': 'malanya',
        'Yiga Engineer': 'yigaEngineer', 'Dinraal': 'dinraal', 'Naydra': 'naydra', 'Farosh': 'farosh', 'Light Dragon': 'lightDragon', 'Hero of the Wild': 'heroOfTheWild',
        'Calamity Ganon': 'calamityGanon', 'Phantom Ganondorf': 'phantomGanondorf', 'Boss Bokoblin': 'bossBokoblin', 'Stalnox': 'stalnox',
        'Igneo Talus': 'igneoTalus', 'Frost Talus': 'frostTalus', 'Molduga': 'molduga', 'Frox': 'frox', 'Flame Gleeok': 'gleeokFlame',
        'Frost Gleeok': 'gleeokFrost', 'Thunder Gleeok': 'gleeokThunder', 'Queen Gibdo': 'queenGibdo', 'Flux Construct': 'fluxConstruct3',
        'Guardian Stalker': 'guardianStalker', 'Guardian Scout IV': 'guardianScout4', 'Soldier Construct': 'soldierConstruct1',
    }),
    'original': dict(doc='docs/original-hyrule-pack.md', start='## 10. Supports', end='## 11. Commanders', suffix='Original', game='original', names={
        'Link': 'heroOfHyrule', 'Original Link': 'heroOfHyrule', 'Zelda': 'zeldaHyrule', 'Original Zelda': 'zeldaHyrule', 'Ganon': 'ganonHyrule',
        'Original Ganon': 'ganonHyrule', 'Old Man': 'oldMan', 'Old Woman': 'oldWoman', 'Merchant': 'merchantHyrule', 'Goriya': 'goriya',
        'Ghini': 'ghini', 'Vire': 'vire', 'Zol': 'zol', 'Gel': 'gel', 'Lanmola': 'lanmola', 'Aquamentus': 'aquamentus', 'Manhandla': 'manhandla',
        'Patra': 'patra', 'Digdogger': 'digdogger', 'Wild Zelda': 'zeldaWild', 'Hero of the Wild': 'heroOfTheWild', 'Wild Ganondorf': 'ganondorfWild',
        'Calamity Ganon': 'calamityGanon', 'King Rhoam': 'kingRhoam', 'Yona': 'yona', 'Flame Gleeok': 'gleeokFlame', 'Meg': 'meg', 'Syrup': 'syrup',
    }),
    'aol': dict(doc='docs/adventure-of-link-pack.md', start='## 11. Supports', end='## 12. New Commander', suffix='Aol', game='aol', names={
        'Sleeping Zelda': 'sleepingZelda', 'Hero of Hyrule': 'heroOfHyrule', 'Original Zelda': 'zeldaHyrule', 'Original Ganon': 'ganonHyrule',
        'Wild Zelda': 'zeldaWild', 'Sonia': 'sonia', 'King Rhoam': 'kingRhoam', 'Old Man': 'oldMan', 'Old Woman': 'oldWoman',
        'Rebonack': 'rebonack', 'Horsehead': 'horsehead', 'Gooma': 'gooma', 'Helmethead': 'helmethead', 'Carock': 'carock', 'Wizzrobe': 'wizzrobe',
        'Thunderbird': 'thunderbird', 'Fokka': 'fokka', 'Revali': 'revali', 'Moa': 'moa', 'Ghini': 'ghini', 'Bot': 'bot', 'Zol': 'zol',
        'Daira': 'daira', 'Doomknocker': 'doomknocker', 'Goriya': 'goriya', 'Lynel': 'lynel', 'Agahnim': 'agahnim',
    }),
    'legend': dict(doc='docs/era-of-legend-pack.md', start='## 14. Supports', end='## 15. Commanders', suffix='Legend', game='legend', names={
        'Link': 'heroOfLegend', 'Hero of Legend': 'heroOfLegend', 'Zelda': 'zeldaLegend', 'Ganon': 'ganonLegend', "Link's Uncle": 'linksUncle',
        'Sahasrahla': 'sahasrahla', 'Aginah': 'aginah', 'Syrup': 'syrup', 'Flute Boy': 'fluteBoy', 'Agahnim': 'agahnim', 'Marin': 'marin',
        'Tarin': 'tarin', 'BowWow': 'bowwow', 'Wind Fish': 'windFish', 'Din': 'din', 'Nayru': 'nayru', 'Farore': 'farore', 'Ralph': 'ralph',
        'Impa': 'impaOracle', 'Queen Ambi': 'queenAmbi', 'Ricky': 'ricky', 'Dimitri': 'dimitri', 'Moosh': 'moosh', 'Onox': 'onox', 'Veran': 'veran',
        'Shadow Nightmare': 'shadowNightmare', 'Holodrum Maku Tree': 'makuTreeHolodrum', 'Labrynna Maku Tree': 'makuTreeLabrynna',
        'Hero of Time': 'link', 'Hero of Winds': 'heroOfWinds', 'Hero of Twilight': 'heroOfTwilight', 'Hero of Hyrule': 'heroOfHyrule',
        'Sleeping Zelda': 'sleepingZelda', 'Sonia': 'sonia', 'Malon': 'malon', 'Lulu': 'lulu', 'Medli': 'medli', 'Kass': 'kass', 'Talon': 'talon',
        'Dinraal': 'dinraal', 'Eldin': 'eldinDragon', 'Purah': 'purah', 'Robbie': 'robbie', 'Sidon': 'sidon', 'Prince Ralis': 'ralis',
        'Light Dragon': 'lightDragon', 'Wild Ganondorf': 'ganondorfWild', 'Rauru (OOT)': 'rauru', 'Zelda (OOT)': 'zelda', 'OOT Ganondorf': 'ganondorf',
        'OOT Zelda': 'zelda', 'Iron Knuckle': 'ironKnuckle', 'Twinrova': 'twinrova', 'Darmani': 'darmani',
    }),
    'phantom': dict(doc='docs/phantom-hourglass-pack.md', start='## 12. Supports', end='## 13. Commanders', suffix='Phantom', game='phantom', names={
        'Hero of Winds': 'heroOfWinds', 'Tetra': 'tetra', 'Linebeck': 'linebeck', 'Ciela': 'ciela', 'Oshus': 'oshus', 'Jolene': 'jolene', 'Joanne': 'joanne',
        'Eddo': 'eddo', 'Bellum': 'bellum', 'Leaf': 'leaf', 'Neri': 'neri', 'Astrid': 'astrid', 'Zauz': 'zauz', 'Gongoron': 'gongoron',
        'Biggoron': 'biggoronGoronIsland', 'King Mutoh': 'kingMutoh', 'Bremeur': 'bremeur', 'Doylan': 'doylan', 'Max': 'max', 'Phantom': 'phantom',
        'Hero of Legend': 'heroOfLegend', 'Nayru': 'nayru', 'Din': 'din', 'Zelda (OoT)': 'zelda', 'Wind Fish': 'windFish', 'Biggoron (OoT)': 'biggoron',
        'Robbie': 'robbie', 'Purah': 'purah', 'Yunobo': 'yunobo', 'Anouki Warrior': 'anoukiWarrior', 'Anouki Hunter': 'anoukiHunter',
        'Anouki Ice Mage': 'anoukiIceMage', 'Anouki Guardian': 'anoukiGuardian', 'Yook Warrior': 'yookWarrior', 'Igos du Ikana': 'igosDuIkana',
        'Eox': 'eox', 'Shadow Nightmare': 'shadowNightmare', 'Anouki Chief': 'anoukiChief', 'Urbosa': 'urbosa', 'Sonia': 'sonia', 'Gondo': 'gondo',
        'Groose': 'groose', 'Koloktos': 'koloktos', 'Calamity Ganon': 'calamityGanon', 'Cubus Red': 'cubusSister1', 'Cubus Blue': 'cubusSister2',
        'Cubus Gold': 'cubusSister3', 'Cubus Green': 'cubusSister4', 'Syrup': 'syrup', 'Potion Shop Lady': 'potionShopLady', 'Old Woman': 'oldWoman',
        'Grandma': 'grandma', 'OoT Impa': 'impa', 'Rosa': 'rosa', 'Subrosian Chef': 'subrosianChef', 'Subrosian Blacksmith': 'subrosianBlacksmith', 'King of Red Lions': 'kingOfRedLions',
    }),
    'spirit': dict(doc='docs/spirit-tracks-pack.md', start='## 13. Supports', end='## 14. Commanders', suffix='Spirit', game='spirit',
        # Big Blin's pairs are in the doc's "Additions (batch 4)" section.
        extra='Internal: Big Blin×Miniblin S · Big Blin×Moblin A · Big Blin×Bulblin A · Big Blin×King Bulblin S · Big Blin×Boss Bokoblin A · Big Blin×Jolene A', names={
        'Link': 'heroOfSpirits', 'Hero of Spirits': 'heroOfSpirits', 'Zelda': 'zeldaST', 'ST Zelda': 'zeldaST', 'Alfonzo': 'alfonzo', 'Elder Niko': 'elderNiko',
        'Byrne': 'byrne', 'Ferrus': 'ferrus', 'Linebeck III': 'linebeck3', 'Anjean': 'anjean', 'Cole': 'cole', 'Malladus': 'malladus', 'Gage': 'gage',
        'Steem': 'steem', 'Carben': 'carben', 'Embrose': 'embrose', 'Rael': 'rael', 'Hero of Winds': 'heroOfWinds', 'Hero of Legend': 'heroOfLegend',
        'Hero of the Wild': 'heroOfTheWild', 'Tetra': 'tetra', 'Ciela': 'ciela', 'Midna': 'midnaImp', 'Fi': 'fi', 'Nayru': 'nayru', 'Young Niko': 'niko',
        'Gonzo': 'gonzo', 'Linebeck': 'linebeck', 'Jolene': 'jolene', 'Eddo': 'eddo', 'Robbie': 'robbie', 'Purah': 'purah', "Hero's Shade": 'herosShade',
        'Tingle': 'tingle', 'Ghirahim': 'ghirahim', 'Zant': 'zant', 'Oshus': 'oshus', 'Rauru (OoT)': 'rauru', 'Sahasrahla': 'sahasrahla', 'Saria': 'saria',
        'Anouki Chief': 'anoukiChief', 'Yeta': 'yeta', 'Medli': 'medli', 'Lulu': 'lulu', 'Darunia': 'darunia', 'Din': 'din', 'Nabooru': 'nabooru',
        'Aginah': 'aginah', 'Agahnim': 'agahnim', 'Veran': 'veran', 'Ganon': 'ganon', 'Demise': 'demise', 'Bellum': 'bellum', 'Majora': 'majorasMask',
        'Wrecker Phantom': 'wreckerPhantom', 'Goron Roller': 'goronRoller', 'Big Blin': 'bigBlin', 'Miniblin': 'miniblin', 'Moblin': 'moblin',
        'Bulblin': 'bulblin', 'King Bulblin': 'kingBulblin', 'Boss Bokoblin': 'bossBokoblin',
    }),
    'minish': dict(doc='docs/minish-cap-pack.md', start='## 13. Supports', end='### Groups', suffix='Minish', game='minish', names={
        'Link': 'heroOfMinish', 'Hero of the Minish': 'heroOfMinish', 'Zelda': 'zeldaMC', 'Minish Cap Zelda': 'zeldaMC', 'Ezlo': 'ezloMinish', 'Smith': 'smith',
        'Melari': 'melari', 'Swiftblade': 'swiftblade', 'Festari': 'festari', 'King Daltus': 'kingDaltus', 'Vaati': 'vaatiHylian', 'Gentari': 'gentari',
        'Librari': 'librari', 'Greatblade': 'greatblade', 'Grimblade': 'grimblade', 'Swiftblade the First': 'swiftbladeFirst', 'Potho': 'potho', 'Gregal': 'gregal',
        'Female Gyorg': 'gyorgFemale', 'Male Gyorg': 'gyorgMale', 'Hero of Time': 'link', 'Hero of Legend': 'heroOfLegend', 'Hero of Winds': 'heroOfWinds',
        'Hero of Spirits': 'heroOfSpirits', 'Hero of the Wild': 'heroOfTheWild', "Hero's Shade": 'herosShade', 'Skyward Sword Zelda': 'zeldaSS',
        'Spirit Tracks Zelda': 'zeldaST', 'Tetra': 'tetra', 'Navi': 'navi', 'Tatl': 'tatl', 'Ciela': 'ciela', 'Fi': 'fi', 'King of Red Lions': 'kingOfRedLions',
        'Midna': 'midnaImp', 'Anjean': 'anjean', 'Ghirahim': 'ghirahim', 'Zant': 'zant', 'Ganondorf': 'ganondorf', 'Majora': 'majorasMask', 'Bellum': 'bellum',
        'Malladus': 'malladus', 'Biggoron': 'biggoron', 'Zauz': 'zauz', 'Gondo': 'gondo', 'Subrosian Blacksmith': 'subrosianBlacksmith', 'Alfonzo': 'alfonzo',
        'Rusl': 'rusl', 'Great Deku Tree': 'dekuTree', 'Makar': 'makar', 'Saria': 'saria', 'Shad': 'shad', 'Robbie': 'robbie', 'Orca': 'orca', 'Darunia': 'darunia',
        'Dark Link': 'darkLink', 'King Daphnes': 'kingDaphnes', 'King Rhoam': 'kingRhoam', 'Zephos': 'zephos', 'Cyclos': 'cyclos', 'Mazaal': 'mazaal',
        'Gohdan': 'gohdan', 'Eox': 'eox', 'Koloktos': 'koloktos', 'Gyorg (MM)': 'gyorg', 'Mountain Minish Blacksmith': 'mountainMinishBlacksmith',
        'Goron Warrior': 'goronWarrior', 'Town Minish Tinkerer': 'townMinishTinkerer', 'Steward Construct': 'stewardConstruct',
    }),
    'fourswords': dict(doc='docs/four-swords-pack.md', start='## 12. Supports', end='### Groups', suffix='FourSwords', game='fourswords',
        # The doc's "Zelda × each Maiden", "each Maiden × every other Maiden" and "Maidens × their Sages" rows, expanded
        # (Forest → Saria, Fire → Darunia, Water → Ruto, Shadow → Impa, Light → Rauru, Spirit/Protection → Nabooru).
        extra='Internal: Zelda×Green Maiden S · Zelda×Red Maiden S · Zelda×Blue Maiden S · Zelda×Purple Maiden S · Zelda×Yellow Maiden S · Zelda×White Maiden S · Green Maiden×Red Maiden A · Green Maiden×Blue Maiden A · Green Maiden×Purple Maiden A · Green Maiden×Yellow Maiden A · Green Maiden×White Maiden A · Red Maiden×Blue Maiden A · Red Maiden×Purple Maiden A · Red Maiden×Yellow Maiden A · Red Maiden×White Maiden A · Blue Maiden×Purple Maiden A · Blue Maiden×Yellow Maiden A · Blue Maiden×White Maiden A · Purple Maiden×Yellow Maiden A · Purple Maiden×White Maiden A · Yellow Maiden×White Maiden A\nCross-pack: Green Maiden×Saria S · Red Maiden×Darunia S · Blue Maiden×Ruto S · Purple Maiden×Impa S · Yellow Maiden×Rauru S · White Maiden×Nabooru S', names={
        'Green Link': 'greenLink', 'Red Link': 'redLink', 'Blue Link': 'blueLink', 'Purple Link': 'purpleLink', 'Zelda': 'zeldaFS', 'Shadow Link': 'shadowLink',
        'Vaati': 'vaatiHylian', 'Ganon': 'ganonFSA', 'Green Maiden': 'greenMaiden', 'Red Maiden': 'redMaiden', 'Blue Maiden': 'blueMaiden',
        'Purple Maiden': 'purpleMaiden', 'Yellow Maiden': 'yellowMaiden', 'White Maiden': 'whiteMaiden', 'Hero of the Minish': 'heroOfMinish',
        'Hero of Time': 'link', 'Hero of Twilight': 'heroOfTwilight', 'Darunia': 'darunia', 'Hero of the Wild': 'heroOfTheWild', 'Greatblade': 'greatblade',
        'Hero of Winds': 'heroOfWinds', 'Tetra': 'tetra', 'Revali': 'revali', 'Ezlo': 'ezloMinish', 'Fi': 'fi', 'Nayru': 'nayru', 'Dark Link': 'darkLink',
        'Midna': 'midnaImp', 'Skull Kid': 'skullKid', 'Zant': 'zant', 'Phantom Ganon': 'phantomGanon', 'Ganondorf (OoT)': 'ganondorf',
        'Ganon (ALttP)': 'ganonLegend', 'Demise': 'demise', 'Cyclos': 'cyclos', 'Ghirahim': 'ghirahim', 'Saria': 'saria', 'Ruto': 'ruto', 'Impa': 'impa',
        'Rauru': 'rauru', 'Nabooru': 'nabooru',
    }),
    'lorule': dict(doc='docs/link-between-worlds-pack.md', start='## 12. Supports', end='### Groups', suffix='Lorule', game='lorule',
        # "Each Sage × every other Sage A", expanded (pairs listed above keep their own rank).
        extra='- Gulley × Osfala A\n- Gulley × Seres A\n- Gulley × Oren A\n- Gulley × Rosso A\n- Gulley × Irene A\n- Gulley × Impa A\n- Osfala × Seres A\n- Osfala × Oren A\n- Osfala × Rosso A\n- Osfala × Irene A\n- Osfala × Impa A\n- Seres × Oren A\n- Seres × Rosso A\n- Seres × Irene A\n- Seres × Impa A\n- Oren × Rosso A\n- Oren × Irene A\n- Oren × Impa A\n- Rosso × Irene A\n- Rosso × Impa A\n- Irene × Impa A', names={
        'Link': 'linkALBW', 'ALBW Link': 'linkALBW', 'Zelda': 'zeldaALBW', 'Hilda': 'hilda', 'Ravio': 'ravio', 'Yuga': 'yuga', 'Yuga Ganon': 'yugaGanon',
        'Sheerow': 'sheerow', 'Gramps': 'gramps', 'Mother Maiamai': 'motherMaiamai', 'Baby Maiamai': 'babyMaiamai', 'Lorulean Blacksmith': 'loruleanBlacksmith',
        'Thief Girl': 'thiefGirl', 'Gulley': 'gulley', 'Osfala': 'osfala', 'Seres': 'seres', 'Oren': 'oren', 'Rosso': 'rosso', 'Irene': 'irene', 'Impa': 'impaALBW',
        'Hero of Legend': 'heroOfLegend', 'Hero of Time': 'link', "Link's Uncle": 'linksUncle', 'Beedle': 'beedle', 'Tingle': 'tingle', 'Linebeck': 'linebeck',
        'Midna': 'midnaImp', 'Tetra': 'tetra', 'Minish Cap Zelda': 'zeldaMC', 'Ganondorf': 'ganondorf', 'Agahnim': 'agahnim', 'Vaati': 'vaatiHylian',
        'Ghirahim': 'ghirahim', 'Phantom Ganon': 'phantomGanon', "Hero's Shade": 'herosShade', 'Swiftblade the First': 'swiftbladeFirst', 'Syrup': 'syrup',
        'Koume': 'koume', 'Kotake': 'kotake', 'Ruto': 'ruto', 'Mipha': 'mipha', 'Rutela': 'rutela', 'King Zora': 'kingZora', 'Darunia': 'darunia',
        'Biggoron': 'biggoron', 'Melari': 'melari', 'Smith': 'smith', 'Sahasrahla': 'sahasrahla', 'Nabooru': 'nabooru', 'Flute Boy': 'fluteBoy',
        'Stalblind': 'stalblind', 'Blind the Thief': 'blind', 'Gemesaur King': 'gemesaurKing', 'Helmasaur King': 'helmasaurKing', 'Gigabari': 'gigabari',
        'Barinade': 'barinade',
    }),
    'echoes': dict(doc='docs/echoes-of-wisdom-pack.md', start='## 15. Supports', end='### Groups', suffix='Echoes', game='echoes',
        names={
        'Zelda': 'zeldaEoW', 'EoW Zelda': 'zeldaEoW', 'Link': 'linkEoW', 'EoW Link': 'linkEoW', 'Tri': 'tri', 'King': 'kingEoW', 'Impa': 'impaEoW',
        'Dohna': 'dohna', 'Condé': 'conde', 'Tekom': 'tekom', 'Lueburry': 'lueburry', 'Wright': 'generalWright', 'Lefte': 'ministerLefte',
        'Seera': 'chiefSeera', 'Darston': 'darston', 'Dradd': 'dradd', 'Kushara': 'kushara', 'Dampe': 'dampeEoW', 'Null': 'nullEoW', 'Stamp Guy': 'stampGuy',
        'OoT Zelda': 'zelda', 'Hero of Time': 'link', 'Hero of Legend': 'heroOfLegend', 'Fi': 'fi', 'Navi': 'navi', 'Ciela': 'ciela', 'Ezlo': 'ezloMinish',
        'Queen of Fairies': 'queenOfFairies', 'Dark Link': 'darkLink', 'Demise': 'demise', 'Majora': 'majorasMask', 'Calamity Ganon': 'calamityGanon',
        'Darunia': 'darunia', 'Yunobo': 'yunobo', 'Yeto': 'yeto', 'Yeta': 'yeta', 'Ruto': 'ruto', 'Mipha': 'mipha', 'Urbosa': 'urbosa', 'Nabooru': 'nabooru',
        'Robbie': 'robbie', 'Mineru': 'mineru', 'Purah': 'purah', 'Gondo': 'gondo', 'Tingle': 'tingle', 'Seismic Talus': 'seismicTalus',
        'Stone Talus': 'stoneTalus', 'Skorchill': 'skorchill', 'Blizzeta': 'blizzeta', 'Jabu-Jabu': 'jabuJabuEoW',
        # Partners from the A Link Between Worlds and Four Swords packs
        'ALBW Zelda': 'zeldaALBW', 'Hilda': 'hilda', 'Ravio': 'ravio', 'Oren': 'oren', 'Shadow Link': 'shadowLink', 'Yuga': 'yuga',
    }),
    'triforce': dict(doc='docs/triforce-heroes-pack.md', start='## 9. Supports', end='Groups:', suffix='Triforce', game='triforce', names={
        'ALBW Link': 'linkALBW', 'Blue Hero': 'blueHero', 'Red Hero': 'redHero', 'Styla': 'styla', 'King Tuft': 'kingTuft', 'Madame Couture': 'madameCouture',
        'Lady Maud': 'ladyMaud', 'Ravio': 'ravio', 'Hilda': 'hilda', 'ALBW Zelda': 'zeldaALBW', 'Blue Link (FS)': 'blueLink', 'Red Link (FS)': 'redLink', 'Yuga': 'yuga',
        # Twinrova shares Koume's support progression (SUPPORT_CANON).
        'Veran': 'veran', 'Twinrova': 'koume', 'Blizzagia': 'blizzagia', 'Volvagia': 'volvagia', 'Stalchampion': 'stalchampion', 'Stalmaster': 'stalmaster',
        'Margoma': 'margoma', 'Margomill': 'margomill',
    }),
    'warriors': dict(doc='docs/warriors-cadence-pack.md', start='## 7. Supports', end='### Groups', suffix='Warriors', game='warriors',
        # Volga × Dragon Volga is "shared": a form, not a pair (SUPPORT_CANON). Deku Link is Termina Link's form.
        skip={'Morshu'}, forms={'dekuLink': 'terminaLink'}, names={
        'Lana': 'lana', 'Cia': 'cia', 'Linkle': 'linkle', 'Volga': 'volga', 'Wizzro': 'wizzro', 'Dragon Volga': 'volga', 'Terrako': 'terrako', 'Sooga': 'sooga',
        'Astor': 'astor', 'Harbinger Ganon': 'harbingerGanon', 'Manifested Ganon': 'calamityGanonManifested', 'Calamo': 'calamo', 'Knight Construct': 'knightConstruct',
        'Forbidden Construct': 'forbiddenConstruct', 'Raphica': 'raphica', 'Agraston': 'agraston', 'Qia': 'qia', 'Ardi': 'ardi', 'Cadence': 'cadence', 'Octavo': 'octavo',
        'Yves': 'yves', 'Frederick': 'frederick', 'NecroDancer Ganon': 'necrodancer',
        'Nayru': 'nayru', 'Zelda (EoW)': 'zeldaEoW', 'Tri': 'tri', 'Veran': 'veran', 'Yuga': 'yuga', 'Ganondorf (OoT)': 'ganondorf', 'Hero of Time': 'link',
        'Hero of Twilight': 'heroOfTwilight', 'Tetra': 'tetra', 'Volvagia': 'volvagia', 'Darunia': 'darunia', 'Agahnim': 'agahnim', 'Zant': 'zant',
        'Wild Zelda': 'zeldaWild', 'Robbie': 'robbie', 'Mineru': 'mineru', 'Master Kohga': 'kohga', 'Impa (Wild)': 'impaWild', 'Garo Master': 'garoMaster',
        'Ganondorf (Wild)': 'ganondorfWild', 'Ghirahim': 'ghirahim', 'Makar': 'makar', 'Hestu': 'hestu', 'Fi': 'fi', 'Wild Link': 'heroOfTheWild', 'Revali': 'revali',
        'Tulin': 'tulin', 'Daruk': 'daruk', 'Mipha': 'mipha', 'Sidon': 'sidon', 'Urbosa': 'urbosa', 'Riju': 'riju', 'Seized Construct': 'seizedConstruct',
        'Hero of Legend': 'heroOfLegend', 'Hero of Spirits': 'heroOfSpirits', 'Sharp': 'sharp', 'Flat': 'flat', 'Fado': 'fado', 'Deku Link': 'dekuLink',
        'Ravio': 'ravio', 'Beedle': 'beedle', 'Tingle': 'tingle', 'Skull Kid': 'skullKid',
    }),
    'cdi': dict(doc='docs/cdi-pack.md', start='## 6. Supports', end='Groups:', suffix='Cdi', game='cdi',
        # The DiC micro pack's pairs are registered with the CD-i pack (built together; docs/dic-pack.md).
        extra=(ROOT / 'docs' / 'dic-pack.md').read_text().split('## Supports')[1].split('Groups:')[0],
        forms={'ironKnuckleNabooru': 'nabooru'}, names={
        'CD-i Link': 'linkCDI', 'Link': 'linkCDI', 'CD-i Zelda': 'zeldaCDI', 'Zelda': 'zeldaCDI', 'King Harkinian': 'kingHarkinian', 'Harkinian': 'kingHarkinian',
        'Gwonam': 'gwonam', 'Morshu': 'morshu', 'Impa': 'impaCDI', 'Duke Onkled': 'dukeOnkled', 'Ganon': 'ganonCDI', 'CD-i Ganon': 'ganonCDI', 'Goronu': 'goronu',
        'Militron': 'militron', 'Ravio': 'ravio', 'Beedle': 'beedle', 'Tingle': 'tingle', 'Frederick': 'frederick', 'Kaepora Gaebora': 'kaepora',
        'King Daphnes': 'kingDaphnes', 'King Rhoam': 'kingRhoam', 'Igos du Ikana': 'igosDuIkana', 'Iron Knuckle Nabooru': 'ironKnuckleNabooru', 'OoT Ganondorf': 'ganondorf',
        'DiC Link': 'linkDiC', 'DiC Zelda': 'zeldaDiC', 'Spryte': 'spryte', 'Sing': 'sing', 'EoW Zelda': 'zeldaEoW', 'Navi': 'navi', 'Tatl': 'tatl', 'Ciela': 'ciela',
        'Kass': 'kass', 'Octavo': 'octavo', 'DiC Ganon': 'ganonDiC', 'Wizzro': 'wizzro',
    }),
    'gods': dict(doc='docs/gods-pack.md', start='## 13. Supports', end='### Groups', suffix='Gods', game='gods',
        # "Goddess Din, Nayru and Farore × their Oracles, each S" expands into its three pairs. Fierce Deity Link is Termina Link's form.
        extra='- Din × Oracle Din S\n- Nayru × Oracle Nayru S\n- Farore × Oracle Farore S\n', forms={'fierceDeityLink': 'terminaLink'}, names={
        'Din': 'goddessDin', 'Nayru': 'goddessNayru', 'Farore': 'goddessFarore', 'Goddess of Time': 'goddessOfTime', 'Horned Demon': 'hornedDemon',
        'Gerudo Goddess': 'gerudoGoddess', 'Hylia': 'hylia', 'Oracle Din': 'din', 'Oracle Nayru': 'nayru', 'Oracle Farore': 'farore',
        'OoT Ganondorf': 'ganondorf', 'Ganondorf': 'ganondorf', 'Demise': 'demise', 'Darunia': 'darunia', 'Eldin (Light Spirit)': 'eldin', 'Dinraal': 'dinraal',
        'OoT Zelda': 'zelda', 'Wild Zelda': 'zeldaWild', 'Rauru (OoT)': 'rauru', 'Zonai Rauru': 'rauruZonai', 'Naydra': 'naydra', 'Hero of Time': 'link',
        'Great Deku Tree': 'dekuTree', 'Makar': 'makar', 'Hestu': 'hestu', 'Farosh': 'farosh', 'Termina Link': 'terminaLink', 'Fierce Deity Link': 'fierceDeityLink',
        'Terrako': 'terrako', 'Ciela': 'ciela', 'Majora': 'majorasMask', 'Cia': 'cia', 'Wild Link': 'heroOfTheWild', 'Morshu': 'morshu', 'Ravio': 'ravio',
        'Malanya': 'malanya', 'Nabooru': 'nabooru', 'Urbosa': 'urbosa', 'Riju': 'riju', 'Ardi': 'ardi', 'Twinrova': 'koume', 'Dohna': 'dohna', 'Null': 'nullEoW',
    }),
    # The Tingle pack's pairs, then the scarecrow add-on's (its own Supports section, after the first one's Groups).
    # Wolf Link is the Hero of Twilight's form.
    'tingle': dict(doc='docs/tingle-pack.md', start='## Supports', end='Groups:', suffix='Tingle', game='tingle', forms={'wolfLink': 'heroOfTwilight'},
        extra='\n'.join(['- Pierre × Bonooru S', '- Pierre × Hero of Time S', '- Pierre × Young Link S', '- Pierre × Termina Link S', '- Pierre × Kakashi S',
                         '- Pierre × Tingle A', '- Pierre × Dampé A', '- Bonooru × Hero of Time S', '- Bonooru × Young Link S', '- Bonooru × Kakashi S',
                         '- Bonooru × Saria S', '- Bonooru × Kass S', '- Bonooru × Octavo S', '- Bonooru × Sharp A', '- Bonooru × Flat A', '- Bonooru × Fado A']) + '\n',
        names={
        'Tingle': 'tingle', 'Uncle Rupee': 'uncleRupee', 'Pinkle': 'pinkle', 'Kakashi': 'kakashi', 'Buriki': 'buriki', 'Lion': 'lion', 'Barkle': 'barkle',
        'Ankle': 'ankle', 'Knuckle': 'knuckle', 'David Jr.': 'davidJr', 'Pierre': 'pierre', 'Bonooru': 'bonooru',
        'Horned Demon': 'hornedDemon', 'Morshu': 'morshu', 'Ravio': 'ravio', 'Great Fairy': 'greatFairy', 'Queen of Fairies': 'queenOfFairies',
        'Terrako': 'terrako', 'Knight Construct': 'knightConstruct', 'Scrapper': 'scrapper', 'Wolf Link': 'wolfLink', 'Ricky': 'ricky', 'BowWow': 'bowwow',
        'Linebeck': 'linebeck', 'Salvatore': 'salvatore', 'Hero of Winds': 'heroOfWinds', 'Hero of Time': 'link', 'Young Link': 'youngLink',
        'Termina Link': 'terminaLink', 'Dampé': 'dampe', 'Saria': 'saria', 'Kass': 'kass', 'Octavo': 'octavo', 'Sharp': 'sharp', 'Flat': 'flat', 'Fado': 'fado',
    }),
    # Super Smash Bros. (section 25's tables: tab-separated pairs). "Ice Climbers" pairs expand into Popo's and Nana's;
    # Bunny Hood Link is the Hero of Time in the hood; Fierce Deity Link and Wolf Link are forms. Guru-Guru has no entry.
    'smash': dict(doc='docs/smash-pack-spec.md', start='25. Support Conversations', end='26. Group Supports', suffix='Smash', game='smash', tabs=True,
        forms={'fierceDeityLink': 'terminaLink', 'wolfLink': 'heroOfTwilight'}, skip={'Ice Climbers', 'Guru-Guru'},
        extra='\n'.join(['- Popo × Yeto S', '- Nana × Yeto S', '- Popo × Yeta S', '- Nana × Yeta S']) + '\n', names={
        'Mario': 'mario', 'Luigi': 'luigi', 'Peach': 'peach', 'Daisy': 'daisy', 'Bowser': 'bowser', 'Bowser Jr.': 'bowserJr', 'Rosalina': 'rosalina', 'Luma': 'luma',
        'Yoshi': 'yoshi', 'Donkey Kong': 'donkeyKong', 'Diddy Kong': 'diddyKong', 'King K. Rool': 'kingKRool', 'Samus': 'samus', 'Dark Samus': 'darkSamus', 'Ridley': 'ridley',
        'Kirby': 'kirby', 'Meta Knight': 'metaKnight', 'King Dedede': 'kingDedede', 'Fox': 'fox', 'Falco': 'falco', 'Wolf': 'wolf', 'Pikachu': 'pikachu', 'Pichu': 'pichu',
        'Jigglypuff': 'jigglypuff', 'Pokémon Trainer': 'pokemonTrainer', 'Squirtle': 'squirtle', 'Ivysaur': 'ivysaur', 'Charizard': 'charizard', 'Mewtwo': 'mewtwo',
        'Lucario': 'lucario', 'Greninja': 'greninja', 'Incineroar': 'incineroar', 'Marth': 'marth', 'Lucina': 'lucina', 'Chrom': 'chrom', 'Robin': 'robin', 'Roy': 'roy',
        'Ike': 'ike', 'Corrin': 'corrin', 'Byleth': 'byleth', 'Pit': 'pit', 'Dark Pit': 'darkPit', 'Palutena': 'palutena', 'Ness': 'ness', 'Lucas': 'lucas',
        'Villager': 'villager', 'Isabelle': 'isabelle', 'Shulk': 'shulk', 'Pyra': 'pyra', 'Mythra': 'mythra', 'Popo': 'popo', 'Nana': 'nana', 'Captain Falcon': 'captainFalcon',
        'Mr. Game & Watch': 'mrGameAndWatch', 'Olimar': 'olimar', 'R.O.B.': 'rob', 'Wii Fit Trainer': 'wiiFitTrainer', 'Little Mac': 'littleMac', 'Duck Hunt Dog': 'duckHuntDog',
        'Inkling': 'inkling', 'Min Min': 'minMin', 'Snake': 'snake', 'Sonic': 'sonic', 'Mega Man': 'megaMan', 'Pac-Man': 'pacMan', 'Ryu': 'ryu', 'Ken': 'ken', 'Cloud': 'cloud',
        'Sephiroth': 'sephiroth', 'Bayonetta': 'bayonetta', 'Simon': 'simon', 'Richter': 'richter', 'Joker': 'joker', 'Hero': 'dqHero', 'Banjo': 'banjo', 'Kazooie': 'kazooie',
        'Terry': 'terry', 'Kazuya': 'kazuya', 'Steve': 'steve', 'Sora': 'sora', 'Master Hand': 'masterHand', 'Crazy Hand': 'crazyHand', 'Master Core': 'masterCore',
        'Tabuu': 'tabuu', 'Galeem': 'galeem', 'Dharkon': 'dharkon',
        'Hero of Time': 'link', 'Bunny Hood Link': 'link', 'Young Link': 'youngLink', 'OOT Zelda': 'zelda', 'Wild Zelda': 'zeldaWild', 'Sheik': 'sheik', 'Ganondorf': 'ganondorf',
        'Tingle': 'tingle', 'Riju': 'riju', 'Goddess of Time': 'goddessOfTime', 'Nayru': 'goddessNayru', 'Din': 'goddessDin', 'Farore': 'goddessFarore', 'Hylia': 'hylia',
        'Horned Demon': 'hornedDemon', 'Dimitri': 'dimitri', 'Darunia': 'darunia', 'Skull Kid': 'skullKid', 'Tetra': 'tetra', 'Purah': 'purah', 'Mineru': 'mineru',
        'Seized Construct': 'seizedConstruct', 'Volvagia': 'volvagia', 'Tri': 'tri', 'Queen of Fairies': 'queenOfFairies', 'Fierce Deity Link': 'fierceDeityLink',
        'King Harkinian': 'kingHarkinian', 'Revali': 'revali', 'Tulin': 'tulin', 'Wolf Link': 'wolfLink', 'Urbosa': 'urbosa', 'Bonooru': 'bonooru', 'Vaati': 'vaatiHylian',
        'Ruto': 'ruto', 'Makar': 'makar', 'Dinraal': 'dinraal', "Hero's Shade": 'herosShade', 'Hero’s Shade': 'herosShade', 'Darbus': 'darbus', 'King Daphnes': 'kingDaphnes', 'Biggoron': 'biggoron',
        'Light Dragon': 'lightDragon', 'Dark Link': 'darkLink', 'Kafei': 'kafei', 'Hudson': 'hudson', 'Pinkle': 'pinkle', 'Fi': 'fi', 'Yeto': 'yeto', 'Yeta': 'yeta',
        'Ravio': 'ravio', 'Great Deku Tree': 'dekuTree', 'Ezlo': 'ezloMinish', 'Terrako': 'terrako', 'Knight Construct': 'knightConstruct', 'Gor Coron': 'gorCoron',
        'Barkle': 'barkle', 'Mucktorok': 'mucktorok', 'Impa': 'impa', 'Sooga': 'sooga', 'Scrapper': 'scrapper', 'Morshu': 'morshu', 'Volga': 'volga',
        'Hero of Twilight': 'heroOfTwilight', 'Cia': 'cia', 'Veran': 'veran', 'Sharp': 'sharp', 'Ghirahim': 'ghirahim', 'Phantom Ganon': 'phantomGanon',
        'Hero of Legend': 'heroOfLegend', 'Moosh': 'moosh', 'Medli': 'medli', 'King Bulblin': 'kingBulblin', 'Melari': 'melari', 'Demise': 'demise',
        'Hero of Winds': 'heroOfWinds', 'Majora': 'majorasMask', 'Null': 'nullEoW', 'Zant': 'zant',
    }),
}
SKIP = {'Epona', 'Four Giants', 'OOT Potion Shopkeeper', 'OoT Potion Shopkeeper', 'Cubus Sisters',
        # Four Swords: rows the pack entry expands into concrete pairs
        'each Shrine Maiden', 'Each Maiden', 'every other Maiden', 'Shrine Maidens', 'their corresponding Sages'}
CANON = {'ghirahimTrue': 'ghirahim', 'imprisonedArmed': 'imprisoned', 'imprisonedFlying': 'imprisoned', 'ganon': 'ganondorf', 'sheik': 'zelda',
         'lightDragon': 'zeldaWild', 'demonDragon': 'ganondorfWild', 'darkBeastGanonWild': 'calamityGanon', 'mineruConstruct': 'mineru'}
FORMS = {'kingOfRedLions': 'kingDaphnes', 'lightDragon': 'zeldaWild'}

pack = PACKS[sys.argv[1]]
FORMS.update(pack.get('forms', {}))
DOC = (ROOT / pack['doc']).read_text()
body = DOC[DOC.index(pack['start']):DOC.index(pack['end'])] + '\n' + pack.get('extra', '')
if pack.get('tabs'):
    body = body.replace('\t', ' ')
names = {**COMMON, **SS_GLOBAL, **pack['names']}


def resolve(n, unresolved):
    n = n.strip()
    if n in SKIP:
        return None
    if n in pack.get('skip', ()):
        DEFERRED.add(n)
        return None
    if n in names:
        return names[n]
    unresolved.add(n)
    return None


DEFERRED = set()
pairs, unresolved, section, last_left = [], set(), None, None
for line in body.splitlines():
    if line.startswith('### ') or (line.endswith(':') is False and re.match(r'^(Internal|Cross-pack):', line)):
        section = line[4:].strip() if line.startswith('### ') else line.split(':')[0]
    if re.match(r'^(Internal|Cross-pack):', line):
        section = line.split(':')[0]
        line = line.split(':', 1)[1]
    line = re.sub(r'\. S ranks can be.*$', '', line)
    line = re.sub(r'^\s*-\s+', '', line)  # bulleted lists (one pair per line)
    for entry in [e.strip().rstrip('.') for e in line.split(' · ') if '×' in e and '`' not in e]:
        m = re.match(r'^(.*?)×(.+?) ([ABS])(?: \((.*)\))?$', entry)
        if not m:
            print('SKIP ENTRY', entry, file=sys.stderr)
            continue
        left = m.group(1).strip() or last_left
        last_left = left
        right, mx, theme = m.group(2), m.group(3), m.group(4) or ''
        a, b = resolve(left, unresolved), resolve(right, unresolved)
        if not a or not b:
            continue
        form = a if a in FORMS else b if b in FORMS else None
        a, b = FORMS.get(a, a), FORMS.get(b, b)
        pairs.append(dict(a=CANON.get(a, a), b=CANON.get(b, b), max=mx, theme=theme, section=section or '', names=[left, right], form=form))

existing = set()
for f in (ROOT / 'src/content/supports').glob('registry*.ts'):
    if f.name != f"registry{pack['suffix']}.ts":
        existing |= set(re.findall(r"key: '([^']+)'", f.read_text()))
seen, out = set(), []
for p in pairs:
    k = '|'.join(sorted([p['a'], p['b']])) + ('#' + p['form'] if p.get('form') else '')
    if k in seen or p['a'] == p['b']:
        continue
    seen.add(k)
    if k in existing:
        print('ALREADY REGISTERED', k, file=sys.stderr)
        continue
    p['key'] = k
    out.append(p)
if DEFERRED:
    print('DEFERRED (pairs skipped):', sorted(DEFERRED), file=sys.stderr)
if unresolved:
    print('UNRESOLVED:', sorted(unresolved), file=sys.stderr)
print(len(out), 'pairs', file=sys.stderr)

rows = []
for p in out:
    theme = p['theme'].replace('\\', '\\\\').replace("'", "\\'")
    form = f", form: '{p['form']}'" if p.get('form') else ''
    rows.append(f"  {{ key: '{p['key']}', a: '{p['a']}', b: '{p['b']}', max: '{p['max']}', game: '{pack['game']}', theme: '{theme}'{form} }},")
suffix = pack['suffix']
(ROOT / f'src/content/supports/registry{suffix}.ts').write_text(
    f"// Generated by scripts/build_pack_supports.py from {pack['doc']}. Do not edit by hand.\n"
    "import type { SupportPairDef } from './registry';\n\n"
    f"export const SUPPORT_REGISTRY_{suffix.upper()}: SupportPairDef[] = [\n" + "\n".join(rows) + "\n];\n")

if len(sys.argv) > 2:
    jobdir = Path(sys.argv[2]); jobdir.mkdir(parents=True, exist_ok=True)
    jobs = [dict(key=p['key'], speakerA=p['key'].split('#')[0].split('|')[0], speakerB=p['key'].split('#')[0].split('|')[1], docNames=p['names'],
                 max=p['max'], ranks=['C', 'B', 'A'] + (['S'] if p['max'] == 'S' else []), theme=p['theme'], section=p['section'],
                 **({'form': p['form']} if p.get('form') else {})) for p in out]
    (jobdir / f"{sys.argv[1]}_all.json").write_text(json.dumps(jobs, ensure_ascii=False, indent=1))
