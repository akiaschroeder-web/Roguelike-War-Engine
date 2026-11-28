// Support conversations: the Tingle Island add-on (Ankle, Knuckle and David Jr.) and the Ocarina of Time scarecrow
// add-on (Pierre and Bonooru), with their cross-pack pairs (docs/tingle-pack.md). Not canon.
type Line = ['a' | 'b' | 'n', string];

export const CONVOS: Record<string, Partial<Record<'C' | 'B' | 'A' | 'S', Line[]>>> = {
  // ───────── Tingle Island ─────────
  'ankle|tingle': {
    C: [['b', 'Ankle! Is the tower still standing?'], ['a', 'Barely, brother. You took the good hammer.'], ['b', 'Tingle needed it for the adventure!']],
    B: [['a', 'Do you ever turn the crank yourself, Tingle?'], ['b', 'Tingle is the ideas. Ankle is the crank.'], ['a', 'That is what I was afraid of.']],
    A: [['b', 'Ankle, are you tired?'], ['a', 'I\'m always tired. But the tower stands, and you\'re happy. That\'s enough.'], ['b', '...Tingle will turn the crank tomorrow.'], ['a', 'You won\'t. But thank you.']],
    S: [['n', 'Tingle takes the hammer from Ankle\'s belt and spends the whole evening fixing the camp fence. Badly.'], ['a', 'Tingle. It\'s crooked.'], ['b', 'Tingle made it for you!'], ['a', 'Then it\'s the best fence I\'ve ever seen.']],
  },
  'knuckle|tingle': {
    C: [['b', 'Knuckle! Find any treasure?'], ['a', 'Three chests, a sunken ship and a Tingle Statue. You?'], ['b', 'Tingle found Knuckle!']],
    B: [['a', 'You know you leave a trail of maps everywhere you go?'], ['b', 'Tingle makes maps so people can find their way!'], ['a', 'I make maps so I can find the treasure first.'], ['b', 'That is also a good reason.']],
    A: [['a', 'Every island I\'ve ever been on, somebody\'s heard of Tingle. They always laugh.'], ['b', 'Tingle makes people laugh!'], ['a', 'And then they buy your maps. You\'re smarter than you look, brother.']],
    S: [['a', 'Next voyage, you come with me. A real one. Every island.'], ['b', 'In Tingle\'s balloon?'], ['a', 'In your balloon. I\'ll navigate. You float.'], ['b', 'Kooloo-Limpah!']],
  },
  'davidJr|tingle': {
    C: [['b', 'David Jr.! Tingle\'s brother!'], ['a', 'I am not your brother.'], ['b', 'Tingle\'s brother in spirit!'], ['a', 'I am not your brother in spirit.']],
    B: [['a', 'Why do I keep working for you?'], ['b', 'Because Tingle pays you!'], ['a', 'You pay me in Tingle Statues.']],
    A: [['b', 'David Jr., do you hate Tingle?'], ['a', '...No. You\'re ridiculous. But you\'re ridiculous on purpose, and you\'re never cruel. That\'s rare.'], ['b', 'That is the nicest thing you have ever said.'], ['a', 'Don\'t get used to it.']],
    S: [['a', 'Fine. Fine! I\'ll wear the suit to the festival.'], ['b', 'The matching one?'], ['a', 'The matching one. Just this once.'], ['b', 'Tingle and David Jr., together at last!'], ['a', 'Not related!']],
  },
  'ankle|knuckle': {
    C: [['b', 'Brother, I found a crack in the tower on my way out.'], ['a', 'You found it, and you left?'], ['b', 'There was treasure on the next island!']],
    B: [['a', 'I keep the tower up, you go off exploring, Tingle floats about. Who\'s the sensible one?'], ['b', 'You. Obviously. That\'s why it\'s you at home.'], ['a', 'That\'s not fair.'], ['b', 'It\'s very fair. You\'re very good at it.']],
    A: [['b', 'You know why I always come back, Ankle?'], ['a', 'For the hammer?'], ['b', 'Because the tower is home, and you\'re the one keeping it standing.']],
    S: [['a', 'Next time you go, take me with you. Just one island.'], ['b', 'And the tower?'], ['a', 'David Jr. can turn the crank.'], ['b', 'Ha! He\'ll hate that. Let\'s go.']],
  },
  'ankle|davidJr': {
    C: [['b', 'Ankle, the crank is jammed again.'], ['a', 'Have you tried turning it?'], ['b', 'I\'ve tried not turning it. That\'s easier.']],
    B: [['a', 'You do more work than you let on, you know.'], ['b', 'Don\'t tell anyone. They\'ll give me more.'], ['a', 'I won\'t. Thank you, though.']],
    A: [['b', 'Why do you work so hard, Ankle? Nobody pays you either.'], ['a', 'Because if I stop, the tower falls, and Tingle has nowhere to come home to.'], ['b', '...That\'s a terrible reason. I respect it.']],
    S: [['b', 'Here. I fixed the crank. While you were asleep.'], ['a', 'You fixed the crank? Voluntarily?'], ['b', 'Not voluntarily. I couldn\'t sleep. It\'s different.'], ['a', 'It\'s not, but thank you, friend.']],
  },
  'davidJr|knuckle': {
    C: [['b', 'Want to come treasure hunting, David?'], ['a', 'Does it involve walking?'], ['b', 'And swimming. And climbing.'], ['a', 'No.']],
    B: [['a', 'You always look so cheerful in that blue suit.'], ['b', 'I\'m always somewhere new! You should try it.'], ['a', 'I\'m always somewhere new too. Somewhere new to be tired.']],
    A: [['b', 'I saw you on the last island. You carried that chest a whole mile without complaining.'], ['a', 'I complained the entire time.'], ['b', 'Quietly. That\'s practically cheerful, for you.']],
    S: [['b', 'I named an island after you on my last chart.'], ['a', 'You what?'], ['b', 'David Jr. Island. It\'s very small. Mostly a rock. Lots of shade.'], ['a', '...That sounds perfect, actually.']],
  },
  'ankle|pinkle': {
    C: [['b', 'You\'re in pink too! We match!'], ['a', 'It\'s a work suit. It\'s pink because Tingle chose it.'], ['b', 'Tingle has great taste.']],
    B: [['a', 'Do you know the price of good timber these days?'], ['b', 'Down twelve percent on Windfall, if you buy in bulk!'], ['a', 'You\'re a marvel.']],
    A: [['b', 'You never charge for your repairs, Ankle.'], ['a', 'It\'s just fixing things.'], ['b', 'Fixing things is worth Rupees! Let me draw you up a price list.'], ['a', 'Please don\'t.']],
  },
  'ankle|buriki': {
    C: [['a', 'Mind if I tighten that elbow? It squeaks.'], ['b', 'You may proceed.'], ['n', 'Clank. Clank. The squeak stops.']],
    B: [['b', 'You maintain me better than my makers did.'], ['a', 'You\'re a lot simpler than a tower. Fewer stairs.'], ['b', 'Thank you. I think.']],
    A: [['a', 'There\'s a dent here, over your chest. It looks old.'], ['b', 'That is where I would keep a heart, if I had one.'], ['a', 'I\'ll leave it, then. Feels like it belongs.']],
  },
  'knuckle|linebeck': {
    C: [['b', 'Another treasure hunter? Hands off my charts, pal.'], ['a', 'Your charts are wrong, Captain.'], ['b', 'They\'re what?!']],
    B: [['a', 'Your sunken treasure was two islands to the left.'], ['b', 'And you know that how?'], ['a', 'I dug it up last week.'], ['b', '...I hate you.']],
    A: [['b', 'Okay, okay. Partners. You find it, I sail us there, we split it.'], ['a', 'Sixty-forty.'], ['b', 'Sixty-forty my way.'], ['a', 'Sixty-forty my way, Captain.']],
    S: [['b', 'You know, you\'re the only guy I\'ve ever split treasure with fair and square.'], ['a', 'You tried to cheat me four times.'], ['b', 'And you caught me every time. That\'s what I like about you.']],
  },
  'knuckle|salvatore': {
    C: [['b', 'Step right up! Try your luck! Squid-hunt, only ten Rupees!'], ['a', 'I\'ll take a chart instead.'], ['b', 'Everyone wants charts. Nobody wants squid.']],
    B: [['a', 'You\'ve run games on every island I\'ve visited.'], ['b', 'A man\'s gotta make a living! And you\'ve found treasure on every island I\'ve run games on.'], ['a', 'Coincidence.'], ['b', 'Is it?']],
    A: [['b', 'Here. Free game. For a fellow wanderer.'], ['a', 'Is it rigged?'], ['b', 'A little. In your favour this time.']],
  },
  'davidJr|uncleRupee': {
    C: [['b', 'Little man in white. Offer me Rupees, and I shall give you paradise.'], ['a', 'Paradise is a nap.'], ['b', '...That can be arranged.']],
    B: [['a', 'Do you ever do any work, Uncle Rupee?'], ['b', 'I sit on a cloud and receive offerings.'], ['a', 'How do I get that job?']],
    A: [['b', 'You complain endlessly and work anyway. You would make a fine Rupeelander.'], ['a', 'Is that a compliment?'], ['b', 'Hoh! It is the highest one I give.']],
  },
  'davidJr|morshu': {
    C: [['b', 'Lamp oil? Rope? Bombs?'], ['a', 'Just a chair.'], ['b', 'Sorry. I don\'t sell chairs.']],
    B: [['a', 'You stand behind that counter all day. Isn\'t it exhausting?'], ['b', 'Mmmmm. It\'s my job, my friend.'], ['a', 'I know exactly how you feel.']],
    A: [['b', 'You want this stool? It\'s yours, my friend.'], ['a', 'For how many Rupees?'], ['b', 'Mmmmm. Free. For a fellow working man.'], ['a', '...I think I\'m going to cry.']],
  },
  'davidJr|heroOfWinds': {
    C: [['a', 'You. The kid with the sword. Stop asking me to help.'], ['n', 'Link holds out a Tingle Statue and tilts his head.'], ['a', 'No. No more statues.']],
    B: [['a', 'Why do you always get the boss key and I always get the crank?'], ['n', 'Link hands him the crank. It\'s a very big crank.'], ['a', 'This is not the comfort you think it is.']],
    A: [['n', 'Link helps David Jr. carry a crate of charts up the tower stairs, without being asked.'], ['a', '...Thanks. Don\'t tell Tingle. He\'ll think I have friends.']],
    S: [['a', 'Look, kid. If you ever need someone to turn a crank, or carry something, or complain loudly about it, I\'m your man.'], ['n', 'Link grins and gives him a thumbs up.'], ['a', 'Ugh. Fine. Friends. Not related.']],
  },
  // ───────── The Ocarina of Time scarecrows ─────────
  'kakashi|pierre': {
    C: [['b', 'Another scarecrow! Do you like to dance?'], ['a', 'I like to stand very still.'], ['b', 'That is also a kind of dancing.']],
    B: [['a', 'How do you pop up out of the ground like that?'], ['b', 'I burrow! Straw is very good for burrowing.'], ['a', 'Mine just gets muddy.']],
    A: [['b', 'You want a brain, I hear.'], ['a', 'I do.'], ['b', 'I just want a good song. Maybe a brain is a song you haven\'t heard yet.'], ['a', 'That\'s either very deep or nonsense.'], ['b', 'Both!']],
    S: [['b', 'Teach me to stand still, and I\'ll teach you to dance.'], ['a', 'Deal. But only slowly.'], ['n', 'Two scarecrows sway together in a field, one very carefully, one very wildly.']],
  },
  'bonooru|kakashi': {
    C: [['a', 'A new friend! Do you know any songs?'], ['b', 'I know the sound crows make when they leave.'], ['a', 'Wonderful! Sing it again!']],
    B: [['b', 'You remember every song you\'ve ever heard?'], ['a', 'Every single one! I can\'t forget them.'], ['b', 'That sounds like having a very good brain.'], ['a', 'Oh! I suppose it does.']],
    A: [['a', 'You could have a brain like mine, Kakashi. Just listen. Listening is how you learn.'], ['b', 'I\'ve been listening to you all day.'], ['a', 'And?'], ['b', 'And I think I\'ve learned you never stop talking.']],
    S: [['a', 'I wrote a song for you. Well, I remembered one. It\'s about a scarecrow who wanted a brain.'], ['b', 'How does it end?'], ['a', 'He realises he had one all along.'], ['b', '...I like that ending.']],
  },
  'bonooru|pierre': {
    C: [['b', 'Brother! I learned a new song!'], ['a', 'Play it for me! I\'ll remember it forever!'], ['b', 'You remember everything forever.']],
    B: [['a', 'Why do you always wander off, Pierre?'], ['b', 'Someone might be playing my song somewhere! I have to be ready to pop up!'], ['a', 'And I wait by the lake, in case they come back.']],
    A: [['b', 'When I went to Termina, I hummed your songs every night.'], ['a', 'You remembered them?'], ['b', 'You\'re the one who remembers. I just couldn\'t forget you.']],
    S: [['a', 'Let\'s make a song together. One for both of us.'], ['b', 'You remember it, and I\'ll dance it!'], ['n', 'By the lake, two scarecrows sing and spin until the sun comes up.']],
  },
  'link|pierre': {
    C: [['b', 'You! You\'re the boy with the ocarina! Play me something!'], ['n', 'Link plays eight notes. They are not very good.'], ['b', 'Perfect! I\'ll never forget it!']],
    B: [['b', 'You played my song in the Forest Temple and I came right away! Did you see?'], ['n', 'Link nods. He looks slightly alarmed.'], ['b', 'I\'m very good at popping up.']],
    A: [['b', 'Seven years, and you still remembered our song.'], ['n', 'Link plays it again, slower this time, and it\'s actually rather nice.'], ['b', 'You got better! I can tell!']],
    S: [['b', 'Hero, wherever you go — the past, the future, a whole other world — play our song and I\'ll be there.'], ['n', 'Link puts the ocarina to his lips and plays it, just to be sure.'], ['b', 'Ta-da!']],
  },
  'pierre|youngLink': {
    C: [['a', 'A little one with an ocarina! Teach me a song!'], ['n', 'Young Link plays the first eight notes he can think of.'], ['a', 'Marvellous! I\'ll hold onto that one.']],
    B: [['a', 'You know, the big you played me a song once. Different notes, same face.'], ['n', 'Young Link looks puzzled, and a little worried.'], ['a', 'Don\'t worry about it. Time is strange.']],
    A: [['n', 'Young Link sits by the scarecrow and plays every song he knows, one after another.'], ['a', 'Saria\'s Song! Epona\'s Song! Oh, that one\'s sad. Play it again.']],
    S: [['a', 'Whatever happens, little hero, I\'ll remember your song. Even if you forget it.'], ['n', 'Young Link plays it once more, loud and proud.'], ['a', 'I\'ll never forget that.']],
  },
  'pierre|terminaLink': {
    C: [['a', 'Have we met? You look like a boy who played me a song by a lake.'], ['n', 'Link stares. Then slowly pulls out his ocarina.'], ['a', 'It IS you! In Termina!']],
    B: [['a', 'Three days, and then the moon falls? How dreadful. Play me something to cheer us up.'], ['n', 'Link plays the Scarecrow\'s Song. Pierre dances. Somewhere, the moon seems to slow a little.']],
    A: [['a', 'You keep going back to the first day, don\'t you? I can tell. You remember things.'], ['n', 'Link nods slowly.'], ['a', 'So do I. It\'s lonely, remembering. But at least we remember together.']],
    S: [['a', 'Every time the three days start over, play me our song. I\'ll learn it again, just for you.'], ['n', 'Link plays it. He has played it a hundred times. Pierre dances as though it were the first.']],
  },
  'pierre|tingle': {
    C: [['b', 'A dancing scarecrow! Are you a forest fairy?'], ['a', 'I\'m a scarecrow, silly. Are you?'], ['b', 'Tingle is a fairy! Almost!']],
    B: [['a', 'I saw you in Termina too, floating on a balloon, shouting magic words.'], ['b', 'Kooloo-Limpah!'], ['a', 'Yes, those. Teach me!']],
    A: [['b', 'Kooloo-Limpah!'], ['a', 'Kooloo-Limpah!'], ['n', 'The scarecrow and the cartographer dance in circles until they both fall over.']],
  },
  'dampe|pierre': {
    C: [['a', 'Heh heh. A scarecrow, out by the graves? You\'re a long way from the lake.'], ['b', 'I go wherever someone plays my song!'], ['a', 'Nobody plays songs out here. Just me and my shovel.']],
    B: [['b', 'Do you dig for treasure?'], ['a', 'Heh. I dig for whatever the ground gives me.'], ['b', 'I pop out of the ground! Maybe you\'ll dig me up one day!']],
    A: [['a', 'I hummed a bit while digging tonight. Didn\'t think anyone was listening.'], ['b', 'I was! I remember it! Hm hm hmmm...'], ['a', 'Heh heh. Nobody\'s ever remembered one of mine before.']],
  },
  'bonooru|link': {
    C: [['a', 'Play me something, boy! Anything at all!'], ['n', 'Link plays the Song of Storms. It rains on Bonooru.'], ['a', 'Marvellous! A bit wet!']],
    B: [['a', 'I remember every song you\'ve ever played me. Even the bad ones.'], ['n', 'Link looks wounded.'], ['a', 'Especially the bad ones! They\'re the most memorable!']],
    A: [['n', 'Link sits by the lake with Bonooru while the army sleeps, playing quietly.'], ['a', 'You play like someone who\'s lost a lot of time.'], ['n', 'Link stops for a moment. Then he keeps playing.']],
    S: [['a', 'When all this is done, come back to the lake and play for me. I\'ll remember it, so you won\'t have to.'], ['n', 'Link smiles and plays one last song.'], ['a', 'That one. That\'s the one I\'ll keep.']],
  },
  'bonooru|youngLink': {
    C: [['a', 'Little hero! Play me a tune!'], ['n', 'Young Link plays Saria\'s Song, very fast.'], ['a', 'Lively! I love it!']],
    B: [['a', 'That song you keep playing — someone taught you it, didn\'t they?'], ['n', 'Young Link nods, and looks toward the forest.'], ['a', 'Then I\'ll remember it for both of you.']],
    A: [['n', 'Young Link teaches Bonooru the Song of Time. Bonooru plays it back perfectly on the first try.'], ['a', 'What a strange song. It sounds like it goes on forever.']],
    S: [['a', 'Grow up well, little one. And whenever you miss the forest, play Saria\'s Song for me.'], ['n', 'Young Link plays it. Bonooru hums along, every note right.']],
  },
  'bonooru|saria': {
    C: [['b', 'Oh! A scarecrow who likes music! I didn\'t know there were any!'], ['a', 'There are two! And we like your song very much.'], ['b', 'You know my song?']],
    B: [['a', 'Your song is everywhere. In the woods, in the lake, in the boy\'s ocarina.'], ['b', 'I play it so my friends can always find me.'], ['a', 'And I remember it so they can always find each other.']],
    A: [['b', 'Can you remember a new one for me? I wrote it for the Sages.'], ['a', 'Play it! I\'ll never let it go.'], ['n', 'Saria plays. Bonooru listens, utterly still for once.']],
    S: [['b', 'If I ever have to stay in the temple and can\'t come out, will you play my songs for the forest?'], ['a', 'Every day, Saria. Every single day.']],
  },
  'bonooru|kass': {
    C: [['b', 'Ah, a fellow musician! Would you care for a duet?'], ['a', 'Oh yes! Yes please!'], ['n', 'Kass plays an accordion. Bonooru plays... arm-straw. It works.']],
    B: [['b', 'My teacher left behind songs that hide secrets. I sing them to remember.'], ['a', 'I remember them for you! Then you can sing them to someone new.'], ['b', 'What a generous scarecrow.']],
    A: [['a', 'Your songs are so sad, Kass.'], ['b', 'They are songs of a kingdom that fell. But a sad song, sung well, keeps something alive.'], ['a', 'Then I\'ll keep it alive too.']],
    S: [['b', 'Let us compose something together. A song with no secrets in it at all.'], ['a', 'Just a happy one?'], ['b', 'Just a happy one.'], ['n', 'It takes them all night. It is very, very happy.']],
  },
  'bonooru|octavo': {
    C: [['b', 'A scarecrow who claims to remember every song. How quaint.'], ['a', 'Play me one, and I\'ll prove it!'], ['n', 'Octavo plays a long, cruel melody on the Golden Lute. Bonooru plays it right back.'], ['b', '...Hm.']],
    B: [['b', 'You play my music better than my students did.'], ['a', 'Your music is beautiful. It\'s just very angry.'], ['b', 'Music is the only thing worth being angry about.']],
    A: [['a', 'Why do you play so that people have to obey?'], ['b', 'Because they never listened otherwise.'], ['a', 'I always listen.'], ['n', 'Octavo has no answer to that, for a while.']],
    S: [['b', 'Very well, scarecrow. A song with no control in it. Only music.'], ['a', 'And I\'ll remember it, so it lasts forever.'], ['b', 'Forever. Yes. That is a fitting audience.']],
  },
  'bonooru|sharp': {
    C: [['a', 'A composer! Play me a song!'], ['b', 'My songs bring sorrow, little scarecrow.'], ['a', 'I\'ll remember the sorrow, then.']],
    B: [['b', 'My brother and I wrote our music together, once.'], ['a', 'Then play me his part, and I\'ll remember both.'], ['b', '...You would do that?']],
    A: [['n', 'Sharp plays a song he hasn\'t played in a hundred years. Bonooru plays it back, and Sharp has to look away.'], ['b', 'It sounds different, coming from someone who loves it.']],
  },
  'bonooru|flat': {
    C: [['b', 'A scarecrow. In the graveyard. Unusual.'], ['a', 'A ghost! A musical ghost! Play me something!'], ['b', 'My song lifts curses.'], ['a', 'Oh, I love it already.']],
    B: [['a', 'Your song is so gentle.'], ['b', 'My brother\'s is not. We never agreed on anything, except music.'], ['a', 'Then music was what held you together.']],
    A: [['b', 'Will you remember our songs, scarecrow? Both of them? When we are gone?'], ['a', 'Both of them, every note, forever.'], ['b', 'Then we are not gone.']],
  },
  'bonooru|fado': {
    C: [['b', 'A scarecrow who plays! Do you like the violin?'], ['a', 'I like every instrument!'], ['b', 'Splendid! I\'ll teach you the Wind God\'s Aria.']],
    B: [['a', 'Your music makes the wind blow.'], ['b', 'It\'s the Earth and Wind\'s song. Without it, the Wind Temple stays shut.'], ['a', 'Then I\'ll remember it, in case the wind ever forgets.']],
    A: [['n', 'Fado plays while Bonooru conducts, flailing his straw arms. The wind picks up around the camp.'], ['b', 'You\'re a natural!'], ['a', 'I\'m a scarecrow! I\'m always waving my arms!']],
  },
};
