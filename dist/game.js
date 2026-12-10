"use strict";
const CLASSIC_CATEGORIES = {
    1: [
        'Alltagswissen',
        'Weltall & Universum',
        'Tiere & Pflanzen',
        'Technik & Erfindungen',
        'Mythen & Legenden',
        'Kopfnüsse',
    ],
    2: [
        'Berühmte Persönlichkeiten',
        'Weltgeschichte',
        'Körper & Gesundheit',
        'Marken & Unternehmen',
        'Kunst & Kultur',
        'Zahlen & Rekorde',
    ],
};
const BOARD_SET_OPTIONS = [
    { id: 'quizmix-1', name: 'Quiznacht-Klassiker', categoriesByBoard: CLASSIC_CATEGORIES },
    {
        id: 'quizmix-2',
        name: 'Gaming-Universum',
        categoriesByBoard: {
            1: ['Minecraft', 'Fortnite', 'Pokémon', 'Super Mario', 'Roblox', 'Gaming-Begriffe'],
            2: ['The Legend of Zelda', 'Among Us', 'PlayStation', 'Minecraft-Experten', 'Fortnite-Momente', 'E-Sport'],
        },
    },
    {
        id: 'quizmix-3',
        name: 'Fantasy & Film',
        categoriesByBoard: {
            1: ['Harry Potter', 'Star Wars', 'Marvel-Universum', 'Pixar-Filme', 'Anime-Welten', 'Horror-Kino'],
            2: ['Mittelerde', 'Disney-Klassiker', 'Serienhits', 'Sitcoms', 'Filmregie & Kamera', 'Streamingwissen'],
        },
    },
    {
        id: 'quizmix-4',
        name: 'Internet & Creator',
        categoriesByBoard: {
            1: ['YouTube', 'Twitch & Live', 'TikTok', 'Meme-Kultur', 'Emojis & Emotes', 'Social Media'],
            2: ['Internet-Ursprünge', 'Creator & Influencer', 'Online-Slang', 'Viral Challenges', 'Chat-Etikette', 'Apps & Plattformen'],
        },
    },
    {
        id: 'quizmix-5',
        name: 'Snack-Attack',
        categoriesByBoard: {
            1: ['Fast Food', 'Schokolade & Süßes', 'Getränke', 'Snacks aus aller Welt', 'Backstube', 'Küchenwerkzeug'],
            2: ['Gewürzregal', 'Frühstück', 'Desserts', 'Pizza & Pasta', 'Food-Marken', 'Obst & Gemüse'],
        },
    },
];
const THEMED_QUESTION_CONTENT = {
    'quizmix-2': {
        Minecraft: [
            ['Wie heißt der Gegenstand, mit dem man ein Netherportal entzünden kann?', 'Feuerzeug'],
            ['Welcher Mob droppt die seltene Schleimkugel „Schleimball“?', 'Schleim'],
            ['Welchen Effekt erhält man, wenn man einen verdächtigen Trank mit einem Spinnenauge verdirbt?', 'Schwäche'],
            ['Wie heißt die Verzauberung, mit der man beim Schleichen auf Soulsand und Soulsoil schneller wird?', 'Soul Speed'],
        ],
        Fortnite: [
            ['Welches Spielgenre machte Fortnite ursprünglich besonders bekannt?', 'Battle Royale'],
            ['Wie heißt die virtuelle Währung im Fortnite-Shop?', 'V-Bucks'],
            ['Welche der folgenden Collabs gab es in Fortnite NICHT? Der gestiefelte Kater, Southpark, ' +
                    'Spongebob oder Kung-Fu Panda', 'Spongebob'],
            ['Wie viele Saisons hatte Fortnite insgesamt?', '44 Saisons (C1S1-10, C2S1-8, C3S1-4, C4S1-4+OG, C5S1-4+Remix, ' +
                    'C6S1-4+C6MS1-2, C7S1-4+MS, IS1) Toleranz: +/- 4'],
        ],
        Pokémon: [
            ['Welches gelbe Pokémon ist das bekannteste Maskottchen der Reihe?', 'Pikachu'],
            ['Womit versucht man wilde Pokémon zu fangen?', 'Pokébälle'],
            ['Welche Pflanzen-Pokémon-Entwicklung gehört zu Bisasam?', 'Bisaknosp'],
            ['Wie heißt die Region der ersten Pokémon-Spiele mit Städten wie Vertania und Azuria?', 'Kanto'],
        ],
        'Super Mario': [
            ['Wie heißt Marios Bruder, der oft ein grünes Outfit trägt?', 'Luigi'],
            ['Welcher Gegenstand lässt Mario wachsen?', 'Superpilz'],
            ['Wie heißt die Prinzessin, die Mario häufig aus Bowsers Schloss rettet?', 'Prinzessin Peach'],
            ['Wie heißt Marios langjähriger Gegenspieler, der wie eine riesige Schildkröte aussieht?', 'Bowser'],
        ],
        Roblox: [
            ['Wie heißt die virtuelle Währung, mit der man auf Roblox Items und Spielpässe kaufen kann?', 'Robux'],
            ['Wie heißt der Marktplatz, auf dem Spieler Kleidung und Accessoires für ihre Avatare kaufen können?', 'Marketplace'],
            ['Wie heißt die Programmiersprache, die Roblox Studio hauptsächlich verwendet?', 'Luau'],
            ['Wie heißt das Roblox-System, mit dem Entwickler eigene Gegenstände und Fähigkeiten über einen bezahlten Einmalkauf anbieten können?', 'Developer Products'],
        ],
        'Gaming-Begriffe': [
            ['Wie nennt man eine computergesteuerte Spielfigur, die nicht von einem Menschen gesteuert wird?', 'NPC'],
            ['Wie nennt man einen besonders starken Gegner am Ende eines Abschnitts?', 'Boss'],
            ['Wofür steht die Abkürzung DLC bei Videospielen?', 'Downloadable Content'],
            ['Wie heißt ein gespeicherter Zwischenstand, zu dem man später zurückkehren kann?', 'Savegame'],
        ],
        'The Legend of Zelda': [
            ['Wie heißt der grün gekleidete Held der Reihe?', 'Link'],
            ['Wie heißt das Königreich, in dem viele Zelda-Abenteuer spielen?', 'Hyrule'],
            ['Welches Instrument spielt Link in „Ocarina of Time“?', 'Okarina'],
            ['Wie heißt das Triforce-Fragment, das mit Mut verbunden ist?', 'Triforce des Mutes'],
        ],
        'Among Us': [
            ['Wie heißt die geheime Rolle, die Sabotage betreibt und Crewmitglieder ausschaltet?', 'Impostor'],
            ['Was erledigen die Crewmitglieder auf der Karte?', 'Aufgaben'],
            ['Welche Besprechung kann ein Spieler per Knopfdruck sofort einberufen?', 'Notfallmeeting'],
            ['Wie heißt das Raumschiff, auf dem die erste und bekannteste Karte spielt?', 'The Skeld'],
        ],
        PlayStation: [
            ['Welches japanische Unternehmen stellt die PlayStation her?', 'Sony'],
            ['Wie heißt der Controller der PlayStation 5?', 'DualSense'],
            ['Welche Zahl steht im Namen der aktuellen PlayStation-Konsole dieser Generation?', '5'],
            ['In welchem Jahr erschien die erste PlayStation in Japan?', '1994. Toleranz: +/- 4'],
        ],
        'Minecraft-Experten': [
            ['Welcher Gegenstand wird benötigt, um ein Netherportal zu entzünden?', 'Feuerzeug'],
            ['Wie heißt der seltene Gegenstand, mit dem man einen Enderman teleportieren lassen kann?', 'Enderperle'],
            ['Welcher Dorfbewohner handelt typischerweise mit Karten und Kompassen?', 'Kartograf'],
            ['Welches Erz liefert beim Abbauen mit einer Eisenspitzhacke normalerweise Diamanten?', 'Diamanterz'],
        ],
        'Fortnite-Momente': [
            ['Wie heißt der schrumpfende Gefahrenbereich, der Spielende im Battle Royale zusammenhält?', 'Sturm'],
            ['Wie heißt der Modus, in dem Bauen deaktiviert ist?', 'Null Bauen'],
            ['Wie nennt Fortnite den Sieg als letzte überlebende Person oder letztes Team?', 'Sieg Royale'],
            ['Wie heißt die berühmte Insel, auf der sich die Battle-Royale-Karte befindet?', 'Apollo'],
        ],
        'E-Sport': [
            ['Wie nennt man professionell organisierte Videospiel-Wettbewerbe?', 'E-Sport'],
            ['Wie heißt das große jährliche League-of-Legends-Turnier?', 'Worlds'],
            ['Welche Rolle übernimmt in vielen Teamshootern die Person, die das Team anführt und Strategien ansagt?', 'In-Game-Leader'],
            ['Wie heißt die internationale Meisterschaft von Dota 2, bekannt für ihren großen Preispool?', 'The International'],
        ],
    },
    'quizmix-3': {
        'Harry Potter': [
            ['Wie heißt die Schule für Hexerei und Zauberei, die Harry besucht?', 'Hogwarts'],
            ['Welches Tier bringt Harrys ersten Brief aus Hogwarts?', 'Eule'],
            ['Wie heißt Harrys Haus in Hogwarts?', 'Gryffindor'],
            ['Wie lautet der Name des Zaubers, mit dem man einen Patronus heraufbeschwört?', 'Expecto Patronum'],
        ],
        'Star Wars': [
            ['Wie heißt die Waffe der Jedi mit einer leuchtenden Energieklinge?', 'Lichtschwert'],
            ['Welcher Droide ist der goldene Protokolldroide aus den Filmen?', 'C-3PO'],
            ['Wie heißt Lukes Heimatplanet mit den zwei Sonnen?', 'Tatooine'],
            ['Welcher Schauspieler spielte Darth Vader in der Originaltrilogie als Darsteller im Kostüm?', 'David Prowse'],
        ],
        'Marvel-Universum': [
            ['Welcher Held trägt einen Schild mit einem Stern?', 'Captain America'],
            ['Wie heißt Thors Hammer?', 'Mjölnir'],
            ['Welcher Wissenschaftler verwandelt sich in einen grünen Riesen?', 'Bruce Banner'],
            ['Wie heißt die Organisation, die Nick Fury leitet?', 'S.H.I.E.L.D.'],
        ],
        'Pixar-Filme': [
            ['Wie heißt der Cowboy aus „Toy Story“?', 'Woody'],
            ['In welchem Film begegnet man dem Clownfisch Marlin?', 'Findet Nemo'],
            ['Wie heißt die Ratte, die in „Ratatouille“ kochen möchte?', 'Remy'],
            ['Wie heißt die Familie aus dem Film „Die Unglaublichen“ mit Nachnamen?', 'Parr'],
        ],
        'Anime-Welten': [
            ['Wie heißt der Strohhut-Pirat aus „One Piece“?', 'Monkey D. Ruffy'],
            ['Welche Fähigkeit nutzt Naruto, um viele Doppelgänger zu erschaffen?', 'Schatten-Doppelgänger'],
            ['Wie heißt die Welt, in der Son Goku in „Dragon Ball“ lebt?', 'Erde'],
            ['Welches Studio produzierte „Chihiros Reise ins Zauberland“?', 'Studio Ghibli'],
        ],
        'Horror-Kino': [
            ['Wie heißt die Puppe aus der gleichnamigen Horrorfilmreihe?', 'Chucky'],
            ['In welcher Filmreihe taucht der Killer Ghostface auf?', 'Scream'],
            ['Wie heißt das Hotel im Film „The Shining“?', 'Overlook Hotel'],
            ['Welcher Regisseur schuf den Horrorfilm „Psycho“ aus dem Jahr 1960?', 'Alfred Hitchcock'],
        ],
        Mittelerde: [
            ['Wie heißt der Hobbit, der den Einen Ring nach Mordor bringen soll?', 'Frodo Beutlin'],
            ['Wie heißt Gandalfs Pferd?', 'Schattenfell'],
            ['Wie heißt die Heimat der Elben, die von Elrond regiert wird?', 'Bruchtal'],
            ['Wie lautet der Name des dunklen Herrschers, der den Einen Ring schmiedete?', 'Sauron'],
        ],
        'Disney-Klassiker': [
            ['Wie heißt die Meerjungfrau im gleichnamigen Disney-Film?', 'Arielle'],
            ['Welches Tier ist Simba in „Der König der Löwen“?', 'Löwe'],
            ['Wie heißt die Schneekönigin aus „Die Eiskönigin“?', 'Elsa'],
            ['Wie heißt der fliegende Elefant aus dem Disney-Klassiker von 1941?', 'Dumbo'],
        ],
        Serienhits: [
            ['In welcher Stadt leben viele Figuren der Serie „Friends“?', 'New York'],
            ['Wie heißt die Familie im Zentrum der Serie „Die Simpsons“ mit Nachnamen?', 'Simpson'],
            ['In welcher Serie gibt es die fiktive Stadt Hawkins?', 'Stranger Things'],
            ['Wie heißt der Chemielehrer, der in „Breaking Bad“ zum Drogenproduzenten wird?', 'Walter White'],
        ],
        Sitcoms: [
            ['Wie heißt der Café-Treffpunkt der Freunde in der Sitcom „Friends“?', 'Central Perk'],
            ['Welche US-Sitcom spielt überwiegend in einem Büro der Firma Dunder Mifflin?', 'The Office'],
            ['Wie heißt der Nachbar der Familie Bundy in „Eine schrecklich nette Familie“?', 'Steve Rhoades'],
            ['Welche Sitcom begleitet Sheldon, Leonard und ihre Freunde?', 'The Big Bang Theory'],
        ],
        'Filmregie & Kamera': [
            ['Wie nennt man die Person, die einen Film künstlerisch und organisatorisch inszeniert?', 'Regisseur oder Regisseurin'],
            ['Wie heißt der Text, der Dialoge und Szenen eines Films festhält?', 'Drehbuch'],
            ['Wie nennt man eine ununterbrochene Aufnahme ohne Schnitt?', 'One-Shot'],
            ['Welcher Regisseur führte bei „Pulp Fiction“ und „Kill Bill“ Regie?', 'Quentin Tarantino'],
        ],
        Streamingwissen: [
            ['Wie nennt man das laufende Abspielen von Medien über das Internet?', 'Streaming'],
            ['Welcher Streamingdienst ist für die Serie „The Crown“ bekannt?', 'Netflix'],
            ['Wie heißt die Funktion, mit der man eine Folge automatisch zur nächsten fortsetzt?', 'Autoplay'],
            ['Welcher Streamingdienst gehört zu Disney und trägt den Namen des Studios?', 'Disney+'],
        ],
    },
    'quizmix-4': {
        YouTube: [
            ['Wie heißt die Video-Plattform, die 2005 gegründet wurde?', 'YouTube'],
            ['Wie nennt man eine Person, die regelmäßig Videos auf YouTube veröffentlicht?', 'YouTuber'],
            ['Wie heißt das Bild, das ein Video vor dem Anklicken präsentiert?', 'Thumbnail'],
            ['Welches Unternehmen kaufte YouTube im Jahr 2006?', 'Google'],
        ],
        'Twitch & Live': [
            ['Wie heißt die Plattform, die vor allem für Livestreams und Gaming bekannt ist?', 'Twitch'],
            ['Wie nennt man die laufenden Nachrichten der Zuschauenden während eines Streams?', 'Chat'],
            ['Wie heißt das Abzeichen für bezahlte Kanalmitgliedschaften auf Twitch?', 'Sub'],
            ['Wie heißt die Twitch-Funktion, mit der ein Streamer Zuschauende gesammelt zu einem anderen Kanal schickt?', 'Raid'],
        ],
        TikTok: [
            ['Welche Kurzvideo-App ist für ihren personalisierten „Für dich“-Feed bekannt?', 'TikTok'],
            ['Wie nennt man eine wiederkehrende Tanz- oder Mitmachidee auf der Plattform?', 'Trend'],
            ['Welche Art von Videoformat ist auf TikTok besonders typisch: kurze Hochkantclips oder lange Querformatfilme?', 'Kurze Hochkantclips'],
            ['Wie heißt die chinesische Version von TikTok?', 'Douyin'],
        ],
        'Meme-Kultur': [
            ['Wie nennt man ein Bild oder Video, das online humorvoll weiterverbreitet und verändert wird?', 'Meme'],
            ['Was ergänzt man oft unter ein Meme, um den Witz zu erklären?', 'Bildunterschrift'],
            ['Wie nennt man es, wenn ein Meme plötzlich sehr viele Menschen erreicht?', 'Viral gehen'],
            ['Wie heißt das berühmte Meme mit einem Hund in einem brennenden Raum und dem Satz „This is fine“?', 'This Is Fine'],
        ],
        'Emojis & Emotes': [
            ['Wie heißt das kleine gelbe Symbol, das Gefühle in Nachrichten ausdrückt?', 'Emoji'],
            ['Wie nennt man ein eigenes Bildsymbol, das vor allem in Twitch-Chats genutzt wird?', 'Emote'],
            ['Welches Emoji zeigt meist Freude und Lachen mit Freudentränen?', '😂'],
            ['Wie heißt das Twitch-Emote mit einem grünen Froschgesicht, das oft für ironische Reaktionen steht?', 'Pepe / Pepega'],
        ],
        'Social Media': [
            ['Wie nennt man eine Person, die einem Konto folgt?', 'Follower'],
            ['Wie heißt eine kurze Text- oder Bildveröffentlichung in einem sozialen Netzwerk?', 'Post'],
            ['Wie nennt man das Verlinken einer Person mit ihrem Nutzernamen in einem Beitrag?', 'Taggen'],
            ['Welche Plattform änderte 2023 ihren Namen von Twitter zu X?', 'Twitter'],
        ],
        'Internet-Ursprünge': [
            ['Wie heißt das weltweite Netzwerk aus miteinander verbundenen Computern?', 'Internet'],
            ['Wofür steht die Abkürzung WWW?', 'World Wide Web'],
            ['Wie nennt man die eindeutige Adresse einer Webseite?', 'URL'],
            ['In welchem Jahr wurde die erste Webseite am CERN veröffentlicht?', '1991'],
        ],
        'Creator & Influencer': [
            ['Wie nennt man Menschen, die online regelmäßig eigene Inhalte veröffentlichen?', 'Content Creator'],
            ['Wie heißt eine bezahlte Kooperation zwischen einer Marke und einer Online-Persönlichkeit?', 'Sponsoring'],
            ['Was beschreibt die Kennzahl „Engagement“ bei einem Social-Media-Beitrag?', 'Interaktionen der Community'],
            ['Wie nennt man die Gruppe von Menschen, die einem Creator regelmäßig folgt?', 'Community'],
        ],
        'Online-Slang': [
            ['Welche Abkürzung steht im Chat für „be right back“?', 'BRB'],
            ['Was bedeutet „DM“ in sozialen Netzwerken?', 'Direktnachricht'],
            ['Welche englische Abkürzung drückt laut ein Lachen aus?', 'LOL'],
            ['Was bedeutet „POV“ am Anfang eines Videos?', 'Point of View'],
        ],
        'Viral Challenges': [
            ['Wie nennt man eine Aufgabe, zu der viele Menschen eigene Videos oder Beiträge erstellen?', 'Challenge'],
            ['Welche Challenge forderte Menschen auf, sich einen Eimer Eiswasser über den Kopf zu schütten?', 'Ice Bucket Challenge'],
            ['Wie heißt die Tanz-Challenge, die 2018 durch den Song „In My Feelings“ bekannt wurde?', 'Kiki Challenge'],
            ['Wie nennt man die Nachahmung eines Trends, bei der man eine eigene Version veröffentlicht?', 'Remake / Teilnahme'],
        ],
        'Chat-Etikette': [
            ['Wie nennt man das Schreiben ausschließlich in Großbuchstaben, das oft wie Rufen wirkt?', 'Caps Lock'],
            ['Was sollte man tun, bevor man einen Link aus einer unbekannten Nachricht öffnet?', 'Quelle prüfen'],
            ['Wie nennt man unerwünschte, massenhaft verschickte Nachrichten?', 'Spam'],
            ['Welche Funktion nutzt man, um beleidigende oder verdächtige Inhalte an eine Plattform zu melden?', 'Melden'],
        ],
        'Apps & Plattformen': [
            ['Welche App ist für verschlüsselte Nachrichten und grüne Sprechblasen bekannt?', 'WhatsApp'],
            ['Welche Plattform wird häufig für gemeinsame Server und Sprachkanäle genutzt?', 'Discord'],
            ['Wie heißt Apples digitale Vertriebsplattform für iPhone-Apps?', 'App Store'],
            ['Welche Plattform für berufliche Kontakte gehört zu Microsoft?', 'LinkedIn'],
        ],
    },
    'quizmix-5': {
        'Fast Food': [
            ['Wie nennt man ein schnell serviertes Essen, das häufig zum Mitnehmen gedacht ist?', 'Fast Food'],
            ['Welche Beilage aus frittierten Kartoffelstreifen wird oft zu Burgern serviert?', 'Pommes frites'],
            ['Wie heißt ein Burger mit Käse im Namen?', 'Cheeseburger'],
            ['Aus welchem Land stammt das moderne Hamburger-Sandwich seinem Namen nach?', 'Deutschland'],
        ],
        'Schokolade & Süßes': [
            ['Aus welcher Pflanze wird Kakao für Schokolade gewonnen?', 'Kakaobaum'],
            ['Welche Schokoladensorte enthält typischerweise Milchpulver?', 'Vollmilchschokolade'],
            ['Wie heißt die französische Süßigkeit aus karamellisiertem Zucker und Mandeln?', 'Krokant'],
            ['Welche Zutat macht dunkle Schokolade neben Kakaomasse und Zucker besonders cremig?', 'Kakaobutter'],
        ],
        Getränke: [
            ['Welches Getränk wird aus gerösteten Bohnen aufgebrüht?', 'Kaffee'],
            ['Welche Frucht ist die Hauptzutat von klassischer Limonade?', 'Zitrone'],
            ['Welcher Tee wird traditionell aus den Blättern der Pflanze Camellia sinensis hergestellt?', 'Grüner oder schwarzer Tee'],
            ['Wie nennt man Wasser, dem durch Druck Kohlensäure zugesetzt wurde?', 'Sprudelwasser'],
        ],
        'Snacks aus aller Welt': [
            ['Aus welchem Land stammt der Snack Sushi?', 'Japan'],
            ['Wie heißt das mexikanische Gericht aus einer gefüllten, gefalteten Tortilla?', 'Taco'],
            ['Wie heißen die knusprigen Kichererbsenbällchen aus der levantinischen Küche?', 'Falafel'],
            ['Welche indische Teigtasche wird oft mit Kartoffeln gefüllt und frittiert?', 'Samosa'],
        ],
        Backstube: [
            ['Welches Triebmittel lässt viele Brotteige aufgehen?', 'Hefe'],
            ['Wie nennt man das Ausrollen eines Teigs mit einem Nudelholz?', 'Ausrollen'],
            ['Welche Zutat sorgt in einem klassischen Rührkuchen für Süße und Volumen?', 'Zucker'],
            ['Wie heißt der französische Blätterteigkringel, dessen Name „Halbmond“ bedeutet?', 'Croissant'],
        ],
        Küchenwerkzeug: [
            ['Mit welchem Werkzeug schneidet man Gemüse in dünne Scheiben?', 'Messer'],
            ['Welches Gerät zerkleinert Zutaten mit rotierenden Klingen im Behälter?', 'Mixer'],
            ['Wie heißt das Werkzeug, mit dem man Schale fein abreiben kann?', 'Reibe'],
            ['Welches Küchengerät misst Zutaten besonders genau in Gramm?', 'Küchenwaage'],
        ],
        Gewürzregal: [
            ['Welches Gewürz färbt viele Gerichte gelb und wird aus einer Wurzel gewonnen?', 'Kurkuma'],
            ['Welches Gewürz wird oft in Zimtstangenform verkauft und passt zu Apfelkuchen?', 'Zimt'],
            ['Aus welcher Pflanze stammen schwarze Pfefferkörner?', 'Pfeffer'],
            ['Welches kostbare Gewürz wird aus den Narben einer Krokusblüte gewonnen?', 'Safran'],
        ],
        Frühstück: [
            ['Welches Getreide wird häufig zu Haferflocken verarbeitet?', 'Hafer'],
            ['Wie heißt ein Frühstücksei, dessen Schale beim Kochen entfernt wurde und dessen Dotter noch weich ist?', 'Weiches Ei'],
            ['Welches Gebäck mit Loch in der Mitte ist typisch für ein New Yorker Frühstück?', 'Bagel'],
            ['Wie heißt das französische Frühstücksgericht aus Ei, Milch und getoastetem Brot?', 'Armer Ritter / French Toast'],
        ],
        Desserts: [
            ['Welche Süßspeise wird aus gefrorener Milch oder Sahne hergestellt?', 'Eiscreme'],
            ['Wie heißt die italienische Nachspeise mit Kaffee, Mascarpone und Löffelbiskuits?', 'Tiramisu'],
            ['Welche französische Nachspeise hat eine karamellisierte Zuckerkruste auf Vanillecreme?', 'Crème brûlée'],
            ['Wie heißt der österreichische Mehlspeisen-Klassiker aus dünn gezogenem Teig mit Apfelfüllung?', 'Apfelstrudel'],
        ],
        'Pizza & Pasta': [
            ['Welche runde italienische Speise wird oft mit Tomatensauce und Käse belegt?', 'Pizza'],
            ['Wie heißt die röhrenförmige Pasta, die oft mit einer kräftigen Sauce serviert wird?', 'Penne'],
            ['Welche Käsesorte gehört klassisch auf eine Pizza Margherita?', 'Mozzarella'],
            ['Wie heißt die gefüllte Pasta, deren Name auf Italienisch „kleine Nabel“ bedeutet?', 'Tortellini'],
        ],
        'Food-Marken': [
            ['Welche Marke ist für den goldenen Schokoriegel mit Erdnüssen bekannt?', 'Snickers'],
            ['Welche Fast-Food-Kette ist für den Whopper bekannt?', 'Burger King'],
            ['Welcher Kekshersteller produziert die Kekse mit zwei dunklen Hälften und Cremefüllung?', 'Oreo / Mondelez'],
            ['Welche italienische Marke stellt die Nuss-Nougat-Creme Nutella her?', 'Ferrero'],
        ],
        'Obst & Gemüse': [
            ['Welches gelbe Obst ist botanisch eine Beere und wächst in Büscheln?', 'Banane'],
            ['Welches Gemüse sorgt beim Schneiden häufig für tränende Augen?', 'Zwiebel'],
            ['Wie nennt man die rote Frucht, die botanisch zu den Beeren zählt und oft als Gemüse verwendet wird?', 'Tomate'],
            ['Welches Gemüse ist die Hauptzutat von Sauerkraut?', 'Weißkohl'],
        ],
    },
};
const QUESTION_VALUES = {
    1: [100, 200, 300, 500],
    2: [200, 400, 600, 1000],
};
function buildThemedQuestionBank() {
    var _a;
    var _b;
    const questions = [];
    for (const set of BOARD_SET_OPTIONS.slice(1)) {
        for (const board of [1, 2]) {
            for (const category of set.categoriesByBoard[board]) {
                const clues = (_b = (_a = THEMED_QUESTION_CONTENT[set.id]) === null || _a === void 0 ? void 0 : _a[category]) !== null && _b !== void 0 ? _b : [];
                const categoryId = category.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
                clues.forEach(([prompt, answer], index) => {
                    questions.push({
                        id: `${set.id}-${board}-${categoryId}-${QUESTION_VALUES[board][index]}`,
                        category,
                        points: QUESTION_VALUES[board][index],
                        board,
                        prompt,
                        answer,
                    });
                });
            }
        }
    }
    return questions;
}
class JeopardyGame {
    constructor() {
        this.baseCategoriesByBoard = CLASSIC_CATEGORIES;
        this.boardSetOptions = BOARD_SET_OPTIONS;
        this.values = [100, 200, 300, 500];
        this.questionBank = [
            // =========================
            // SPIELBRETT 1
            // =========================
            // ALLTAGSWISSEN
            {
                id: 'general-100',
                category: 'Alltagswissen',
                points: 100,
                board: 1,
                prompt: 'Wie viele Minuten hat eine Stunde?',
                answer: '60 Minuten',
            },
            {
                id: 'general-200',
                category: 'Alltagswissen',
                points: 200,
                board: 1,
                prompt: 'Welche Farbe entsteht, wenn man Blau und Gelb miteinander mischt?',
                answer: 'Grün',
            },
            {
                id: 'general-300',
                category: 'Alltagswissen',
                points: 300,
                board: 1,
                prompt: 'Wie nennt man die Angst vor engen oder geschlossenen Räumen?',
                answer: 'Klaustrophobie',
            },
            {
                id: 'general-500',
                category: 'Alltagswissen',
                points: 500,
                board: 1,
                prompt: 'Wie heißt das Messgerät, mit dem man den Luftdruck bestimmt?',
                answer: 'Barometer',
            },
            // WELTALL & UNIVERSUM
            {
                id: 'kitchen-100',
                category: 'Weltall & Universum',
                points: 100,
                board: 1,
                prompt: 'Welcher Planet ist der Sonne am nächsten?',
                answer: 'Merkur',
            },
            {
                id: 'kitchen-200',
                category: 'Weltall & Universum',
                points: 200,
                board: 1,
                prompt: 'Wie heißt die Galaxie, in der sich unser Sonnensystem befindet?',
                answer: 'Milchstraße',
            },
            {
                id: 'kitchen-300',
                category: 'Weltall & Universum',
                points: 300,
                board: 1,
                prompt: 'Wie nennt man den Moment, wenn der Mond vollständig zwischen Erde und Sonne steht?',
                answer: 'Sonnenfinsternis',
            },
            {
                id: 'kitchen-500',
                category: 'Weltall & Universum',
                points: 500,
                board: 1,
                prompt: 'Wie heißt die Grenze eines Schwarzen Lochs, ab der nichts mehr entkommen kann?',
                answer: 'Ereignishorizont',
            },
            // TIERE & PFLANZEN
            {
                id: 'geography-100',
                category: 'Tiere & Pflanzen',
                points: 100,
                board: 1,
                prompt: 'Welches Tier wird auch als König der Tiere bezeichnet?',
                answer: 'Löwe',
            },
            {
                id: 'geography-200',
                category: 'Tiere & Pflanzen',
                points: 200,
                board: 1,
                prompt: 'Wie viele Beine hat eine Spinne?',
                answer: 'Acht',
            },
            {
                id: 'geography-300',
                category: 'Tiere & Pflanzen',
                points: 300,
                board: 1,
                prompt: 'Welches Säugetier kann als einziges aktiv fliegen?',
                answer: 'Die Fledermaus',
            },
            {
                id: 'geography-500',
                category: 'Tiere & Pflanzen',
                points: 500,
                board: 1,
                prompt: 'Wie heißt die Pflanze, die ihre Beute mit klebrigen Blättern fängt und verdaut?',
                answer: 'Sonnentau',
            },
            // TECHNIK & ERFINDUNGEN
            {
                id: 'brands-100',
                category: 'Technik & Erfindungen',
                points: 100,
                board: 1,
                prompt: 'Welches Gerät benutzt man, um Fotos aufzunehmen?',
                answer: 'Eine Kamera',
            },
            {
                id: 'brands-200',
                category: 'Technik & Erfindungen',
                points: 200,
                board: 1,
                prompt: 'Welche Erfindung von Johannes Gutenberg revolutionierte die Verbreitung von Büchern?',
                answer: 'Der Buchdruck mit beweglichen Lettern',
            },
            {
                id: 'brands-300',
                category: 'Technik & Erfindungen',
                points: 300,
                board: 1,
                prompt: 'Wie heißt die Technologie, mit der Geräte kabellos über kurze Entfernungen Daten austauschen können?',
                answer: 'Bluetooth',
            },
            {
                id: 'brands-500',
                category: 'Technik & Erfindungen',
                points: 500,
                board: 1,
                prompt: 'Welcher Wissenschaftler gilt als einer der Erfinder des modernen Wechselstromsystems?',
                answer: 'Nikola Tesla',
            },
            // MYTHEN & LEGENDEN
            {
                id: 'flags-100',
                category: 'Mythen & Legenden',
                points: 100,
                board: 1,
                prompt: 'Wie heißt der griechische Göttervater?',
                answer: 'Zeus',
            },
            {
                id: 'flags-200',
                category: 'Mythen & Legenden',
                points: 200,
                board: 1,
                prompt: 'Welches Fabelwesen hat den Körper eines Löwen und den Kopf eines Menschen?',
                answer: 'Die Sphinx',
            },
            {
                id: 'flags-300',
                category: 'Mythen & Legenden',
                points: 300,
                board: 1,
                prompt: 'Wie heißt der nordische Gott des Donners?',
                answer: 'Thor',
            },
            {
                id: 'flags-500',
                category: 'Mythen & Legenden',
                points: 500,
                board: 1,
                prompt: 'Wie heißt der Held der griechischen Mythologie, der den Minotaurus im Labyrinth besiegte?',
                answer: 'Theseus',
            },
            // KOPFNÜSSE
            {
                id: 'gaming-100',
                category: 'Kopfnüsse',
                points: 100,
                board: 1,
                prompt: 'Was wird nass, während es andere Dinge trocknet?',
                answer: 'Ein Handtuch',
            },
            {
                id: 'gaming-200',
                category: 'Kopfnüsse',
                points: 200,
                board: 1,
                prompt: 'Ein Vater und sein Sohn haben zusammen 36 Jahre. Der Vater ist 30 Jahre älter. Wie alt ist der Sohn?',
                answer: '3 Jahre',
            },
            {
                id: 'gaming-300',
                category: 'Kopfnüsse',
                points: 300,
                board: 1,
                prompt: 'Du überholst bei einem Rennen die Person auf dem zweiten Platz. Auf welchem Platz bist du jetzt?',
                answer: 'Auf dem zweiten Platz',
            },
            {
                id: 'gaming-500',
                category: 'Kopfnüsse',
                points: 500,
                board: 1,
                prompt: 'Du hast drei Lichtschalter außerhalb eines geschlossenen Raumes. Nur einer schaltet eine Glühbirne im Raum ein. Du darfst den Raum nur einmal betreten. Wie findest du den richtigen Schalter?',
                answer: 'Einen Schalter einige Minuten einschalten, dann ausschalten. Einen zweiten einschalten und den Raum betreten. Leuchtet die Lampe, ist es Schalter zwei. Ist sie aus, aber warm, ist es Schalter eins. Ist sie kalt, ist es Schalter drei.',
            },
            // =========================
            // SPIELBRETT 2
            // =========================
            // BERÜHMTE PERSÖNLICHKEITEN
            {
                id: 'general-2-200',
                category: 'Berühmte Persönlichkeiten',
                points: 200,
                board: 2,
                prompt: 'Welche Künstlerin ist für das Gemälde „Die Mona Lisa“ verantwortlich?',
                answer: 'Leonardo da Vinci',
            },
            {
                id: 'general-2-400',
                category: 'Berühmte Persönlichkeiten',
                points: 400,
                board: 2,
                prompt: 'Wer war die erste Frau im Weltall?',
                answer: 'Walentina Tereschkowa',
            },
            {
                id: 'general-2-600',
                category: 'Berühmte Persönlichkeiten',
                points: 600,
                board: 2,
                prompt: 'Welcher südafrikanische Politiker verbrachte 27 Jahre im Gefängnis und wurde später Präsident?',
                answer: 'Nelson Mandela',
            },
            {
                id: 'general-2-1000',
                category: 'Berühmte Persönlichkeiten',
                points: 1000,
                board: 2,
                prompt: 'Welcher Mathematiker und Informatiker gilt als einer der Begründer der theoretischen Informatik und entwickelte einen Test zur Beurteilung maschineller Intelligenz?',
                answer: 'Alan Turing',
            },
            // WELTGESCHICHTE
            {
                id: 'kitchen-2-200',
                category: 'Weltgeschichte',
                points: 200,
                board: 2,
                prompt: 'Welches Volk errichtete die berühmte Stadt Machu Picchu?',
                answer: 'Die Inka',
            },
            {
                id: 'kitchen-2-400',
                category: 'Weltgeschichte',
                points: 400,
                board: 2,
                prompt: 'Welche Stadt wurde im Jahr 79 nach Christus durch den Ausbruch des Vesuvs verschüttet?',
                answer: 'Pompeji',
            },
            {
                id: 'kitchen-2-600',
                category: 'Weltgeschichte',
                points: 600,
                board: 2,
                prompt: 'Wie hieß die Handelsroute, über die jahrhundertelang Waren zwischen Europa und Asien transportiert wurden?',
                answer: 'Die Seidenstraße',
            },
            {
                id: 'kitchen-2-1000',
                category: 'Weltgeschichte',
                points: 1000,
                board: 2,
                prompt: 'Welcher Vertrag von 1494 teilte die neu entdeckten Gebiete außerhalb Europas zwischen Spanien und Portugal auf?',
                answer: 'Der Vertrag von Tordesillas',
            },
            // KÖRPER & GESUNDHEIT
            {
                id: 'geography-2-200',
                category: 'Körper & Gesundheit',
                points: 200,
                board: 2,
                prompt: 'Welches Organ pumpt das Blut durch den menschlichen Körper?',
                answer: 'Das Herz',
            },
            {
                id: 'geography-2-400',
                category: 'Körper & Gesundheit',
                points: 400,
                board: 2,
                prompt: 'Wie viele Knochen hat ein erwachsener Mensch normalerweise?',
                answer: '206',
            },
            {
                id: 'geography-2-600',
                category: 'Körper & Gesundheit',
                points: 600,
                board: 2,
                prompt: 'Welcher Teil des Gehirns ist besonders für Gleichgewicht und Bewegungskoordination zuständig?',
                answer: 'Das Kleinhirn',
            },
            {
                id: 'geography-2-1000',
                category: 'Körper & Gesundheit',
                points: 1000,
                board: 2,
                prompt: 'Wie heißt der rote Blutfarbstoff, der Sauerstoff transportiert?',
                answer: 'Hämoglobin',
            },
            // MARKEN & UNTERNEHMEN
            {
                id: 'brands-2-200',
                category: 'Marken & Unternehmen',
                points: 200,
                board: 2,
                prompt: 'Welches Unternehmen stellt die Spielkonsole PlayStation her?',
                answer: 'Sony',
            },
            {
                id: 'brands-2-400',
                category: 'Marken & Unternehmen',
                points: 400,
                board: 2,
                prompt: 'Welcher Automobilhersteller produziert das Modell Mustang?',
                answer: 'Ford',
            },
            {
                id: 'brands-2-600',
                category: 'Marken & Unternehmen',
                points: 600,
                board: 2,
                prompt: 'Welches Unternehmen entwickelte das Betriebssystem Android ursprünglich?',
                answer: 'Android Inc. (später von Google übernommen)',
            },
            {
                id: 'brands-2-1000',
                category: 'Marken & Unternehmen',
                points: 1000,
                board: 2,
                prompt: 'Welches Unternehmen wurde 1975 von Bill Gates und Paul Allen gegründet?',
                answer: 'Microsoft',
            },
            // KUNST & KULTUR
            {
                id: 'flags-2-200',
                category: 'Kunst & Kultur',
                points: 200,
                board: 2,
                prompt: 'In welcher Stadt steht der berühmte Eiffelturm?',
                answer: 'Paris',
            },
            {
                id: 'flags-2-400',
                category: 'Kunst & Kultur',
                points: 400,
                board: 2,
                prompt: 'Wie heißt die Kunstrichtung, die unter anderem Salvador Dalí geprägt hat und Traumwelten darstellt?',
                answer: 'Surrealismus',
            },
            {
                id: 'flags-2-600',
                category: 'Kunst & Kultur',
                points: 600,
                board: 2,
                prompt: 'Welcher spanische Maler schuf das berühmte Gemälde „Guernica“?',
                answer: 'Pablo Picasso',
            },
            {
                id: 'flags-2-1000',
                category: 'Kunst & Kultur',
                points: 1000,
                board: 2,
                prompt: 'Wie heißt das traditionelle japanische Theater, das für seine stilisierten Bewegungen, aufwendigen Kostüme und Masken bekannt ist?',
                answer: 'Kabuki',
            },
            // ZAHLEN & REKORDE
            {
                id: 'gaming-2-200',
                category: 'Zahlen & Rekorde',
                points: 200,
                board: 2,
                prompt: 'Wie viele Nullen hat eine Million?',
                answer: 'Sechs',
            },
            {
                id: 'gaming-2-400',
                category: 'Zahlen & Rekorde',
                points: 400,
                board: 2,
                prompt: 'Wie viele Felder hat ein klassisches Schachbrett?',
                answer: '64',
            },
            {
                id: 'gaming-2-600',
                category: 'Zahlen & Rekorde',
                points: 600,
                board: 2,
                prompt: 'Wie viele Grad hat die Winkelsumme eines Dreiecks in der euklidischen Geometrie?',
                answer: '180 Grad',
            },
            {
                id: 'gaming-2-1000',
                category: 'Zahlen & Rekorde',
                points: 1000,
                board: 2,
                prompt: 'Wie lautet die kleinste Primzahl, die größer als 100 ist?',
                answer: '101',
            },
            ...buildThemedQuestionBank(),
        ];
        this.players = [
            { id: 'player-1', name: 'Team 1', score: 0 },
            { id: 'player-2', name: 'Team 2', score: 0 },
        ];
        this.activePlayerId = 'player-1';
        this.currentBoard = 1;
        this.selectedBoardSetId = 'quizmix-1';
        this.currentQuestion = null;
        this.completedQuestionIds = new Set();
        this.buzzedPlayerIds = new Set();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
    }
    get categoriesByBoard() {
        var _a;
        var _b;
        return (_b = (_a = this.boardSetOptions.find((option) => option.id === this.selectedBoardSetId)) === null || _a === void 0 ? void 0 : _a.categoriesByBoard) !== null && _b !== void 0 ? _b : this.boardSetOptions[0].categoriesByBoard;
    }
    get categories() {
        return this.categoriesByBoard[this.currentBoard];
    }
    get questions() {
        const categories = new Set([...this.categoriesByBoard[1], ...this.categoriesByBoard[2]]);
        return this.questionBank.filter((question) => categories.has(question.category));
    }
    get activePlayer() {
        return this.players.find((player) => player.id === this.activePlayerId);
    }
    get availableBuzzerPlayers() {
        return this.players.filter((player) => !this.buzzedPlayerIds.has(player.id));
    }
    get currentValues() {
        return this.currentBoard === 2 ? this.values.map((value) => value * 2) : this.values;
    }
    selectQuestion(questionId) {
        const question = this.questions.find((item) => item.id === questionId && item.board === this.currentBoard);
        if (!question || this.completedQuestionIds.has(questionId) || this.currentQuestion)
            return false;
        this.currentQuestion = question;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
        return true;
    }
    selectBoard(board) {
        if ((board !== 1 && board !== 2) || this.currentQuestion || board === this.currentBoard)
            return false;
        this.currentBoard = board;
        return true;
    }
    selectBoardSet(boardSetId) {
        if (!this.boardSetOptions.some((option) => option.id === boardSetId))
            return false;
        if (this.completedQuestionIds.size > 0)
            return boardSetId === this.selectedBoardSetId;
        if (this.currentQuestion)
            return false;
        this.selectedBoardSetId = boardSetId;
        this.currentBoard = 1;
        return true;
    }
    addPlayer(name, playerId) {
        const cleanName = name.trim();
        if (!cleanName || (playerId && this.players.some((player) => player.id === playerId)))
            return false;
        const id = playerId !== null && playerId !== void 0 ? playerId : `player-${Date.now()}-${this.players.length}`;
        this.players.push({ id, name: cleanName, score: 0 });
        if (!this.activePlayerId)
            this.activePlayerId = id;
        return true;
    }
    selectActivePlayer(playerId) {
        if (this.currentQuestion || !this.players.some((player) => player.id === playerId))
            return false;
        this.activePlayerId = playerId;
        return true;
    }
    openBuzzer() {
        if (!this.currentQuestion || this.canAnswer || this.availableBuzzerPlayers.length === 0)
            return false;
        this.buzzerIsOpen = true;
        return true;
    }
    markCorrect() {
        if (!this.currentQuestion || !this.canAnswer || !this.publicAnswerVisible || !this.activePlayer)
            return null;
        const points = this.currentQuestion.points;
        this.activePlayer.score += points;
        this.completeCurrentQuestion();
        return points;
    }
    markIncorrect() {
        if (!this.currentQuestion || !this.canAnswer || !this.activePlayer)
            return null;
        const penalty = Math.ceil(this.currentQuestion.points / 2);
        this.activePlayer.score -= penalty;
        this.buzzedPlayerIds.add(this.activePlayerId);
        this.canAnswer = false;
        this.buzzerIsOpen = this.availableBuzzerPlayers.length > 0;
        return penalty;
    }
    buzzIn(playerId) {
        if (!this.currentQuestion || !this.buzzerIsOpen || this.buzzedPlayerIds.has(playerId))
            return false;
        if (!this.players.some((player) => player.id === playerId))
            return false;
        this.activePlayerId = playerId;
        this.buzzedPlayerIds.add(playerId);
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        return true;
    }
    revealAnswer() {
        if (!this.currentQuestion)
            return false;
        this.publicAnswerVisible = true;
        return true;
    }
    finishWithoutScore() {
        if (!this.currentQuestion)
            return false;
        this.completeCurrentQuestion();
        return true;
    }
    cancelQuestion() {
        if (!this.currentQuestion)
            return false;
        this.currentQuestion = null;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
        return true;
    }
    completeCurrentQuestion() {
        if (this.currentQuestion)
            this.completedQuestionIds.add(this.currentQuestion.id);
        this.advanceActivePlayer();
        this.currentQuestion = null;
        this.buzzedPlayerIds.clear();
        this.buzzerIsOpen = false;
        this.canAnswer = true;
        this.publicAnswerVisible = false;
    }
    advanceActivePlayer() {
        if (this.players.length === 0) {
            this.activePlayerId = '';
            return;
        }
        const currentIndex = this.players.findIndex((player) => player.id === this.activePlayerId);
        this.activePlayerId = this.players[(currentIndex + 1 + this.players.length) % this.players.length].id;
    }
}
