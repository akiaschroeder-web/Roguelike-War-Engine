// Support conversations: Hyrule Warriors & Cadence of Hyrule (part 1: the pack's own pairs). Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  'cia|lana': {
    C: [
      ['b', "So. You're marching with us now."],
      ['a', "Don't look at me like that. I know what I did."],
      ['b', "I'm not looking at you like anything! I'm just… looking."],
      ['a', 'You look at me the way a mirror would. That is worse.'],
    ],
    B: [
      ['b', 'I used to dream your dreams, you know. Before we split. Watching him, every age.'],
      ['a', 'Then you know why I fell.'],
      ['b', 'I know why you were lonely. Falling was a choice.'],
      ['a', '…You always did keep the easy half.'],
    ],
    A: [
      ['a', 'When the Gates closed, I thought I would vanish. That only you would be left.'],
      ['b', "I thought so too. I didn't want that."],
      ['a', 'Why not? I would have, in your place.'],
      ['b', "Because then I'd be half a person forever. I'd rather have my other half grumpy."],
    ],
    S: [
      ['a', 'If we became one again, would you want it?'],
      ['b', "Not yet. I think we both need to learn to be whole on our own first."],
      ['a', 'And then?'],
      ['b', "Then we'll guard time together. Properly. Two halves, one watch."],
      ['a', '…Then I will try to be worth the other half.'],
    ],
  },
  'lana|linkle': {
    C: [
      ['b', "You're the sorceress! The one with the walls! Can you make me a wall to stand on? I want to see where we are."],
      ['a', "We're in the camp. The camp is right here."],
      ['b', 'Right. But which way is the camp from the camp?'],
      ['a', '…I like you already.'],
    ],
    B: [
      ['a', "Linkle, you walked into my Sorcery Wall three times today."],
      ['b', "It was in the way of my shortcut!"],
      ['a', 'It was the shortcut. I made it into a bridge for you.'],
      ['b', 'Oh! …That was nice of you. I went around it.'],
    ],
    A: [
      ['b', "Do you think I'm really the hero? Everyone laughs when I say it."],
      ['a', "I've watched heroes for a long time. They mostly say they aren't one."],
      ['b', 'So I should stop saying it?'],
      ['a', "No. You should keep running toward the danger like you do. That's the part that counts."],
    ],
    S: [
      ['b', 'I drew you a map! Of the whole valley! So you never get lost either.'],
      ['a', 'Linkle, this map is upside down.'],
      ['b', 'Then you hold it upside down. It works for me!'],
      ['a', "…I'm keeping it forever. Upside down."],
    ],
  },
  'cia|volga': {
    C: [
      ['b', 'You promised me strong opponents, sorceress.'],
      ['a', 'And have I not delivered them?'],
      ['b', 'You delivered cowards in armour. I want warriors.'],
    ],
    B: [
      ['a', 'Why do you still follow me, Volga? The Gates are closed. There is nothing I can pay you.'],
      ['b', "I follow strength. You are stronger since you stopped lying to yourself."],
      ['a', 'That is a strange compliment.'],
    ],
    A: [
      ['b', 'When you fell, you did not beg. I respect that.'],
      ['a', 'I wanted to.'],
      ['b', 'Wanting is not doing. Fight beside me, and I will guard your back as I guarded your gate.'],
    ],
  },
  'cia|wizzro': {
    C: [
      ['b', 'Hee hee… my lady, the troops are so bright and cheerful. May I eat one?'],
      ['a', 'No.'],
      ['b', 'A small one?'],
      ['a', 'Wizzro.'],
    ],
    B: [
      ['a', "You never wanted to serve me. You wanted my magic."],
      ['b', 'Can I not want both, my lady? A ring loves the hand that wears it.'],
      ['a', 'A ring strangles the hand that wears it, in your case.'],
    ],
    A: [
      ['b', 'You could have thrown me away when the war ended.'],
      ['a', 'I know what it is to be something no one wants.'],
      ['b', "…Hee. That's the nicest thing anyone has said to a ring."],
    ],
  },
  'volga|wizzro': {
    C: [
      ['b', 'The dragon man smells of smoke. I hate smoke. It clouds the gems.'],
      ['a', 'Then stay away from me, ring.'],
      ['b', 'I am a sorcerer! …Formerly.'],
    ],
    B: [
      ['a', 'You hid behind me at the last battle.'],
      ['b', 'I stood behind you. Strategically. You are very large and very fireproof.'],
      ['a', 'Then stand there and cast. I will hold them.'],
    ],
    A: [
      ['b', "You caught that arrow meant for me. Why? I'm only a ring."],
      ['a', 'You fought. That is enough to earn a shield.'],
      ['b', '…Hee. Fine. Next time I curse the archer first.'],
    ],
  },
  'sooga|terrako': {
    C: [
      ['b', '(Beep. Beep beep.)'],
      ['a', 'The little machine. You followed me from the training grounds.'],
      ['b', '(Beep!)'],
      ['a', 'I do not take students.'],
    ],
    B: [
      ['a', 'You stand where I cannot see. Clever.'],
      ['b', '(Proud beeping.)'],
      ['a', 'That is how the Unseeing Eye is taught. You learned it by watching.'],
    ],
    A: [
      ['b', '(A long, soft beep, and a nudge against his leg.)'],
      ['a', 'You stepped in front of a blade meant for me.'],
      ['a', '…I was born to serve the Calamity. You were built to stop it. Perhaps I prefer your purpose.'],
    ],
  },
  'harbingerGanon|terrako': {
    C: [
      ['b', '(Worried beeping.)'],
      ['a', '(A low, broken whine. Pink sparks drift from its eye.)'],
      ['b', '(Beep? Beep beep?)'],
    ],
    B: [
      ['n', 'Terrako rolls up beside the black Guardian and taps it. It flinches, but does not fire.'],
      ['b', '(Beep.)'],
      ['a', '(Static. Then, very faintly: a single beep, almost white.)'],
    ],
    A: [
      ['b', '(Terrako projects a picture: two small Guardians, both white, in a bright workshop.)'],
      ['a', '(The pink in its eye flickers and dims.)'],
      ['b', '(Beep. Beep!)'],
    ],
    S: [
      ['n', 'At dawn the two small Guardians sit together on the ridge.'],
      ['a', '(Its shell is still black. But the flames in its eye burn pale blue for a moment.)'],
      ['b', '(Happy, very loud beeping.)'],
      ['n', 'Neither of them moves until the sun is fully up.'],
    ],
  },
  'astor|harbingerGanon': {
    C: [
      ['a', 'My little harbinger. You still answer to me, at least.'],
      ['b', '(A whir. Its eye turns toward him.)'],
      ['a', 'Good. Fate needs its instruments.'],
    ],
    B: [
      ['b', '(It hovers between Astor and a wounded soldier, and does not move.)'],
      ['a', 'You are shielding them? That was not foretold.'],
      ['b', '(Whir.)'],
    ],
    A: [
      ['a', 'You came from a future where I won. Was it worth winning?'],
      ['b', '(It shows him ash. Only ash.)'],
      ['a', '…I see.'],
    ],
    S: [
      ['a', 'I spent my life reading a prophecy. You are the only one who ever showed me its ending.'],
      ['b', '(A soft whir, and it settles on his shoulder.)'],
      ['a', 'Then let us write a different one, you and I.'],
    ],
  },
  'astor|calamityGanonManifested': {
    C: [
      ['a', 'Master. You wear a shape at last.'],
      ['b', '(The Malice turns its head. It does not know the word master.)'],
      ['a', 'You will learn it.'],
    ],
    B: [
      ['b', '(It reaches for Astor\'s orb, and the orb leaps toward it.)'],
      ['a', 'No! That is mine — I gathered every drop!'],
      ['b', '(It lets go. It seems almost curious.)'],
    ],
    A: [
      ['a', "I thought I served you. I think now I only fed you."],
      ['b', '(A low rumble. Malice pools around its feet, then stops spreading.)'],
      ['a', 'Perhaps that is restraint. Perhaps I am still a fool.'],
    ],
  },
  'calamo|knightConstruct': {
    C: [
      ['a', 'Yahaha! I followed you all the way here and you never noticed!'],
      ['b', 'I noticed.'],
      ['a', 'You did?! Then why didn\'t you say anything?'],
      ['b', 'You seemed to be enjoying it.'],
    ],
    B: [
      ['a', "Want some fruit? This one's spicy. This one's cold. This one goes zap."],
      ['b', 'I do not eat.'],
      ['a', 'You could fuse it to your sword!'],
      ['b', '…That is a sound tactical idea.'],
    ],
    A: [
      ['a', "When the war's over, where will you go? Back to sleep in a ruin?"],
      ['b', 'Constructs wait for orders.'],
      ['a', "Then here's an order: come walk the forest with me. There's so much you haven't seen."],
      ['b', 'Acknowledged.'],
    ],
    S: [
      ['b', 'Calamo. I have made a list of places to wander.'],
      ['a', 'You made a list?! For fun?'],
      ['b', 'It is very long. I estimate one hundred years.'],
      ['a', 'Yahaha! Then we\'d better get started!'],
    ],
  },
  'forbiddenConstruct|knightConstruct': {
    C: [
      ['b', 'You wear my shape.'],
      ['a', '(Red flame gutters where a face should be.)'],
      ['b', 'Who made you?'],
    ],
    B: [
      ['a', '(It stands beside the Knight Construct at the watch, and copies the way it holds its sword.)'],
      ['b', 'Your grip is wrong. Like this.'],
      ['a', '(It adjusts. The flame burns a little steadier.)'],
    ],
    A: [
      ['b', 'I was given light. You were given Gloom. Neither of us chose.'],
      ['a', '(A grinding sound, like a word that will not come.)'],
      ['b', 'Then choose now. You are here. That is already a choice.'],
    ],
    S: [
      ['n', 'The two constructs spar until the camp is asleep. Neither wins.'],
      ['a', '(The red flame flickers — gold for a heartbeat.)'],
      ['b', 'Brother.'],
      ['a', '(It lowers its sword, and nods.)'],
    ],
  },
  'agraston|raphica': {
    C: [
      ['b', 'You took the high road again, Agraston. Straight through the boulders.'],
      ['a', 'GORO! There was a road?'],
      ['b', 'There is now.'],
    ],
    B: [
      ['a', 'Little bird! You fly so high. Can you see the volcano from up there?'],
      ['b', 'I can see everything from up there. Including you, falling asleep at your post.'],
      ['a', 'Resting my eyes, brother! A Goron rests like a mountain.'],
    ],
    A: [
      ['b', 'When the Demon King\'s army broke our line, you stood in the gap alone.'],
      ['a', 'Somebody had to. You were busy shooting the sky clean.'],
      ['b', 'I would have come down for you. I want you to know that.'],
    ],
    S: [
      ['a', 'When this war is ended, come to the mountain. I\'ll cook you rock roast.'],
      ['b', 'I can\'t eat rock, Agraston.'],
      ['a', 'Then I\'ll cook you something soft and watch you eat it. That\'s friendship!'],
      ['b', '…That\'s friendship.'],
    ],
  },
  'qia|raphica': {
    C: [
      ['b', 'Your spear-dance scattered half my arrows today.'],
      ['a', 'Then aim around the water, wind-sister.'],
      ['b', 'The water was where I was aiming!'],
    ],
    B: [
      ['a', 'You never land in the rain. Do you dislike being wet?'],
      ['b', 'Rito feathers take a day to dry. You Zora have it easy.'],
      ['a', 'Then fly over the river at dusk. I\'ll keep the current calm for you.'],
    ],
    A: [
      ['b', 'Your water caught me when my wing was hit. I owe you a life.'],
      ['a', 'The water caught you. I only asked it to.'],
      ['b', 'Then thank the water for me, and keep the rest yourself.'],
    ],
  },
  'ardi|raphica': {
    C: [
      ['a', 'You fly too slow, bird. My kick got there first.'],
      ['b', 'You jumped off my back to get there.'],
      ['a', 'Details.'],
    ],
    B: [
      ['b', 'Why do you always fight in the storm?'],
      ['a', 'The lightning likes me. Your wind brings it closer.'],
      ['b', 'So I\'m your weather.'],
      ['a', 'You\'re my weather.'],
    ],
    A: [
      ['a', 'Race me. Wind against thunder, from here to the ridge.'],
      ['b', 'Thunder always comes after the lightning.'],
      ['a', 'Then I\'ll be the lightning. Go!'],
    ],
  },
  'agraston|qia': {
    C: [
      ['b', 'You walked through my healing pool, Agraston. It is now steam.'],
      ['a', 'GORO! Sorry! It felt very nice, though.'],
    ],
    B: [
      ['a', 'Your waters cool my stone. After a long fight, that\'s the best feeling.'],
      ['b', 'Then sit still and let me work, you great boiling rock.'],
      ['a', 'Sitting! Very still! Like a mountain!'],
    ],
    A: [
      ['b', 'You took a blade meant for one of my people. Why?'],
      ['a', 'Gorons are hard. Zora are soft. Simple maths!'],
      ['b', 'Then let me be the one who mends you, every time.'],
    ],
  },
  'agraston|ardi': {
    C: [
      ['b', 'Arm wrestle. Now.'],
      ['a', 'Ha! Little sister, you can\'t win against a Goron.'],
      ['b', 'Who said I\'m using my arm?'],
    ],
    B: [
      ['a', 'Your lightning kicked me clear across the camp!'],
      ['b', 'You said I couldn\'t win.'],
      ['a', '…I said that. Rematch!'],
    ],
    A: [
      ['b', 'You are the only one who\'ll spar with me at full strength.'],
      ['a', 'Because you\'re the only one who won\'t break! Proud of you, sister.'],
      ['b', '…Don\'t say that so loudly.'],
    ],
  },
  'ardi|qia': {
    C: [
      ['a', 'Water and lightning. Bad idea, standing this close.'],
      ['b', 'Then the enemy should stand between us.'],
      ['a', '…Oh. Oh, I like you.'],
    ],
    B: [
      ['b', 'You charge in first every time. It worries me.'],
      ['a', 'Somebody has to set the storm off.'],
      ['b', 'And somebody has to bring you home afterwards. That is always me.'],
    ],
    A: [
      ['a', 'When I was a girl, the desert never rained. I\'d never seen this much water before the war.'],
      ['b', 'And now?'],
      ['a', 'Now I can\'t imagine a storm without it. Without you.'],
    ],
    S: [
      ['b', 'After the Sealing, the others will go home. Will you?'],
      ['a', 'The desert will wait. I\'d rather stay where the storms are.'],
      ['b', 'Then stay with the water. It will always catch you.'],
      ['a', 'And I\'ll always light it up.'],
    ],
  },
  'cadence|octavo': {
    C: [
      ['a', 'You\'re the guy who put the whole kingdom to sleep. With a lute.'],
      ['b', 'It is a very good lute.'],
      ['a', 'I punched you for it. Twice.'],
      ['b', 'In time with the beat, at least.'],
    ],
    B: [
      ['b', 'You hum when you dig. Always in four-four.'],
      ['a', 'Is that bad?'],
      ['b', 'It is charming. Try three-four. The shovel will thank you.'],
    ],
    A: [
      ['a', 'Why\'d you do it? The sleep spell, the monsters, all of it.'],
      ['b', 'Someone I loved left. I thought if I owned the music, she would have to come back to it.'],
      ['a', 'That\'s not how music works.'],
      ['b', 'No. You taught me that, actually.'],
    ],
    S: [
      ['b', 'I wrote a song for you. It is about a girl who falls into a strange land and saves it anyway.'],
      ['a', 'Is there a drum part?'],
      ['b', 'There is nothing but drum part.'],
      ['a', 'Then play it. I\'ll dance.'],
    ],
  },
  'cadence|yves': {
    C: [
      ['b', 'Excuse me! Miss! Are you the hero?'],
      ['a', 'Depends who\'s asking. And how small they are.'],
      ['b', 'Very small! But very brave!'],
    ],
    B: [
      ['a', 'You hid in the grass for the whole fight.'],
      ['b', 'I was scouting! …And hiding. But mostly scouting!'],
      ['a', 'You spotted the Lizalfos before I did. That\'s good scouting.'],
    ],
    A: [
      ['b', 'Everyone steps over me. You never do.'],
      ['a', 'I fell into a whole world once. I know what it\'s like to be the small one.'],
      ['b', 'Then we can be small together!'],
    ],
    S: [
      ['a', 'Yves, you jumped in front of a Moblin for me.'],
      ['b', 'It was a very big Moblin. I was very scared.'],
      ['a', 'That\'s what brave means, buddy.'],
      ['b', '…Can I ride on your shoulder for the march?'],
      ['a', 'You\'ve earned it.'],
    ],
  },
  'cadence|frederick': {
    C: [
      ['b', '♪ Welcome, welcome, valued customer~ ♪'],
      ['a', 'I\'m not buying anything.'],
      ['b', '♪ Everyone says that at first~ ♪'],
    ],
    B: [
      ['a', 'How do you keep finding us? We\'re in a dungeon.'],
      ['b', 'A good shopkeeper is always one floor ahead. And singing.'],
      ['a', 'That explains the echo.'],
    ],
    A: [
      ['b', 'You paid full price for that potion. Nobody pays full price.'],
      ['a', 'You looked like you needed it more than me.'],
      ['b', '…♪ Discount for life, discount for life~ ♪'],
    ],
  },
  'necrodancer|octavo': {
    C: [
      ['a', 'My protégé. You stole my rhythm and called it your own.'],
      ['b', 'I borrowed a beat. You stole a kingdom\'s heart.'],
      ['a', 'A fair trade, I thought.'],
    ],
    B: [
      ['b', 'Your music only ever had one note: obedience.'],
      ['a', 'Obedience is a very danceable note.'],
      ['b', 'Not to anyone who wanted to dance.'],
    ],
    A: [
      ['a', 'Without my baton, I hear nothing. The world is silent.'],
      ['b', 'Then listen to the camp. Boots, laughter, a fire. It is a song too.'],
      ['a', '…Off the beat. Terribly off the beat. I rather like it.'],
    ],
  },
};
