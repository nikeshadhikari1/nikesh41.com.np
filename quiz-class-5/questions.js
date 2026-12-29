// Format: "Question|Correct answer|Wrong|Wrong|Wrong"
// The options are shuffled on screen. Add more lines to any subject.
const QUESTIONS = {
"English": [
"What is the plural of 'child'?|children|childs|childes|childrens",
"Which word is a noun?|school|run|quickly|happy",
"What is the past tense of 'go'?|went|goed|gone|going",
"What is the opposite of 'ancient'?|modern|old|early|past",
"Choose the correct article: ___ umbrella|an|a|two|many",
"Which word is an adjective?|beautiful|sing|slowly|and",
"She ___ to school every day.|goes|go|going|gone",
"Which sentence is a question?|Where do you live?|I live here.|Sit down.|What a day!"
],
"नेपाली": [
"'आमा' कुन प्रकारको शब्द हो?|नाम|क्रियापद|विशेषण|सर्वनाम",
"'ठूलो' को विपरीत शब्द के हो?|सानो|अग्लो|लामो|धेरै",
"तलकामध्ये सर्वनाम कुन हो?|ऊ|घर|राम्रो|खान्छ",
"'सूर्य' को पर्यायवाची शब्द कुन हो?|घाम|चन्द्र|तारा|आकाश",
"नेपाली वर्णमालामा पहिलो स्वर वर्ण कुन हो?|अ|आ|क|इ",
"'केटो' को स्त्रीलिङ्ग के हो?|केटी|केटा|केटाहरू|बालक",
"'किताब' को बहुवचन के हो?|किताबहरू|किताबको|किताबले|किताबमा",
"तलकामध्ये क्रियापद कुन हो?|पढ्छ|कलम|रातो|तिमी"
],
"Mathematics": [
"What is 25 × 4?|100|90|125|80",
"What is 144 ÷ 12?|12|11|14|16",
"Which of these is a prime number?|17|15|21|27",
"What is half of 250?|125|120|150|105",
"How many degrees are in a right angle?|90|45|180|360",
"What is the perimeter of a square with side 6 cm?|24 cm|36 cm|12 cm|18 cm",
"What is 3/4 of 20?|15|12|16|5",
"How many metres are in 2 kilometres?|2000|200|20|20000"
],
"Science": [
"Which gas do we need to breathe?|Oxygen|Carbon dioxide|Nitrogen|Hydrogen",
"Which part of a plant makes food?|Leaf|Root|Stem|Flower",
"At what temperature does pure water boil at sea level?|100°C|50°C|0°C|150°C",
"Which planet do we live on?|Earth|Mars|Venus|Jupiter",
"Which of these is a mammal?|Bat|Crow|Frog|Snake",
"What pulls objects towards the Earth?|Gravity|Friction|Light|Sound",
"Which is a source of light?|Sun|Moon|Mirror|Wall",
"Ice is which state of water?|Solid|Liquid|Gas|Vapour"
],
"Social Studies": [
"How many provinces does Nepal have?|7|5|6|14",
"How many districts does Nepal have?|77|75|70|80",
"Where was Gautam Buddha born?|Lumbini|Janakpur|Pokhara|Gorkha",
"Who started the unification of Nepal?|Prithvi Narayan Shah|Bhanubhakta Acharya|Araniko|Amar Singh Thapa",
"In which year B.S. was the present Constitution of Nepal issued?|2072|2063|2046|2075",
"Which country lies to the north of Nepal?|China|India|Bhutan|Bangladesh",
"Which region of Nepal has the highest mountains?|Himalayan|Terai|Hilly|Inner Terai",
"Which festival is known as the festival of lights?|Tihar|Dashain|Holi|Teej"
],
"Computer": [
"Which part is called the brain of the computer?|CPU|Monitor|Keyboard|Mouse",
"Which of these is an input device?|Keyboard|Monitor|Printer|Speaker",
"Which of these is an output device?|Printer|Mouse|Scanner|Microphone",
"What does RAM stand for?|Random Access Memory|Read All Memory|Rapid Action Machine|Run And Move",
"Which key makes a space between words?|Space bar|Enter|Shift|Tab",
"Which software is used to draw pictures?|Paint|Notepad|Calculator|Clock",
"Who is known as the father of the computer?|Charles Babbage|Bill Gates|Steve Jobs|Isaac Newton",
"What do we use to browse the internet?|Web browser|Calculator|Scanner|UPS"
],
"General Knowledge": [
"What is the national bird of Nepal?|Danphe|Peacock|Crow|Parrot",
"What is the national flower of Nepal?|Rhododendron|Lotus|Rose|Marigold",
"What is the highest mountain in the world?|Sagarmatha|Kanchenjunga|K2|Annapurna",
"What is the capital of Japan?|Tokyo|Beijing|Seoul|Bangkok",
"How many continents are there?|7|5|6|8",
"Which is the largest ocean?|Pacific|Atlantic|Indian|Arctic",
"How many days are in a leap year?|366|365|364|360",
"What is the currency of Nepal?|Rupee|Taka|Yuan|Dollar"
],
"Health": [
"Which food gives us the most protein?|Lentils|Sugar|Oil|Salt",
"Which vitamin do we get from sunlight?|Vitamin D|Vitamin A|Vitamin C|Vitamin K",
"When should we wash our hands?|Before eating|Only at night|Once a week|Only when told",
"Which organ pumps blood?|Heart|Lungs|Stomach|Kidney",
"How many times a day should we at least brush our teeth?|Twice|Never|Once a week|Once a month",
"Which disease spreads through dirty water?|Cholera|Fracture|Diabetes|Asthma",
"Which food is rich in vitamin C?|Orange|Rice|Ghee|Egg white",
"Which organs help us breathe?|Lungs|Kidneys|Bones|Intestines"
]
};
