// Support conversations: the DiC micro pack (docs/dic-pack.md, Supports). Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  'linkDiC|zeldaDiC': {
    C: [
      ['a', 'Nice shot, princess. I\'d have got him first, though.'],
      ['b', 'You were facing the wrong way, Link.'],
      ['a', 'Well, excuuuse me, princess!'],
    ],
    B: [
      ['a', 'So, uh. That was a pretty good battle. Pretty heroic. A hero might deserve a kiss for that.'],
      ['b', 'A hero might. You charged into a wall.'],
      ['a', 'It was a STRATEGIC wall.'],
    ],
    A: [
      ['b', 'Link, when Ganon caught me in the jar, you came straight in after me. No plan.'],
      ['a', 'Didn\'t need one. Needed you out.'],
      ['b', '…That was very stupid. And very brave.'],
      ['a', 'That\'s kind of my thing.'],
    ],
    S: [
      ['b', 'All right. You win. One kiss.'],
      ['a', 'Wait — really? Right now?'],
      ['b', 'Unless you\'d rather argue about it.'],
      ['a', 'No! No arguing! I\'m — excuse me, princess. I mean — thank you, princess.'],
    ],
  },
  'linkDiC|spryte': {
    C: [
      ['b', 'Link! I healed your scrape! Did you notice? Did you?'],
      ['a', 'Uh, thanks, Spryte. That\'s great.'],
      ['b', 'You can thank me with a little kiss. On the cheek. A tiny one.'],
    ],
    B: [
      ['b', 'Why do you always look at Zelda when she shoots? You never look at me when I sparkle.'],
      ['a', 'You\'re hard to see, Spryte. You\'re very small.'],
      ['b', 'I\'m small and SPARKLING.'],
    ],
    A: [
      ['a', 'Hey, Spryte. That spark you put on me back there — it stopped a Moblin\'s club cold. Thanks.'],
      ['b', 'You — you noticed!'],
      ['a', 'Course I noticed. You saved my neck.'],
    ],
    S: [
      ['b', 'Link, I know you like her best. I\'m not stupid.'],
      ['a', 'Spryte…'],
      ['b', 'But I\'m staying anyway. Somebody has to keep you in one piece, you big dummy.'],
      ['a', 'You\'re the best fairy in all of Hyrule. You know that, right?'],
      ['b', '…Say it again. Slower.'],
    ],
  },
  'spryte|zeldaDiC': {
    C: [
      ['a', 'Oh. It\'s the princess.'],
      ['b', 'Hello, Spryte.'],
      ['a', 'He looked at you three times today. I counted.'],
      ['b', '…Thank you for counting?'],
    ],
    B: [
      ['b', 'Spryte, you healed me after that arrow. You didn\'t have to.'],
      ['a', 'He\'d have been sad if you were hurt. That\'s all.'],
      ['b', 'Still. Thank you.'],
    ],
    A: [
      ['a', 'Do you even like him? Really?'],
      ['b', 'He\'s reckless and loud and he never listens.'],
      ['a', 'So that\'s a yes.'],
      ['b', '…That\'s a yes.'],
    ],
    S: [
      ['b', 'Spryte. Whatever happens with Link, I want you to know I think you\'re wonderful.'],
      ['a', 'You do?'],
      ['b', 'You\'re the bravest of us. You fly at Moblins and you\'re the size of my hand.'],
      ['a', '…Fine. You can be my friend. But I\'m still prettier.'],
      ['b', 'Deal.'],
    ],
  },
  'kingHarkinian|zeldaDiC': {
    C: [
      ['a', 'Zelda! My girl! Have you been practising your archery?'],
      ['b', 'Every day, Father. And you\'ve been practising your dinner?'],
      ['a', 'Every day! Hah!'],
    ],
    B: [
      ['b', 'Father, Link wants to be knighted. Again.'],
      ['a', 'What has he done this time?'],
      ['b', 'Saved the Triforce of Wisdom, fallen off the castle roof and lost his sword in a well.'],
      ['a', 'Two out of three is very good for that boy!'],
    ],
    A: [
      ['a', 'You are guardian of the Triforce of Wisdom, Zelda. That is a great weight for a princess.'],
      ['b', 'I can carry it.'],
      ['a', 'I know you can. I only wish you didn\'t have to carry it alone.'],
      ['b', 'I don\'t. I have you. And — fine — Link.'],
    ],
    S: [
      ['a', 'I am an old king. One day, Hyrule will be yours.'],
      ['b', 'Not for a very long time, I hope.'],
      ['a', 'Not for a long time. But when it is, I will not worry. You have always been the wisest of us.'],
      ['b', 'Father… thank you.'],
      ['a', 'Now! Dinner!'],
    ],
  },
  'sing|zeldaDiC': {
    C: [
      ['a', 'You\'re the princess with the bow. I\'ve heard of you.'],
      ['b', 'And you\'re the princess with the claws. I\'ve heard of you, too.'],
      ['a', 'Good. Then we can skip the polite part.'],
    ],
    B: [
      ['b', 'You play beautifully. And then you fight like a cat.'],
      ['a', 'A princess should be able to do both. Music for the court, claws for the Moblins.'],
      ['b', 'I like that. I\'m stealing that.'],
    ],
    A: [
      ['a', 'Everyone thinks a princess needs rescuing.'],
      ['b', 'Everyone is wrong.'],
      ['a', 'Then let\'s prove it. Together. Loudly.'],
    ],
  },
  'linkDiC|sing': {
    C: [
      ['a', 'Hey, nice song! You know any battle songs? Something with a lot of sword in it?'],
      ['b', 'I know a song about a boy who talks too much.'],
      ['a', '…Is it catchy?'],
    ],
    B: [
      ['b', 'You charged that Moblin with no plan. Again.'],
      ['a', 'I had a plan! The plan was "charge".'],
      ['b', 'I\'m writing that into a ballad. It will be a tragedy.'],
    ],
    A: [
      ['a', 'That song you played before the fight — the guys were all fired up. Even me.'],
      ['b', 'It\'s an old song from my kingdom. For heroes who don\'t think before they act.'],
      ['a', 'Hey! …Okay, that\'s fair. Play it again sometime?'],
    ],
  },
  'linkCDI|linkDiC': {
    C: [
      ['b', 'So you\'re a Link too, huh? Nice tunic. Kind of plain.'],
      ['a', 'Gee, thanks! Yours has orange sleeves. That\'s bold.'],
      ['b', 'Heroes should be bold.'],
    ],
    B: [
      ['a', 'Do you ever get bored? Back in the castle, I was SO bored.'],
      ['b', 'Bored? I guard the Triforce of Wisdom and Ganon attacks every week.'],
      ['a', 'Wow. Lucky.'],
    ],
    A: [
      ['b', 'Your sword shoots beams too, right?'],
      ['a', 'Sure does! When I\'m healthy, anyway.'],
      ['b', 'Mine zaps whenever. Want to see who can hit that tree from farther away?'],
      ['a', 'You\'re on!'],
    ],
    S: [
      ['a', 'You know, you\'re a pretty good hero. Loud. But good.'],
      ['b', 'You too. Hungry. But good.'],
      ['a', 'If Zelda — either Zelda — ever needs saving, we go together. Deal?'],
      ['b', 'Deal. And whoever saves her, the other one doesn\'t say "excuse me".'],
      ['a', 'Ha! Deal.'],
    ],
  },
  'zeldaCDI|zeldaDiC': {
    C: [
      ['a', 'You must be another Zelda. You have that look.'],
      ['b', 'Which look?'],
      ['a', 'The one that says you\'ve just rescued somebody and you\'re annoyed about it.'],
      ['b', '…Yes, that\'s me.'],
    ],
    B: [
      ['b', 'I hear you went to Gamelon alone and rescued your father.'],
      ['a', 'And Link. Don\'t forget Link.'],
      ['b', 'Ours needs rescuing every second episode.'],
      ['a', 'Ours too. It\'s a Link thing.'],
    ],
    A: [
      ['a', 'Do you ever wish someone else would carry the kingdom for a day?'],
      ['b', 'Every day. And then I pick up my bow anyway.'],
      ['a', 'So do I. With a wand.'],
    ],
    S: [
      ['b', 'You\'re the first person I\'ve met who understands. The weight, and the Links.'],
      ['a', 'Then let\'s carry it together while we\'re here. Two Zeldas, one war.'],
      ['b', 'And if the boys argue about who rescued us?'],
      ['a', 'We tell them we rescued them. Because we did.'],
    ],
  },
  'zeldaDiC|zeldaEoW': {
    C: [
      ['b', 'A bow, a temper, and the Triforce of Wisdom. You\'re very… direct.'],
      ['a', 'And you summon furniture to fight for you. You\'re very… creative.'],
      ['b', 'Thank you. It\'s a bed, mostly.'],
    ],
    B: [
      ['a', 'In my Hyrule, Link does most of the sword work. In yours, you did it all.'],
      ['b', 'Link was trapped. Someone had to.'],
      ['a', 'I like you more every minute.'],
    ],
    A: [
      ['b', 'Can I ask something? Do you ever doubt yourself?'],
      ['a', 'All the time. I just shoot anyway.'],
      ['b', '…That\'s strangely comforting.'],
    ],
    S: [
      ['a', 'If you ever want to learn the bow, I\'ll teach you.'],
      ['b', 'And if you ever want to learn Echoes, I\'ll teach you. Fair trade?'],
      ['a', 'Fair trade. Princess to princess.'],
      ['b', 'Princess to princess. No Links allowed.'],
    ],
  },
  'navi|spryte': {
    C: [
      ['a', 'Hey! Listen! You\'re a fairy too!'],
      ['b', 'I\'m a fairy PRINCESS. There\'s a difference.'],
      ['a', 'Hey! Watch out! That difference is going to get you squashed!'],
    ],
    B: [
      ['b', 'Does your Link ever listen to you?'],
      ['a', 'Never. Not once. I say "Hey!" and he goes the other way.'],
      ['b', 'Mine too! Boys!'],
    ],
    A: [
      ['a', 'Hey! You healed my Link when I wasn\'t looking. Thank you!'],
      ['b', 'He looked so sad. I can\'t stand a sad Link.'],
      ['a', 'Me neither. Listen — let\'s look after all of them together.'],
    ],
    S: [
      ['b', 'Navi, I think you\'re the best fairy guide I\'ve ever met.'],
      ['a', 'Hey! Really?'],
      ['b', 'Really. You never give up on him, even when he never listens.'],
      ['a', 'That\'s what fairies are for. Hey — you too, princess. Friends?'],
      ['b', 'Friends.'],
    ],
  },
  'spryte|tatl': {
    C: [
      ['b', 'What are YOU looking at, sparkly?'],
      ['a', 'I\'m looking at the only other fairy here with an attitude.'],
      ['b', '…Okay, that\'s fair.'],
    ],
    B: [
      ['a', 'You\'re in love with that loud swordsman, aren\'t you?'],
      ['b', 'Hmph! Shows how much you know. Your boy can\'t even talk.'],
      ['a', 'That\'s the BEST part.'],
    ],
    A: [
      ['b', 'You lost your brother once, didn\'t you? In Termina.'],
      ['a', 'Yeah. I got him back. Nobody saw me cry, so don\'t tell anyone.'],
      ['b', 'Your secret\'s safe with me. Fairy\'s honour.'],
    ],
    S: [
      ['a', 'Okay. You\'re all right, princess.'],
      ['b', 'You\'re all right too, grumpy.'],
      ['a', 'If anyone hurts your Link, I\'ll yell at them until they cry.'],
      ['b', 'And if anyone hurts yours, I\'ll blind them with sparkles. Deal.'],
    ],
  },
  'ciela|spryte': {
    C: [
      ['a', 'Hello! I\'m Ciela. You\'re very bright!'],
      ['b', 'I\'m Spryte. And thank you. I know.'],
      ['a', 'Ha! I like you already.'],
    ],
    B: [
      ['b', 'You were a spirit the whole time? And you didn\'t know?'],
      ['a', 'I forgot. It happens to spirits, I think.'],
      ['b', 'I would never forget I was a princess.'],
    ],
    A: [
      ['a', 'Courage is a strange thing for a fairy to be the spirit of. We\'re so small.'],
      ['b', 'Small is how courage starts. Then you fly at a Moblin anyway.'],
      ['a', 'That\'s beautiful, Spryte!'],
    ],
    S: [
      ['b', 'Ciela, when you go back to being a spirit, will you forget me?'],
      ['a', 'Never. Spirits remember the people who were brave beside them.'],
      ['b', 'Then I\'ll be very, very brave. So you have lots to remember.'],
      ['a', 'You already are. Courage, princess.'],
    ],
  },
  'kass|sing': {
    C: [
      ['a', 'Ah! A fellow musician. That lute has a lovely tone.'],
      ['b', 'Your accordion is louder than my whole kingdom.'],
      ['a', 'Ha ha! The wind carries it, friend.'],
    ],
    B: [
      ['b', 'Your songs are riddles. Why not just say what you mean?'],
      ['a', 'Because a riddle makes the listener think. Then they remember.'],
      ['b', 'Hm. Mine make Moblins dance. Then they fall over.'],
      ['a', 'Also very memorable!'],
    ],
    A: [
      ['a', 'Shall we play together tonight? A duet, for the soldiers?'],
      ['b', 'Lute and accordion? It will be terrible.'],
      ['a', 'It will be wonderful. Terrible things often are.'],
    ],
    S: [
      ['b', 'Kass. That duet. Everyone cried.'],
      ['a', 'Good tears, I hope!'],
      ['b', 'The best kind. My kingdom has had no music since the war. I want to bring it back.'],
      ['a', 'Then I\'ll come and teach your children every song I know. A promise, from a bard to a princess.'],
    ],
  },
  'octavo|sing': {
    C: [
      ['a', 'A lute? How… quaint. Mine is golden.'],
      ['b', 'And mine is paid for.'],
      ['a', '…Touché, princess.'],
    ],
    B: [
      ['b', 'You put a whole kingdom to sleep with your music. Why?'],
      ['a', 'For love. For a woman who would not listen.'],
      ['b', 'Then you should have played better, not louder.'],
    ],
    A: [
      ['a', 'I have been thinking about what you said. About playing better.'],
      ['b', 'And?'],
      ['a', 'And I wrote something quiet. For once. Would you hear it?'],
      ['b', '…Play it, sorcerer.'],
    ],
  },
  'ganonCDI|ganonDiC': {
    C: [
      ['b', 'Hah! Another Ganon! What happened to your face? It\'s all… pointy.'],
      ['a', 'Ha ha ha ha! And you look like a pig in a dressing gown.'],
      ['b', 'A BOAR! In a ROBE!'],
    ],
    B: [
      ['a', 'You keep your monsters in a jar? How do you get them to come out?'],
      ['b', 'I yell at them. Do you keep yours in a pit?'],
      ['a', 'The Pit is for my enemies.'],
      ['b', 'Hmm. A jar AND a pit. We could do great things.'],
    ],
    A: [
      ['b', 'Every week, that brat Link beats me. Every week!'],
      ['a', 'Mine beat me with a sword that shoots beams, after eating three dinners.'],
      ['b', 'Heroes are disgusting.'],
      ['a', 'Ha! Agreed.'],
    ],
    S: [
      ['a', 'Together, we would have a jar for the monsters, a pit for the heroes, and all of Hyrule for ourselves.'],
      ['b', 'And we\'d take turns on the throne!'],
      ['a', 'Ha ha ha ha! Of course we would.'],
      ['b', 'You\'re lying.'],
      ['a', 'Of course I am. Partner.'],
    ],
  },
  'ganonDiC|wizzro': {
    C: [
      ['a', 'You there, ring-thing! Get in the jar!'],
      ['b', 'Hee hee hee… I don\'t think so. Jars are for lesser monsters.'],
      ['a', 'All monsters are lesser monsters! I\'m Ganon!'],
    ],
    B: [
      ['b', 'Your jar smells of magic. Old, hungry magic. Hee hee…'],
      ['a', 'Stop licking it!'],
      ['b', 'I wasn\'t licking it. I was… tasting it from a distance.'],
    ],
    A: [
      ['a', 'You know, ring-thing, you\'re a decent sorcerer. Creepy, but decent.'],
      ['b', 'Hee hee… and you are a decent master. Loud, but decent.'],
      ['a', 'If you ever want a job, the jar has room.'],
      ['b', 'Hee hee hee… we\'ll see.'],
    ],
  },
};
