// Support conversations: the CD-i mini pack (docs/cdi-pack.md section 6). Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  'linkCDI|zeldaCDI': {
    C: [
      ['b', 'Link. You\'re eating again.'],
      ['a', 'It\'s a long march, Zelda! A hero needs his strength.'],
      ['b', 'That\'s your third lunch.'],
      ['a', 'Then it\'s a very long march.'],
    ],
    B: [
      ['b', 'When Ganon took you, I went to Gamelon with a sword and a wand and no idea what I was doing.'],
      ['a', 'And you won.'],
      ['b', 'I won. I also got lost twice and fell in a moat.'],
      ['a', 'Ha! I fell in three. We should compare moats.'],
    ],
    A: [
      ['a', 'Do you ever miss being bored in the castle?'],
      ['b', 'Never. Do you?'],
      ['a', 'Gee… no. It sure was boring around there. Out here, everything tries to kill you, and I\'ve never felt better.'],
      ['b', 'You say the strangest romantic things.'],
    ],
    S: [
      ['a', 'Zelda, when this is over, I\'d like to — well — keep adventuring. With you.'],
      ['b', 'Not marriage? Father keeps hinting.'],
      ['a', 'Marriage AND adventuring. And dinner.'],
      ['b', '…That is the best proposal I have ever heard. Yes, Link.'],
    ],
  },
  'kingHarkinian|linkCDI': {
    C: [
      ['a', 'My boy! There you are. Have you eaten?'],
      ['b', 'Not yet, Your Majesty!'],
      ['a', 'Hah! Then we have something in common. Dinner!'],
    ],
    B: [
      ['a', 'You know, my boy, this peace is what all true warriors strive for.'],
      ['b', 'We\'re in the middle of a war, Your Majesty.'],
      ['a', 'Yes — and afterwards there will be peace, and a very large dinner. Strive for it!'],
    ],
    A: [
      ['a', 'I was a fool to go to Gamelon alone. Onkled smiled, and I believed him.'],
      ['b', 'You trusted a friend. That isn\'t foolish.'],
      ['a', 'Hmph. Kind of you. You sound like a son-in-law already.'],
      ['b', 'Your Majesty!'],
    ],
    S: [
      ['a', 'Link. When I am gone, Hyrule will need someone who isn\'t afraid of anything.'],
      ['b', 'I\'m afraid of lots of things. I just go anyway.'],
      ['a', 'Hah! That is the only kind of courage worth having. You have my blessing, my boy.'],
      ['b', 'Squadala, Your Majesty?'],
      ['a', 'Squadala! We\'re off!'],
    ],
  },
  'gwonam|linkCDI': {
    C: [
      ['a', 'Link, my boy, the hero we need — keep up with my carpet, and match my speed!'],
      ['b', 'Do you ever talk normally?'],
      ['a', 'Only when I sleep, and then very discreetly!'],
    ],
    B: [
      ['b', 'Why did you come to Hyrule for me? There must be heroes on Koridai.'],
      ['a', 'There were, my lad, but Ganon\'s grip was tight. I saw you in a vision, bored out of your mind, and thought: there is a boy who will fight.'],
      ['b', '…That\'s fair, actually.'],
    ],
    A: [
      ['a', 'My visions show me paths, but not which one is right. You choose them anyway, by day and by night.'],
      ['b', 'Does that bother you?'],
      ['a', 'It thrills me, Link! A seer who\'s never surprised is a seer whose spirit has died.'],
    ],
    S: [
      ['b', 'Gwonam, when the island\'s free, where will you go?'],
      ['a', 'Wherever you go! On my carpet, below, above — the place matters little, the company I love.'],
      ['b', 'That rhymed beautifully.'],
      ['a', 'I\'ve been working on it for weeks.'],
    ],
  },
  'linkCDI|morshu': {
    C: [
      ['a', 'Morshu! Can I get some bombs on credit? I\'ll pay you back after the battle.'],
      ['b', 'Sorry, Link. I can\'t give credit. Come back when you\'re a little — mmmmm — richer.'],
      ['a', 'I\'m in your ARMY.'],
      ['b', 'Mmmmm.'],
    ],
    B: [
      ['b', 'Lamp oil? Rope? Bombs? You want it? It\'s yours, my friend.'],
      ['a', 'As long as I have enough Rupees?'],
      ['b', 'You\'re learning.'],
    ],
    A: [
      ['a', 'You gave the soldiers free potions last night. I saw you.'],
      ['b', 'Those were samples.'],
      ['a', 'Forty samples?'],
      ['b', '…Don\'t tell anyone. It would ruin me.'],
    ],
  },
  'kingHarkinian|zeldaCDI': {
    C: [
      ['a', 'Zelda! My daughter! You came all this way!'],
      ['b', 'Of course I did, Father. You were kidnapped.'],
      ['a', 'Detained. Briefly. Over dinner.'],
    ],
    B: [
      ['b', 'You went to Gamelon without a single guard.'],
      ['a', 'Duke Onkled is an old friend!'],
      ['b', 'Duke Onkled sold you to Ganon.'],
      ['a', '…An old friend with very poor judgement.'],
    ],
    A: [
      ['a', 'When the Duke told me you were coming, I was afraid for you.'],
      ['b', 'And now?'],
      ['a', 'Now I am afraid for Ganon. Hah! That is my girl.'],
    ],
    S: [
      ['b', 'Father, I want to rule like you one day. Just — with more guards.'],
      ['a', 'You will rule better than me. You already think before you go to dinner.'],
      ['b', 'That\'s a very low bar.'],
      ['a', 'And you clear it every time! I am proud of you, Zelda.'],
    ],
  },
  'impaCDI|zeldaCDI': {
    C: [
      ['a', 'Child, you\'ve forgotten your cloak again.'],
      ['b', 'Impa, I\'m in the middle of a war.'],
      ['a', 'Wars are cold.'],
    ],
    B: [
      ['b', 'You knew I would go to Gamelon, didn\'t you? You packed my bag before I decided.'],
      ['a', 'The pyramid showed me. It shows me a great deal about you.'],
      ['b', 'Does it show you me winning?'],
      ['a', 'It shows you trying. That has always been enough.'],
    ],
    A: [
      ['a', 'When your mother passed, your father asked me to watch over you.'],
      ['b', 'You still do.'],
      ['a', 'I always will. Even when you no longer need it.'],
    ],
    S: [
      ['b', 'Impa, I don\'t think I ever thanked you. For all of it.'],
      ['a', 'Thank me by coming home, child. Every time.'],
      ['b', 'I promise.'],
      ['a', 'The pyramid says you\'ll keep it. For once, I don\'t need it to tell me.'],
    ],
  },
  'dukeOnkled|kingHarkinian': {
    C: [
      ['a', 'Your Majesty! I — I\'m sorry I failed you, my lord!'],
      ['b', 'Onkled! You handed me to Ganon!'],
      ['a', 'Failed you! Very, very sorry! Mercy!'],
    ],
    B: [
      ['b', 'Why, Onkled? We hunted together. I came to your daughter\'s wedding.'],
      ['a', 'He said he would burn Gamelon. Every village. I — I was afraid, my lord.'],
      ['b', '…You should have told me.'],
    ],
    A: [
      ['a', 'I kept your crown safe while you were in the dungeon. Polished it every night.'],
      ['b', 'You also tried to sell it.'],
      ['a', 'Only once! And I didn\'t go through with it!'],
      ['b', 'Hah! Very well. Polish it once more, and we\'ll call it even.'],
    ],
  },
  'dukeOnkled|ganonCDI': {
    C: [
      ['b', 'Onkled. My loyal little traitor.'],
      ['a', 'Lord Ganon! I — I serve the princess now. Truly.'],
      ['b', 'Ha ha ha ha! You serve whoever is closest to winning.'],
    ],
    B: [
      ['a', 'You promised me Hyrule\'s gold. I never saw a single Rupee.'],
      ['b', 'You saw your palace still standing. That was my gift.'],
      ['a', '…That is a very Ganon kind of gift.'],
    ],
    A: [
      ['b', 'Why do you still flinch when I speak?'],
      ['a', 'Because you are standing next to me, my lord, and I can see the Pit from here.'],
      ['b', 'Ha! At last, an honest answer from you.'],
    ],
  },
  'ganonCDI|goronu': {
    C: [
      ['b', 'Master. The dead of Koridai await your command.'],
      ['a', 'And they will wait a little longer. We fight beside these fools now.'],
      ['b', 'As you wish. I will try not to raise any of them by accident.'],
    ],
    B: [
      ['a', 'Of all my Faces, you were always the most patient, Goronu.'],
      ['b', 'The dead teach patience, master. They are never in a hurry.'],
      ['a', 'Ha ha ha! Then teach some to the living.'],
    ],
    A: [
      ['b', 'Do you regret losing Koridai, master?'],
      ['a', 'I regret losing. Koridai was only a place.'],
      ['b', 'Then let us not lose again.'],
    ],
    S: [
      ['a', 'When my power was sealed, Goronu, every other Face fled. You stayed in the dark with me.'],
      ['b', 'Where else would I go? I raised the dead for you before you were a king.'],
      ['a', 'Then stay. Whatever I am now, I would have you beside it.'],
      ['b', 'Always, master. Even after death. Especially after.'],
    ],
  },
  'ganonCDI|militron': {
    C: [
      ['b', 'My lord. My armour is yours, as ever.'],
      ['a', 'Your armour broke, Militron. On a boy with a sword.'],
      ['b', '…It was a very good sword.'],
    ],
    B: [
      ['a', 'Why do you never take off that helm?'],
      ['b', 'There is nothing underneath, my lord. There is only the armour.'],
      ['a', 'Ha! Then we are alike. Underneath me, there is only the darkness.'],
    ],
    A: [
      ['b', 'I have rebuilt the cracked plates. Stronger than before.'],
      ['a', 'Good. The next blade that strikes you should be the one that breaks.'],
      ['b', 'It will be, my lord. I swear it on every rivet.'],
    ],
  },
  'morshu|ravio': {
    C: [
      ['b', 'Hey there, Mister Merchant! Want to rent a Bomb Rod? Very reasonable!'],
      ['a', 'Rent? Mmmmm. I sell. Rupees only.'],
      ['b', 'Oh, I take Rupees! Just… back, eventually.'],
    ],
    B: [
      ['a', 'You let people use your goods and then take them back when they fall?'],
      ['b', 'Repossession! It\'s all in the contract.'],
      ['a', 'Mmmmm. I respect the contract.'],
    ],
    A: [
      ['b', 'You know, we could go into business. Your stock, my rentals.'],
      ['a', 'You want it? It\'s yours, my friend.'],
      ['b', 'Really?!'],
      ['a', 'As long as you have enough Rupees.'],
    ],
    S: [
      ['b', 'Morshu, I\'ve got to ask. Why do you never give credit?'],
      ['a', 'Because once, long ago, I did. To a boy in green.'],
      ['b', 'And he never paid you back?'],
      ['a', 'He saved my village. Then I gave credit to the next one, and he didn\'t. A merchant must remember both.'],
      ['b', '…That\'s deep, partner. Rentals and sales — let\'s shake on it.'],
    ],
  },
  'beedle|morshu': {
    C: [
      ['a', 'Thank you so much for shopping! Oh — you\'re a merchant too!'],
      ['b', 'Lamp oil? Rope? Bombs?'],
      ['a', 'I have those! And bait! And Joy Pendants!'],
      ['b', 'Mmmmm. Competition.'],
    ],
    B: [
      ['a', 'I give points to my best customers. They come back for more!'],
      ['b', 'Points? Not Rupees?'],
      ['a', 'Points become discounts! Discounts become loyalty!'],
      ['b', '…Mmmm. Interesting.'],
    ],
    A: [
      ['b', 'I tried your points idea. Customers love it.'],
      ['a', 'Oh, I\'m so glad! Did you give credit, too?'],
      ['b', 'Never.'],
      ['a', 'That\'s fine! Points are better than credit anyway.'],
    ],
    S: [
      ['a', 'Morshu, let\'s open a shop together after the war. A great big one, with a ship!'],
      ['b', 'A ship? Mmmmm.'],
      ['a', 'We\'d sail everywhere! Lamp oil on every island!'],
      ['b', 'You want it? It\'s yours, my friend. Partner.'],
    ],
  },
  'morshu|tingle': {
    C: [
      ['b', 'Tingle, tingle! Kooloo-limpah! Want to buy a map, Mister Round?'],
      ['a', 'A map? How much?'],
      ['b', 'Five hundred Rupees!'],
      ['a', '…Mmmmm. Sorry. I can\'t give credit — and I don\'t take it either.'],
    ],
    B: [
      ['a', 'Your maps are very good. I followed one to a cave full of lamp oil.'],
      ['b', 'Tingle knew it! Tingle always knows!'],
      ['a', 'Still too expensive.'],
    ],
    A: [
      ['b', 'Tingle will sell you a map for only four hundred Rupees, because you are Tingle\'s friend!'],
      ['a', 'Three hundred.'],
      ['b', 'Three hundred and fifty, and you call Tingle "Mister Fairy".'],
      ['a', '…Mmmmm. Deal, Mister Fairy.'],
    ],
    S: [
      ['a', 'Tingle. I put your maps on my counter. They sell well.'],
      ['b', 'Really?! Tingle is a real merchant now!'],
      ['a', 'You always were. A merchant is someone who believes in what he sells.'],
      ['b', 'Kooloo-limpah! Tingle will never forget this, Mister Round!'],
    ],
  },
  'frederick|morshu': {
    C: [
      ['a', '♪ Welcome to my shop, my friend~ ♪'],
      ['b', 'Mmmmm. You sing your prices?'],
      ['a', '♪ Every one of them~ ♪'],
      ['b', 'I just say them.'],
    ],
    B: [
      ['b', 'Lamp oil… rope… bombs…'],
      ['a', 'Morshu! That was almost a melody!'],
      ['b', 'It was not.'],
      ['a', '♪ Lamp oil, rope and bombs~ ♪ See? It was!'],
    ],
    A: [
      ['a', 'Customers buy more when they\'re happy. And they\'re happy when they sing along.'],
      ['b', 'Customers buy more when they have enough Rupees.'],
      ['a', 'Then let them sing until they find some!'],
    ],
    S: [
      ['b', 'Frederick. I have written a song.'],
      ['a', 'You have?!'],
      ['b', '♪ You want it? It\'s yours, my friend… as long as you have enough Rupees… ♪'],
      ['a', 'Morshu, that\'s beautiful. That\'s the most beautiful jingle I\'ve ever heard. Let\'s sing it together, every day!'],
    ],
  },
  'gwonam|kaepora': {
    C: [
      ['b', 'Hoo hoo! A man who flies without wings. How curious.'],
      ['a', 'An owl who talks, and talks, and talks — how curious too, on our long walks!'],
      ['b', 'Hoo. You rhyme. Do you want to hear that again?'],
    ],
    B: [
      ['a', 'You give the young hero the same advice twice. Why so, my feathered friend, why so?'],
      ['b', 'Because the young never listen the first time. Hoo hoo.'],
      ['a', 'Ha! That I know too well. Mine never listens at all!'],
    ],
    A: [
      ['b', 'You see visions. I see from the sky. We both see the boy\'s path before he does.'],
      ['a', 'And neither of us can walk it for him, though we try and try.'],
      ['b', 'Hoo. That is the burden of a guide.'],
    ],
    S: [
      ['a', 'Old owl, shall we fly together tonight, over the camp, under the moonlight?'],
      ['b', 'Hoo hoo! I would like that. It is lonely, guiding from above.'],
      ['a', 'Not anymore, my friend. Now there are two of us, carpet and dove — or owl, I suppose, but owl doesn\'t rhyme.'],
      ['b', 'Hoo! It doesn\'t need to.'],
    ],
  },
  'gwonam|tingle': {
    C: [
      ['b', 'Mister Flying Man! Tingle wants to fly too! Tingle has a balloon!'],
      ['a', 'A balloon of red, you say? It floats, my friend, but sways away!'],
      ['b', 'It sways a lot, yes.'],
    ],
    B: [
      ['a', 'Climb aboard my carpet, little man in green — the finest view you\'ve ever seen!'],
      ['b', 'Kooloo-limpah! Tingle can see the whole island! Tingle must draw a map!'],
      ['a', 'Draw it fast, my friend, the wind is keen!'],
    ],
    A: [
      ['b', 'Tingle drew a map of everywhere we flew. Tingle will sell it for… free. For you.'],
      ['a', 'Free! From you! What magic is this, what wondrous thing, what shining bliss?'],
      ['b', 'Friendship, Mister Flying Man. It\'s called friendship.'],
    ],
  },
  'kingDaphnes|kingHarkinian': {
    C: [
      ['b', 'Hah! Another King of Hyrule! Have you eaten, Your Majesty?'],
      ['a', 'Not for… quite some time, I\'m afraid. My kingdom lies beneath the sea.'],
      ['b', 'Then you must be starving! Dinner!'],
    ],
    B: [
      ['a', 'You laugh a great deal, King Harkinian. Even in war.'],
      ['b', 'A king who cannot laugh makes his soldiers afraid. A king who laughs makes them brave!'],
      ['a', 'I wish I had laughed more. Before the flood.'],
    ],
    A: [
      ['b', 'Your kingdom drowned, and you stayed with it. That is a king.'],
      ['a', 'You went to Gamelon alone for a friend. That is a king too.'],
      ['b', 'A foolish king!'],
      ['a', 'All kings are foolish for something, my friend.'],
    ],
    S: [
      ['a', 'If my Hyrule had had a king like you, perhaps it would not have needed to be sunk.'],
      ['b', 'Nonsense. It had you. And it raised heroes enough to sail the whole sea.'],
      ['a', '…Thank you, Harkinian. Truly.'],
      ['b', 'Now. Dinner. Kings first!'],
    ],
  },
  'kingHarkinian|kingRhoam': {
    C: [
      ['a', 'Another king! Splendid! Do you hunt? Do you feast?'],
      ['b', 'I… did, once. Before the Calamity.'],
      ['a', 'Then we shall again! Hah!'],
    ],
    B: [
      ['b', 'Your daughter fights beside you. Mine fought alone for a hundred years.'],
      ['a', 'Did you tell her you were proud of her?'],
      ['b', 'Too late. Far too late.'],
      ['a', 'Then tell her now. It is never too late to say it to a daughter.'],
    ],
    A: [
      ['a', 'I was hard on Zelda too, once. I wanted her safe.'],
      ['b', 'And?'],
      ['a', 'And she went to Gamelon anyway, and saved me. Daughters do not listen, Rhoam. Thank the goddesses.'],
    ],
    S: [
      ['b', 'You make it look easy, Harkinian. Being a king and a father both.'],
      ['a', 'It isn\'t. I simply eat a great deal, and laugh, and hope.'],
      ['b', '…Perhaps I will try the laughing.'],
      ['a', 'Start with dinner! The laughing comes after. Hah!'],
    ],
  },
  'goronu|igosDuIkana': {
    C: [
      ['b', 'You command the dead, necromancer. I am the dead. Do you think to command me?'],
      ['a', 'I would not dare, King of Ikana. I only raise those who wish to rise.'],
      ['b', 'Hmph. A courteous sorcerer. Strange times.'],
    ],
    B: [
      ['a', 'Your servants reassemble themselves. Mine must be called each time.'],
      ['b', 'Mine remember their oath. Yours remember nothing.'],
      ['a', '…Then I will teach them an oath.'],
    ],
    A: [
      ['b', 'You call the dead your subjects. But who rules you, Goronu?'],
      ['a', 'Once, Ganon. Now… I am not sure.'],
      ['b', 'Then rule yourself. It is harder than ruling the dead.'],
    ],
    S: [
      ['a', 'King Igos. Would you teach me how a kingdom of the dead keeps its honour?'],
      ['b', 'You would learn from a king who failed his people?'],
      ['a', 'I would learn from a king who never stopped standing guard over them.'],
      ['b', '…Very well. Kneel, necromancer. Ikana has a new knight.'],
    ],
  },
  'militron|nabooru#ironKnuckleNabooru': {
    C: [
      ['b', '(The Iron Knuckle raises its axe. Behind the visor, a voice: "…Another one in armour.")'],
      ['a', 'You fight well, armoured one. Who forged you?'],
      ['b', '"Nobody forged me. Somebody put me in here."'],
    ],
    B: [
      ['a', 'My armour is all I am. Is it so with you?'],
      ['b', '"No. There\'s a Gerudo in here, and she\'s furious."'],
      ['a', '…I envy you.'],
    ],
    A: [
      ['b', '"When the spell breaks, I\'m taking this helmet off and throwing it in a lake."'],
      ['a', 'And if mine broke, there would be nothing left.'],
      ['b', '"Then don\'t let it. Be the armour that chose a side. That\'s something, at least."'],
    ],
  },
  'ganonCDI|ganondorf': {
    C: [
      ['b', 'So. This is what I look like in another age. Horns, claws — and that laugh.'],
      ['a', 'Ha ha ha ha! And this is what I look like in another age. Small.'],
      ['b', 'Choose your next words carefully, demon.'],
    ],
    B: [
      ['a', 'You were a king of thieves, they say. I was a prince of darkness.'],
      ['b', 'And you were beaten by a boy who complained he was bored.'],
      ['a', '…You were beaten by a boy who played the ocarina.'],
      ['b', 'Hm.'],
    ],
    A: [
      ['b', 'Every age, we rise. Every age, a hero stops us.'],
      ['a', 'And every age we try again. Do you never tire of it?'],
      ['b', 'Never. Do you?'],
      ['a', 'Ha! Never.'],
    ],
    S: [
      ['b', 'If the Triforce ever chose us both, which of us would hold it?'],
      ['a', 'Whichever was left standing.'],
      ['b', 'Then let us agree to stand together, and see who falls.'],
      ['a', 'Ha ha ha ha! At last, a version of me worth talking to. Agreed, King of Thieves.'],
    ],
  },
};
