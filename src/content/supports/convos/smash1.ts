// Support conversations: the Super Smash Bros. pack (docs/smash-pack-spec.md section 25), the franchise pairs.
// Keys are sorted (`a|b`): 'a' speaks for the first id, 'b' for the second. Not canon.
type Line = ['a' | 'b' | 'n', string];
type Set = Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>;
/** Written with the speakers the other way round. */
const swap = (c: Set): Set => Object.fromEntries(Object.entries(c).map(([r, ls]) => [r, ls!.map(([w, t]) => [w === 'a' ? 'b' : w === 'b' ? 'a' : 'n', t] as Line)]));

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  'luigi|mario': {
    C: [['b', 'Luigi! Another world, another castle. Ready?'], ['a', 'Ready-ish. Is it haunted?'], ['b', 'Probably not!'], ['a', 'You always say that.']],
    B: [['a', 'Mario, why do they always call it the Mario Bros. and not the Luigi Bros.?'], ['b', 'Because you\'d never let them put your name first.'], ['a', '...That\'s fair.']],
    A: [['b', 'Back at the castle, when the ghosts had me in that painting... you came alone.'], ['a', 'You\'d have done it for me.'], ['b', 'Every time, little brother.']],
    S: [['a', 'Let\'s-a go?'], ['b', 'Let\'s-a go! Together!'], ['n', 'The brothers jump at exactly the same moment, as they always have.']],
  },
  'mario|peach': {
    C: [['b', 'Mario! I wasn\'t kidnapped this time. I came on purpose.'], ['a', 'Mamma mia! That\'s a first!'], ['b', 'Don\'t get used to it.']],
    B: [['a', 'Princess, do you ever get tired of the castle?'], ['b', 'Of the castle, no. Of being rescued from it, a little.'], ['a', 'Then this time, you rescue me.']],
    A: [['b', 'You always get a cake afterwards. Did you know I bake it myself?'], ['a', 'I thought the Toads made it!'], ['b', 'Every single one was mine.']],
    S: [['a', 'When this is over, the cake is on me.'], ['b', 'You can\'t bake.'], ['a', 'I\'ll learn.'], ['b', 'Then I\'ll wait. Not in a tower, this time.']],
  },
  'bowser|mario': swap({
    C: [['a', 'Bowser. Of course it\'s you.'], ['b', 'GWAHAHA! Don\'t look so surprised, plumber.'], ['a', 'I\'m not surprised. I\'m tired.']],
    B: [['b', 'Hey. Plumber. In this world... we\'re on the same side, right?'], ['a', 'For now.'], ['b', 'Hmph. For now.'], ['n', 'Neither moves first, out of habit.']],
    A: [['a', 'You saved Luigi back there.'], ['b', 'He was in MY way. That\'s all.'], ['a', 'Thanks, Bowser.'], ['b', 'Don\'t thank me! It\'s weird!']],
    S: [['b', 'When we get home, I\'m kidnapping her again. You know that.'], ['a', 'And I\'ll stop you.'], ['b', 'Good. It wouldn\'t be any fun otherwise.'], ['a', 'See you at the castle, Bowser.']],
  }),
  'daisy|luigi': swap({
    C: [['b', 'Hi, I\'m Daisy! You\'re the green one!'], ['a', 'I\'m Luigi! The green one, yes.'], ['b', 'The better one, I heard.'], ['a', 'You... heard that?']],
    B: [['a', 'Daisy, you don\'t seem scared of anything.'], ['b', 'I\'m scared of plenty! I just yell at it.'], ['a', 'I\'ll try that with the next ghost.']],
    A: [['b', 'You went back into that mansion three times. For your brother.'], ['a', 'Somebody had to.'], ['b', 'That\'s the bravest thing I\'ve ever heard.']],
    S: [['a', 'Daisy, would you... play tennis with me? When we\'re home?'], ['b', 'Luigi, I\'d play tennis with you on the moon.'], ['a', 'Let\'s keep it on Earth. I get space-sick.']],
  }),
  'bowser|bowserJr': {
    C: [['b', 'Papa! Look, I painted the whole stage!'], ['a', 'GWAHAHA! That\'s my boy!']],
    B: [['a', 'Junior. That last fight was close. Stay behind me next time.'], ['b', 'But I\'m strong too, Papa!'], ['a', 'I know. That\'s why I want you behind me. Strong things last longer.']],
    A: [['b', 'Papa, is Mama ever coming back?'], ['n', 'Bowser is quiet for a long moment.'], ['a', 'You\'ve got me, Junior. You\'ve always got me.']],
    S: [['b', 'When I\'m big, I\'m gonna be the Koopa King too!'], ['a', 'Better than me, I bet.'], ['b', 'No way. Nobody\'s better than you.'], ['a', '...Get in the Clown Car. We\'ve got a world to conquer.']],
  },
  'luma|rosalina': {
    C: [['a', 'Mama! Mama! Look!'], ['b', 'I see, little one. That was very brave.']],
    B: [['b', 'Stay close to me, little star. This world is strange.'], ['a', 'You\'re not strange, Mama. So I\'m not scared.']],
    A: [['a', 'Mama, will I become a planet one day?'], ['b', 'One day. Or a galaxy, if you like.'], ['a', 'I want to be next to you.'], ['b', 'Then you\'ll be my brightest star.']],
    S: [['b', 'Whatever happens on this battlefield, I will find you.'], ['a', 'And I\'ll find you first!'], ['n', 'The Luma spins happily around Rosalina\'s wand.']],
  },
  'diddyKong|donkeyKong': {
    C: [['b', 'Diddy! Bananas?'], ['a', 'Bananas!'], ['n', 'That settles it.']],
    B: [['a', 'DK, you think they have banana trees here?'], ['b', 'If not, we plant some.']],
    A: [['b', 'You came back for me on Crocodile Isle. Alone, with a jetpack.'], ['a', 'You\'d have done it for me.'], ['b', 'I would. I did. You\'re family, little buddy.']],
    S: [['a', 'Kong Family?'], ['b', 'Kong Family.'], ['n', 'They bump fists so hard a barrel falls off a ledge somewhere.']],
  },
  'donkeyKong|kingKRool': {
    C: [['b', 'Well, well. The ape who stole my... everything.'], ['a', 'It was my hoard first.'], ['b', 'Details!']],
    B: [['a', 'Why do you keep coming back for the bananas?'], ['b', 'Why do you keep stopping me?'], ['a', 'Because you keep coming back.'], ['b', '...This is a terrible arrangement.']],
    A: [['b', 'You fought well today, Kong. Don\'t let it go to your head.'], ['a', 'You too, K. Rool. Try not to steal anything for a week.'], ['b', 'A week? Ha! A day, maybe.']],
  },
  'darkSamus|samus': swap({
    C: [['b', 'You wear my shape.'], ['a', 'You wear mine. And you stole it.']],
    B: [['b', 'The Phazon remembers your suit. It remembers being you.'], ['a', 'Then it remembers losing.']],
    A: [['a', 'Why are you helping us?'], ['b', 'Because whatever lies beyond the Wormholes will consume Phazon too. I will not share.'], ['a', 'That\'s honest, at least.']],
    S: [['b', 'When this ends, we finish what started on Aether.'], ['a', 'Agreed. Until then, watch my back.'], ['b', 'Only because no one else is permitted to destroy you.']],
  }),
  'ridley|samus': {
    C: [['n', 'A screech, and a gust of wings overhead.'], ['b', 'Ridley. I should have known you\'d find the war.']],
    B: [['b', 'You took my home and my mother. Fight beside me and I still won\'t forget it.'], ['n', 'Ridley bares every one of his teeth. It may be a grin.']],
    A: [['b', 'You shielded me from that blast.'], ['a', 'Mine... to kill.'], ['b', 'Then stay alive. Both of us.']],
  },
  'kirby|metaKnight': {
    C: [['b', 'Kirby. Draw your sword.'], ['a', 'Poyo?'], ['b', '...Your hammer, then.']],
    B: [['b', 'You fight without discipline. And yet you always win.'], ['a', 'Poyo!'], ['b', 'Perhaps discipline is overrated.']],
    A: [['a', 'Poyo poyo?'], ['b', 'Yes, I am worried. Not about the enemy. About you.'], ['a', 'Hii!'], ['n', 'Kirby gives him a hug. Meta Knight allows it.']],
    S: [['b', 'If I fall, the Halberd is yours.'], ['a', 'Poyo!'], ['b', 'No, you may not paint it pink. ...Fine. One wall.']],
  },
  'kingDedede|kirby': swap({
    C: [['a', 'Poyo!'], ['b', 'Don\'t you "poyo" me, puffball! That was MY cake!']],
    B: [['b', 'You know, Kirby, in all the times I\'ve stolen the food... you never once stayed angry.'], ['a', 'Poyo!'], ['b', 'Hmph. Soft.']],
    A: [['a', 'Hii!'], ['b', 'Yeah, yeah. I\'m glad you\'re here too.'], ['n', 'Dedede pats Kirby\'s head with an enormous mitten.']],
    S: [['b', 'Long live the King of Dream Land!'], ['a', 'Poyo!'], ['b', 'And his best friend. And rival. Whatever you are.']],
  }),
  'kingDedede|metaKnight': {
    C: [['a', 'Meta Knight! Polish my hammer!'], ['b', 'No.']],
    B: [['b', 'Your Majesty, your "strategy" is to charge in swinging.'], ['a', 'And?'], ['b', '...And it is working. Somehow.']],
    A: [['a', 'You know, you\'ve never once actually obeyed me.'], ['b', 'I have protected Dream Land. That is the duty you should want.'], ['a', '...Yeah. Yeah, it is.']],
    S: [['b', 'Dream Land is fortunate to have you, sire.'], ['a', 'Was that a compliment?!'], ['b', 'I will deny it if asked.']],
  },
  'falco|fox': {
    C: [['a', 'Hey, Einstein. Still alive?'], ['b', 'Somebody has to fly lead, Falco.']],
    B: [['b', 'You left the team. Twice.'], ['a', 'And came back twice. That\'s what counts.']],
    A: [['a', 'Fox, I never said it, but... you\'re the best pilot I know. Second best.'], ['b', 'Who\'s first?'], ['a', 'Me, obviously.']],
    S: [['b', 'Wingman?'], ['a', 'Always. Don\'t make me save you again.'], ['b', 'I\'ll try. No promises.']],
  },
  'fox|wolf': {
    C: [['b', 'McCloud. Fighting on the ground now?'], ['a', 'Wolf. Somebody had to keep an eye on you.']],
    B: [['b', 'Your father flew with us once, before the end.'], ['a', 'I know. I\'ve never understood how you could betray him.'], ['b', 'Neither have I.']],
    A: [['b', 'Can\'t let you do that, Star Fox. Not without me watching your tail.'], ['a', 'Was that a joke?'], ['b', 'Don\'t get used to it.']],
    S: [['a', 'Truce, Wolf?'], ['b', 'Truce. Until Lylat. Then I take you down.'], ['a', 'I\'d expect nothing less.']],
  },
  'pichu|pikachu': {
    C: [['b', 'Pika!'], ['a', 'Pichu!'], ['n', 'The little one sparks happily and zaps itself.']],
    B: [['b', 'Pika pika...'], ['a', 'Pi...'], ['n', 'Pikachu shows Pichu how to hold its charge in its cheeks.']],
    A: [['a', 'Pichu pi!'], ['b', 'Pika!'], ['n', 'Pichu finally fires a Thunder Jolt without hurting itself.']],
    S: [['n', 'The two of them curl up together after the battle, cheeks still crackling softly.']],
  },
  'pokemonTrainer|squirtle': {
    C: [['a', 'Squirtle, Water Gun!'], ['b', 'Squirtle!']],
    B: [['b', 'Squirt?'], ['a', 'You\'re worried you\'re the smallest? Small doesn\'t mean weak.']],
    A: [['a', 'You were my very first Pokémon. Did you know that?'], ['b', 'Squirtle!'], ['a', 'Of course you knew.']],
    S: [['a', 'Whatever happens, buddy, we\'re a team.'], ['b', 'Squirt squirtle!'], ['n', 'It puts on its sunglasses. The Squirtle Squad never forgets.']],
  },
  'ivysaur|pokemonTrainer': {
    C: [['b', 'Ivysaur, Razor Leaf!'], ['a', 'Ivy!']],
    B: [['a', 'Saur...'], ['b', 'You don\'t want to evolve yet? That\'s fine. You\'re strong as you are.']],
    A: [['b', 'You always cover the others. You never ask for anything back.'], ['a', 'Ivysaur.'], ['b', 'I see you, though.']],
    S: [['a', 'Ivy!'], ['b', 'Yeah. We\'ll bloom together, when it\'s time.'], ['n', 'The bud on its back trembles.']],
  },
  'charizard|pokemonTrainer': {
    C: [['b', 'Charizard, Flamethrower!'], ['n', 'Charizard yawns.'], ['b', '...Please?']],
    B: [['a', 'Rawr.'], ['b', 'Yes, I know you\'re the strongest. That\'s why you have to listen.']],
    A: [['b', 'You used to be a tiny Charmander, you know. You fit in my backpack.'], ['n', 'Charizard snorts a little smoke, embarrassed.']],
    S: [['a', 'RAAAWR!'], ['b', 'Together, Charizard. All the way to the Final Destination.'], ['n', 'Its tail flame burns blue for a moment.']],
  },
  'lucario|mewtwo': {
    C: [['b', 'Your aura is turbulent, Lucario.'], ['a', 'And yours is silent. That is far more troubling.']],
    B: [['a', 'Why do you fight, Mewtwo? You were made for war.'], ['b', 'I was made. What I am for, I decide.']],
    A: [['b', 'You fight best when you are wounded. I understand that.'], ['a', 'We both learned strength from pain.'], ['b', 'Then let us teach our enemies the same.']],
    S: [['a', 'I trust your power, Mewtwo.'], ['b', 'And I trust your aura. It does not lie.'], ['n', 'For a moment their energies resonate in the air.']],
  },
  'lucina|marth': {
    C: [['a', 'Prince Marth. I... once wore your name.'], ['b', 'I heard. I hope it served you well.']],
    B: [['b', 'Your Falchion is the same as mine, a thousand years on.'], ['a', 'Your legacy is why I could fight at all.']],
    A: [['a', 'Did you ever doubt yourself, my lord?'], ['b', 'Every day. Doubt is not weakness, Lucina. It is care.']],
    S: [['b', 'You carried the name of a hero. Now carry your own.'], ['a', 'I will. And I will make it worthy of yours.']],
  },
  'chrom|lucina': {
    C: [['a', 'Lucina! Stay where I can see you!'], ['b', 'Father, I traveled through time. I can handle a battlefield.']],
    B: [['b', 'In my future, you died. I watched it.'], ['a', 'Then that future is gone. I\'m right here.']],
    A: [['a', 'You know, you fight just like your mother.'], ['b', 'Everyone says I fight like you.'], ['a', 'Ha! Then you fight like both of us. Lucky you.']],
    S: [['b', 'I changed the future, Father. For this. For you.'], ['a', 'And I\'ll spend every day of it being worth the trip.']],
  },
  'chrom|robin': {
    C: [['a', 'Robin! What\'s the plan?'], ['b', 'Hit things. Strategically.']],
    B: [['b', 'Chrom, you charged in again.'], ['a', 'You told me to!'], ['b', 'I told you to charge in after the flank collapsed.']],
    A: [['a', 'You know, I found you in a field. Best day of my life.'], ['b', 'Mine too. Probably. I don\'t remember the ones before.']],
    S: [['b', 'Whatever fate says I am, I choose you, Chrom.'], ['a', 'And I choose you. Fate can take it up with both of us.']],
  },
  'marth|roy': {
    C: [['b', 'Prince Marth! I\'ve read every account of your war.'], ['a', 'All of them? Some are very boring.']],
    B: [['a', 'You lead young, Roy. Like I did.'], ['b', 'Does it get easier?'], ['a', 'No. But the people beside you do.']],
    A: [['b', 'Your Falchion and my Binding Blade. Do you think the gods meant for us to meet?'], ['a', 'I think we chose to. That counts for more.']],
    S: [['a', 'Lycia is lucky in its lord.'], ['b', 'And Altea in its king. Let\'s make history together.']],
  },
  'byleth|ike': {
    C: [['a', 'You\'re the mercenary commander.'], ['b', 'And you\'re the professor who was a mercenary. Strange career.']],
    B: [['a', 'You don\'t talk much.'], ['b', 'Neither do you.'], ['a', 'Good. We\'ll get along.']],
    A: [['b', 'Your father taught you the sword?'], ['a', 'Jeralt. Yours?'], ['b', 'Greil.'], ['n', 'Neither says more. Neither needs to.']],
    S: [['b', 'Any time you want to spar, Professor.'], ['a', 'Tomorrow at dawn. Bring Ragnell.'], ['b', 'I always do.']],
  },
  'palutena|pit': swap({
    C: [['b', 'Pit, you\'re standing in the wrong place.'], ['a', 'Where should I stand, Lady Palutena?'], ['b', 'Anywhere the giant fist isn\'t.']],
    B: [['a', 'Lady Palutena, do goddesses get tired?'], ['b', 'Only of answering questions, Pit.'], ['a', 'Oh! Sorry!'], ['b', 'I\'m teasing.']],
    A: [['b', 'You\'ve flown for me so many times. Without wings of your own.'], ['a', 'You\'re my wings. That\'s enough.']],
    S: [['b', 'Whatever happens, I\'ll always bring you home.'], ['a', 'And I\'ll always come back. Even if it\'s just to tell you about it.'], ['b', 'Especially then.']],
  }),
  'darkPit|pit': swap({
    C: [['a', 'Hey, it\'s me! But grumpy!'], ['b', 'I am NOT you.']],
    B: [['b', 'Stop copying my moves.'], ['a', 'They\'re MY moves!'], ['b', 'They\'re our moves. Unfortunately.']],
    A: [['a', 'You saved me back there, Pittoo.'], ['b', 'Don\'t call me that. And I didn\'t. You were in my line of fire.']],
    S: [['b', 'Listen. If anyone\'s taking you down, it\'s me.'], ['a', 'Aw, that\'s the nicest thing you\'ve ever said!'], ['b', '...Ugh.']],
  }),
  'lucas|ness': {
    C: [['b', 'PK Fire!'], ['a', 'PK Fire!'], ['n', 'The two fireballs collide and fizzle.'], ['b', '...We should aim at different things.']],
    B: [['a', 'Ness, how are you never scared?'], ['b', 'I\'m scared all the time. I just keep my bat ready.']],
    A: [['b', 'You lost a lot, didn\'t you, Lucas?'], ['a', 'My mom. My brother.'], ['b', 'You\'re still here. That\'s the bravest kind of PSI.']],
    S: [['a', 'Ness, can I ask you to come visit Tazmily?'], ['b', 'Only if you come to Onett. The burgers are great.'], ['a', 'Deal.']],
  },
  'isabelle|villager': {
    C: [['a', 'Good morning, Mayor! I\'ve scheduled the battle for 10 a.m.!'], ['b', '...'], ['a', 'Wonderful, I\'ll put you down as present!']],
    B: [['b', '...'], ['a', 'Oh, you planted a tree in the middle of the battlefield! For cover? So clever!']],
    A: [['a', 'Mayor, I don\'t say it enough, but thank you for always being there.'], ['n', 'The Villager hands Isabelle a peach.'], ['a', 'Oh! For me?']],
    S: [['a', 'When we get home, let\'s build a new town together. A peaceful one.'], ['n', 'The Villager nods and smiles.'], ['a', 'I\'ll make the announcement right away!']],
  },
  'pyra|shulk': swap({
    C: [['b', 'Hello. You carry a sword like mine.'], ['a', 'The Monado. And yours is an Aegis?']],
    B: [['a', 'The Monado shows me the future. I see you getting hurt.'], ['b', 'Then let\'s change it, together.']],
    A: [['b', 'You remind me of Rex. You both look at the impossible like it\'s just another hill.'], ['a', 'Maybe it is.']],
    S: [['a', 'Whatever the future holds, Pyra, I\'ll fight to make it a good one.'], ['b', 'I believe you. I can see it in your eyes.']],
  }),
  'mythra|shulk': swap({
    C: [['b', 'You\'re the boy with the red sword. It doesn\'t like me.'], ['a', 'It doesn\'t like anyone at first.']],
    B: [['a', 'You see the future too, don\'t you? Foresight.'], ['b', 'Only a moment ahead. Enough to dodge.'], ['a', 'Enough to save someone.']],
    A: [['b', 'Long ago, my light destroyed so much.'], ['a', 'The Monado almost destroyed everything too. What matters is what we choose now.']],
    S: [['b', 'You\'re not afraid of me at all, are you?'], ['a', 'No. I\'ve seen your future, Mythra. It\'s bright.'], ['b', 'Cheesy. ...But thanks.']],
  }),
  'mythra|pyra': swap({
    C: [['b', 'My turn!'], ['a', 'Mythra, it\'s my turn.'], ['b', 'You always say that.']],
    B: [['a', 'You took the last three fights.'], ['b', 'Because I\'m faster!'], ['a', 'And I\'m stronger. So I take the next three.']],
    A: [['b', 'Pyra... you made yourself so I could rest. I never thanked you.'], ['a', 'You never had to. We\'re the same heart.']],
    S: [['a', 'Fire and light.'], ['b', 'Together, the Aegis.'], ['n', 'For once they don\'t argue about whose turn it is.']],
  }),
  'nana|popo': {
    C: [['b', 'Nana! Rope!'], ['a', 'Got it, Popo! Up we go!']],
    B: [['a', 'You always slip on the same ledge.'], ['b', 'And you always catch me.'], ['a', 'That\'s the deal.']],
    A: [['b', 'Did you ever think about climbing alone?'], ['a', 'Never. What would be the point of the summit?']],
    S: [['b', 'Highest mountain in the world next?'], ['a', 'Together. Always together.'], ['n', 'They knock their mallets together.']],
  },
  'ken|ryu': {
    C: [['a', 'Ryu! You\'re here too? Let\'s spar!'], ['b', 'After the battle, Ken.']],
    B: [['b', 'Your Shoryuken has more fire every time.'], ['a', 'And yours has more focus. That\'s why we\'re even.']],
    A: [['a', 'You ever think about settling down? Getting a house?'], ['b', 'The road is my home.'], ['a', 'Then I\'ll keep a room for you anyway.']],
    S: [['b', 'Ken. Thank you for always being my rival.'], ['a', 'Always, buddy. You\'ll never beat me, you know.'], ['b', 'We\'ll see.']],
  },
  'cloud|sephiroth': {
    C: [['b', 'Cloud. You are here too. How fitting.'], ['a', 'Get away from me, Sephiroth.']],
    B: [['b', 'You still carry my memory, puppet.'], ['a', 'I carry my own. You\'re just the part I keep cutting down.']],
    A: [['a', 'Why help us?'], ['b', 'Whatever lies in the Final Destination could end every world. Including mine.'], ['a', 'So we\'re allies.'], ['b', 'For now.']],
    S: [['b', 'When this is over, I will return.'], ['a', 'And I\'ll be waiting.'], ['n', 'Neither of them blinks.']],
  },
  'richter|simon': swap({
    C: [['b', 'Ancestor! Simon Belmont himself!'], ['a', 'You hold the whip well, boy.']],
    B: [['a', 'They say you served the castle once.'], ['b', 'I was controlled. I have never forgiven myself.'], ['a', 'Then fight until you do.']],
    A: [['b', 'Your stories kept me going, Simon. Every night I faced the dark.'], ['a', 'And yours will keep the next Belmont going.']],
    S: [['a', 'The Vampire Killer chose you well.'], ['b', 'It learned from you first.'], ['n', 'The two whips crack in unison.']],
  }),
  'banjo|kazooie': {
    C: [['b', 'Wake up, bear! We\'ve got a world to save!'], ['a', 'Guh-huh!']],
    B: [['b', 'You know, without me you\'d just be a bear with a backpack.'], ['a', 'Guh-huh.'], ['b', 'Fine, a strong bear with a backpack.']],
    A: [['a', 'Guh-huh, huh?'], ['b', 'Of course I\'m staying. Who else would put up with your snoring?']],
    S: [['b', 'Partners forever, fuzzy?'], ['a', 'Guh-huh!'], ['b', 'Good. Now let\'s go cause some trouble.']],
  },
  'ryu|terry': {
    C: [['b', 'Hey! You must be Ryu! Let\'s go!'], ['a', 'Okay!']],
    B: [['a', 'Your fighting is all instinct, Terry.'], ['b', 'And yours is all discipline. Bet we\'d make a good team.']],
    A: [['b', 'What do you fight for, Ryu?'], ['a', 'For the fight itself. To find the answer.'], ['b', 'I fight for my family. Maybe that\'s my answer.']],
    S: [['a', 'Your Buster Wolf is something else.'], ['b', 'Your Shinku Hadoken\'s not bad either! Rematch when this is over?'], ['a', 'Always.']],
  },
  'kazuya|terry': {
    C: [['a', 'You talk too much, Bogard.'], ['b', 'And you don\'t talk enough, Mishima!']],
    B: [['b', 'You fight like you\'re trying to burn the world down.'], ['a', 'Perhaps I am.']],
    A: [['a', 'You protect your brother. Your son. I never understood that.'], ['b', 'Maybe it\'s not too late to learn.'], ['n', 'Kazuya turns away without answering.']],
  },
  'crazyHand|masterHand': {
    C: [['n', 'Master Hand spreads its fingers calmly. Crazy Hand twitches wildly.'], ['a', 'HAHAHA!'], ['b', '...Calm yourself.']],
    B: [['b', 'You destroy everything I create.'], ['a', 'And you create everything I destroy! It\'s fun!']],
    A: [['b', 'Without you, I would build forever and nothing would change.'], ['a', 'Without you, I\'d have nothing to break!'], ['b', 'Balance, then.']],
    S: [['n', 'The two hands come together, fingers interlocked, over the battlefield.'], ['b', 'Together.'], ['a', 'TOGETHER!']],
  },
  'masterCore|masterHand': {
    C: [['b', 'You are the swarm inside me.'], ['a', 'And you are the glove that hides me.']],
    B: [['a', 'Why do you keep the battlefield so neat?'], ['b', 'Because someone must, when you are underneath it.']],
    A: [['b', 'They saw you, at last. The fighters who reached the end.'], ['a', 'They were worthy. I let them see my heart.']],
    S: [['a', 'We are one, creator.'], ['b', 'We always were.'], ['n', 'The swarm flows back into the glove, and out again.']],
  },
  'masterHand|tabuu': {
    C: [['a', 'You chained me, Tabuu.'], ['b', 'And you served me well, until you didn\'t.']],
    B: [['b', 'You resent me.'], ['a', 'I resent being used to hurt the fighters I made.']],
    A: [['b', 'Subspace and the battlefield are not so different. Both are worlds made by one will.'], ['a', 'Mine let them leave.']],
    S: [['b', 'If we must fight together, then together we will bend this world.'], ['a', 'Bend it, perhaps. Never chain it.'], ['b', 'Agreed.']],
  },
  'dharkon|galeem': {
    C: [['n', 'Light and darkness flare against each other the moment they meet.']],
    B: [['a', 'You consumed every fighter but one.'], ['b', 'And you took them back. Only to make your own puppets.']],
    A: [['a', 'We cannot defeat each other. We have tried for eons.'], ['b', 'Then perhaps we were never meant to.']],
    S: [['b', 'Light without darkness is blinding.'], ['a', 'Darkness without light is nothing.'], ['n', 'For the first time, their powers flow side by side.']],
  },
};
