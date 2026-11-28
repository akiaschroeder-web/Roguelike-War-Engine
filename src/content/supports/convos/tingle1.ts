// Support conversations: the Tingle micro pack (docs/tingle-pack.md), Rosy Rupeeland, the Balloon Trip of Love and
// their cross-pack pairs. Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  // ───────── Rosy Rupeeland ─────────
  'tingle|uncleRupee': {
    C: [['b', 'Hoh! The little man in green. Have you brought me Rupees?'], ['a', 'Tingle brought Tingle! That is better than Rupees.'], ['b', 'Nothing is better than Rupees.']],
    B: [['a', 'You promised Tingle paradise, Uncle Rupee. Tingle threw you so many Rupees.'], ['b', 'And did you not have fun, earning them?'], ['a', '...Tingle had a lot of fun.'], ['b', 'Hoh! Then you were paid.']],
    A: [['b', 'Most who climb my tower want the reward. You wanted the climb.'], ['a', 'Tingle wanted to be a fairy. Fairies climb.'], ['b', 'A strange investment. It seems to be paying off.']],
    S: [['b', 'I have counted every Rupee in Rupeeland. I never once counted a friend.'], ['a', 'Count Tingle! Tingle is worth at least a hundred.'], ['b', 'Hoh, hoh. Far more than that.']],
  },
  'pinkle|tingle': {
    C: [['a', 'Mister Tingle! Your Rupee count is looking healthy today!'], ['b', 'Kooloo-Limpah! Tingle has been saving!'], ['a', 'You spent two hundred on balloons this morning.'], ['b', '...Tingle has been saving a little.']],
    B: [['b', 'Pinkle, why do you always know where the Rupees are?'], ['a', 'I listen! Rupees jingle. You just have to be quiet enough to hear them.'], ['b', 'Tingle is never quiet.'], ['a', 'I know. That\'s why I\'m here.']],
    A: [['a', 'You know, most people only care about the Rupees. You care about the adventure.'], ['b', 'Tingle cares about the Rupees too!'], ['a', 'Sure. But you share them.']],
    S: [['b', 'Pinkle, when Tingle becomes a fairy, you can be a fairy too.'], ['a', 'In pink?'], ['b', 'In the pinkest pink there is.'], ['a', 'Then it\'s a deal, partner.']],
  },
  'barkle|tingle': {
    C: [['a', 'Woof!'], ['b', 'Barkle! Did you find treasure?'], ['a', 'Woof woof!'], ['b', 'A stick. Barkle found a stick. Tingle is very proud anyway.']],
    B: [['n', 'Barkle digs a hole beside Tingle\'s tent and drops a Rupee in his lap.'], ['b', 'A red one! Twenty Rupees! Good boy, Barkle!'], ['a', 'Woof!']],
    A: [['n', 'In the night a monster creeps close to the camp. Barkle stands in front of Tingle, growling, until it slinks away.'], ['b', 'Barkle... you protected Tingle.'], ['a', 'Wuff.']],
    S: [['b', 'Same hood. Same nose for treasure. Barkle, you are Tingle\'s brother.'], ['n', 'Barkle licks Tingle\'s face from chin to nose.'], ['b', 'Kooloo-Limpah!']],
  },
  'pinkle|uncleRupee': {
    C: [['b', 'Little Pinkle. Still guiding fools through my land?'], ['a', 'They\'re not fools, Uncle Rupee. They\'re customers.'], ['b', 'Hoh! Spoken like a true Rupeelander.']],
    B: [['a', 'You know you overcharge for everything, right?'], ['b', 'I charge exactly what they will pay.'], ['a', 'That\'s what overcharging means.']],
    A: [['b', 'You could run Rupeeland one day, child. You have the eye for it.'], ['a', 'I like helping people find Rupees, not taking them.'], ['b', '...Hmph. A poor businesswoman. A good guide.']],
  },
  'hornedDemon|uncleRupee': {
    C: [['a', 'A fellow merchant. How delightful. What do you trade in?'], ['b', 'Rupees. Only Rupees. And you?'], ['a', 'Everything else.']],
    B: [['b', 'Your deals cost people their strength. Mine only cost them their wallets.'], ['a', 'And yet they always come back to you poorer.'], ['b', 'They come back to you weaker.'], ['a', 'Ha! Then we are both very good at this.']],
    A: [['a', 'Tell me, sage. What would you pay for one more century on your cloud?'], ['b', 'I would not pay. I would negotiate.'], ['a', 'Oh, I like you very much.']],
    S: [['b', 'Partner, I propose a merger. Your essence, my Rupees.'], ['a', 'And the terms?'], ['b', 'Everything has a price.'], ['a', 'Everything has a price. Agreed.']],
  },
  'morshu|uncleRupee': {
    C: [['b', 'Lamp oil? For Rupees?'], ['a', 'Lamp oil, rope, bombs. You want it? It\'s yours, my friend, as long as you have enough Rupees.'], ['b', 'Hoh! A man of principle.']],
    B: [['a', 'Sorry. I can\'t give credit. Come back when you\'re a little, mmmmm, richer.'], ['b', 'I am the richest being in Rupeeland.'], ['a', 'Then you can pay full price.']],
    A: [['b', 'You never discount. You never give credit. You never waver.'], ['a', 'Mmmmm. Business is business.'], ['b', 'I have not been this moved in a thousand years.']],
    S: [['a', 'I\'ve put something aside for you, my friend. On the house.'], ['b', 'On... the house? Free?'], ['a', 'Just this once. Don\'t tell anyone.'], ['b', 'I will treasure it more than any Rupee.']],
  },
  'ravio|uncleRupee': {
    C: [['a', 'Rental of a lifetime, mister! Hammer, three days, thirty Rupees. Very fair!'], ['b', 'Rent? Why rent when you can sell?'], ['a', 'Because then they come back, see?']],
    B: [['b', 'Your hood is very rabbit-like.'], ['a', 'It\'s my look! Yours is very... cloud-like.'], ['b', 'It is a very expensive cloud.']],
    A: [['a', 'I used to be a coward, you know. Rupees made me feel brave.'], ['b', 'Rupees make everyone feel brave. Then they spend them, and they must be brave without.'], ['a', 'Huh. That\'s kinda deep, mister.']],
    S: [['b', 'Rent me a partner, rabbit. One who understands money.'], ['a', 'For you? No charge. ...Okay, a small charge.'], ['b', 'Hoh! Perfect.']],
  },
  'greatFairy|pinkle': {
    C: [['b', 'Wow! A real fairy! Mister Tingle would faint!'], ['a', 'Ah, a little one in pink. Do you wish to become a fairy too?'], ['b', 'I\'m good, thanks. I just like the outfit.']],
    B: [['a', 'Your friend the cartographer asks me every day how to become one of us.'], ['b', 'What do you tell him?'], ['a', 'That a fairy is made of kindness. He is closer than he thinks.']],
    A: [['b', 'Could you heal people for Rupees? You\'d make a fortune.'], ['a', 'My healing is a gift, child.'], ['b', 'A gift with a gift shop! Think about it!'], ['a', '...I am thinking about it, and the answer is no.']],
  },
  'pinkle|queenOfFairies': {
    C: [['a', 'Your Majesty! Is it true you have a whole kingdom of fairies?'], ['b', 'It is true, child. They are very small and very loud.'], ['a', 'Like Mister Tingle!']],
    B: [['b', 'You carry a wand. Who taught you magic?'], ['a', 'Nobody! I just waved it until it worked.'], ['b', 'That is how most fairies learn.']],
    A: [['a', 'Mister Tingle wants to be a fairy more than anything. Is there any way?'], ['b', 'Wings are easy. A fairy\'s heart is harder.'], ['a', 'He has the heart. I promise he does.']],
    S: [['b', 'Pinkle, I name you an honorary fairy of my court.'], ['a', 'Really? Can I tell Tingle?'], ['b', 'You may tell him, and you may tell him he is next.'], ['a', 'He\'s going to cry. Happy tears!']],
  },
  'barkle|knuckle': {
    C: [['b', 'You smell that, pup? Treasure, under the palm.'], ['a', 'Woof!'], ['b', 'We\'ll split it. Two thirds for me.'], ['a', 'Grrr.'], ['b', 'Half. Half is fine.']],
    B: [['n', 'Barkle and Knuckle dig side by side on the beach, paws and hands flying.'], ['b', 'Nobody ever keeps up with me on a dig. You\'re all right, dog.'], ['a', 'Woof!']],
    A: [['b', 'I\'ve mapped every island on the Great Sea and never once had a partner who didn\'t complain.'], ['a', 'Wuff.'], ['b', 'Exactly. You get it.']],
    S: [['n', 'Knuckle draws a new chart and adds a little dog\'s head in the corner, wearing a green hood.'], ['b', 'Every map I make from now on has you on it, partner.'], ['a', 'Woof! Woof!']],
  },
  // ───────── The Balloon Trip of Love ─────────
  'kakashi|tingle': {
    C: [['a', 'You\'re Tingle! The man in the stories! The one who flies!'], ['b', 'Tingle is famous!'], ['a', 'Mostly for falling, in the stories. But also flying.']],
    B: [['b', 'Kakashi, why do you want a brain? You think plenty.'], ['a', 'I think plenty of nonsense. I want to think sense.'], ['b', 'Tingle thinks nonsense all day! It works out.']],
    A: [['a', 'Everyone looks right past me, you know. A scarecrow in a field.'], ['b', 'Tingle never looks past you. You are the most interesting scarecrow Tingle knows.'], ['a', 'I\'m the only scarecrow you know.'], ['b', 'And the most interesting!']],
    S: [['a', 'If I get my brain, I\'ll use it to think about you first, Tingle. You were kind to straw.'], ['b', 'And if Tingle becomes a fairy, Tingle will sprinkle magic on you first.'], ['a', 'Then we\'ll both have what we want.']],
  },
  'buriki|tingle': {
    C: [['b', 'Shiny! Tingle can see his face in you!'], ['a', 'Please do not lick me, small man.'], ['b', 'Tingle would never.'], ['a', 'You were leaning in.']],
    B: [['a', 'I was built to guard. I do not know what love is.'], ['b', 'Tingle knows! Love is when you give someone your last Rupee.'], ['a', 'You gave me your last Rupee.'], ['b', '...Oh.']],
    A: [['a', 'When you were hurt, my engine ran too fast. My diagnostics say there is nothing wrong.'], ['b', 'That is a heart, Buriki. Tingle thinks you have one.'], ['a', 'That is not in my specifications.']],
    S: [['a', 'I have rewritten my specifications. Guard Tingle. Always.'], ['b', 'Buriki! That is the nicest thing anyone has written!'], ['a', 'Please do not cry on me. I rust.']],
  },
  'lion|tingle': {
    C: [['a', 'D-did you hear that? A twig! Someone stepped on a twig!'], ['b', 'That was Tingle. Tingle stepped on a twig.'], ['a', 'Oh. Oh, good. Hello, Tingle.']],
    B: [['b', 'Lion, you are huge! Why are you scared?'], ['a', 'Because I\'m huge! Everyone expects me to be brave. That\'s terrifying!'], ['b', 'Tingle is tiny, and nobody expects anything. It is very relaxing.']],
    A: [['a', 'When that Moblin went for you, I didn\'t think. I just roared.'], ['b', 'You saved Tingle!'], ['a', 'I was so scared. I was so scared the whole time.'], ['b', 'That is what brave is, Lion.']],
    S: [['a', 'You know, I don\'t think I need to be the King of Beasts. I\'d rather be your friend.'], ['b', 'Why not both? King Lion, friend of Tingle!'], ['a', 'King Lion, friend of Tingle. I like that.']],
  },
  'buriki|kakashi': {
    C: [['b', 'Buriki, you clank when you walk.'], ['a', 'You rustle when you walk.'], ['b', 'Fair.']],
    B: [['a', 'Kakashi, you are flammable. Stand behind me when the Fire Keese come.'], ['b', 'And you\'re rustable. Stand behind me when it rains.'], ['a', 'That is an acceptable arrangement.']],
    A: [['b', 'I wanted a brain so I could be smart. You wanted a heart so you could feel. Which of us got the better wish?'], ['a', 'You are already smart. You noticed that I already feel.'], ['b', '...Huh. I did, didn\'t I.']],
    S: [['a', 'If my heart breaks, Kakashi, I will need someone clever to fix it.'], ['b', 'And if my head comes unstitched, I\'ll need someone strong to hold it on.'], ['a', 'Then we will stay together.']],
  },
  'kakashi|lion': {
    C: [['b', 'Kakashi! There\'s a crow on your head!'], ['a', 'I know. He lives there.'], ['b', 'And you\'re not scared?'], ['a', 'Lion, it\'s a crow.']],
    B: [['a', 'You know, you\'re the only one who\'s scared of me. I\'m a scarecrow; it\'s nice to be good at my job.'], ['b', 'You\'re very good at your job.'], ['a', 'Thank you!']],
    A: [['b', 'How do you stay so calm in a fight?'], ['a', 'I\'m made of straw. If I panic, I fall apart. Literally.'], ['b', 'If I panic, I just run very fast.'], ['a', 'Then run toward the monster next time. Same speed, better result.']],
    S: [['b', 'I ran at the monster, Kakashi! Like you said! It worked!'], ['a', 'Of course it worked. You\'re a lion.'], ['b', 'I\'m a lion. I\'m a lion! ROAR!'], ['a', 'There\'s the crow gone. Well done.']],
  },
  'buriki|lion': {
    C: [['b', 'Please don\'t point those fists at me.'], ['a', 'I was waving.'], ['b', 'Please don\'t wave them either.']],
    B: [['a', 'Your heart rate is very high, Lion.'], ['b', 'Can you hear it?'], ['a', 'Everyone can hear it.']],
    A: [['b', 'You never seem scared, Buriki.'], ['a', 'I do not know how to be scared. I am learning to be brave from watching you.'], ['b', 'From me? I\'m terrified all the time!'], ['a', 'And you fight anyway. That is the lesson.']],
    S: [['a', 'I have calculated that I would rather be beside you in a battle than anyone else.'], ['b', 'Even though I scream?'], ['a', 'Especially because you scream. It confuses the enemy.']],
  },
  'buriki|terrako': {
    C: [['a', 'Greetings, small machine.'], ['b', 'Beep!'], ['a', 'Yes. I also enjoy beeping.']],
    B: [['b', 'Beep beep boop?'], ['a', 'I do not know where I was built either. I woke in a field, and decided to guard it.'], ['b', 'Boop.']],
    A: [['n', 'Terrako climbs onto Buriki\'s shoulder and settles there, humming.'], ['a', 'You are very light. I will carry you as long as you like.'], ['b', 'Beep!']],
    S: [['b', 'Beep... boop beep.'], ['a', 'You came back through time to save the ones you love. That is the most a machine can do.'], ['b', 'Beep.'], ['a', 'Yes. I would do the same.']],
  },
  'buriki|knightConstruct': {
    C: [['a', 'You are a guardian too.'], ['n', 'The Knight Construct raises its blade in salute.'], ['a', 'I will take that as a yes.']],
    B: [['a', 'You were built to serve a king who is long gone. I was built to serve nobody.'], ['n', 'The construct tilts its head, then points at the army behind them.'], ['a', 'Yes. Now we serve them.']],
    A: [['n', 'After the battle, the Knight Construct sits beside Buriki and silently hands her an oil can.'], ['a', 'Thank you. My joints were squeaking.']],
    S: [['a', 'You have been walking beside me for a hundred battles. I have stopped counting the danger and started counting the company.'], ['n', 'The Knight Construct\'s eyes glow a little warmer.'], ['a', 'You too, then.']],
  },
  'buriki|scrapper': {
    C: [['b', 'Another robot! Finally, someone with standards!'], ['a', 'I am not sure I have standards.'], ['b', 'You\'re made of metal. That\'s a standard.']],
    B: [['b', 'Those humans, always asking me to carry things. You get that too?'], ['a', 'Constantly.'], ['b', 'We should form a union.']],
    A: [['a', 'Scrapper, you complain about the boy, but you always carry him.'], ['b', 'Malfunction in my complaint protocols. Ignore it.'], ['a', 'I have the same malfunction.']],
    S: [['b', 'Listen. If you ever need something carried. Anything. I\'ll do it.'], ['a', 'You hate carrying things.'], ['b', 'Not for you.']],
  },
  'heroOfTwilight|lion#wolfLink': {
    C: [['n', 'A blue-eyed wolf pads past the camp. Lion freezes.'], ['b', 'Nice wolf. Very nice wolf. Please don\'t eat me.'], ['n', 'The wolf sits down and yawns.']],
    B: [['b', 'You\'re much smaller than me. How are you so brave?'], ['n', 'The wolf looks at him for a long moment, then nudges Lion\'s paw with its nose.'], ['b', 'I... think that means "just do it."']],
    A: [['n', 'Side by side, the lion and the wolf charge a Bulblin line. Neither of them hesitates.'], ['b', 'We did it! Did you see me? I didn\'t even scream!'], ['a', 'Awoo!']],
  },
  'lion|ricky': {
    C: [['b', 'Who\'s the big cat, then? Wanna box?'], ['a', 'N-no! No boxing!'], ['b', 'Aw, come on. A little jab. For fun!']],
    B: [['b', 'You\'re a lion! You could knock out a Moblin with one paw. Why don\'t ya?'], ['a', 'What if it knocks back?'], ['b', 'Then you knock it back harder! That\'s boxing!']],
    A: [['a', 'I tried your jab, Ricky. On a Lizalfos. It went down!'], ['b', 'Yeah it did! That\'s what I\'m talkin\' about!'], ['a', 'I felt brave for nearly a whole minute!']],
    S: [['b', 'Champ. You\'re a champ now, big guy.'], ['a', 'A champion? Me?'], ['b', 'Put \'em up! Me an\' you, best tag team in Holodrum!'], ['a', 'Best tag team in Holodrum!']],
  },
  'barkle|bowwow': {
    C: [['a', 'Woof!'], ['b', 'BOW WOW!'], ['n', 'Barkle hides behind the nearest tree.']],
    B: [['n', 'BowWow strains at his chain toward a Moblin. Barkle runs circles around the Moblin until it trips into BowWow\'s jaws.'], ['a', 'Woof!'], ['b', 'Bow wow!']],
    A: [['n', 'BowWow and Barkle share a bone. Well. BowWow eats the bone. Barkle watches, impressed.']],
    S: [['n', 'At the end of the day the little dog curls up asleep against the great iron ball. BowWow doesn\'t move for hours, so as not to wake him.']],
  },
  'barkle|heroOfTwilight#wolfLink': {
    C: [['n', 'Barkle sniffs the wolf. The wolf sniffs Barkle. Both tails go back and forth, very carefully.']],
    B: [['n', 'The wolf digs at a patch of soft earth. Barkle joins in. Together they dig up a chest.'], ['a', 'Woof!']],
    A: [['n', 'Barkle follows the wolf on a night patrol, matching its silent steps as best he can. He only barks twice.']],
    S: [['n', 'When the camp wakes, the wolf is sleeping in the sun with the little green-hooded dog tucked beside it. Neither will say who started it.'], ['a', 'Wuff.'], ['b', 'Awoo.']],
  },
};
