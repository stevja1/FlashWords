// Word list data for Flash Reading.
// Word lists are the Dolch Sight Word lists (Edward Dolch, 1936) — a
// long-standing public-domain set of high-frequency words grouped by
// grade level, as commonly published (e.g. by sightwords.com).

const DOLCH_PRE_K = ["a","and","away","big","blue","can","come","down","find","for","funny","go","help","here","I","in","is","it","jump","little","look","make","me","my","not","one","play","red","run","said","see","the","three","to","two","up","we","where","yellow","you"];

const DOLCH_KINDERGARTEN = ["all","am","are","at","ate","be","black","brown","but","came","did","do","eat","four","get","good","have","he","into","like","must","new","no","now","on","our","out","please","pretty","ran","ride","saw","say","she","so","soon","that","there","they","this","too","under","want","was","well","went","what","white","who","will","with","yes"];

const DOLCH_FIRST_GRADE = ["after","again","an","any","as","ask","by","could","every","fly","from","give","going","had","has","her","him","his","how","just","know","let","live","may","of","old","once","open","over","put","round","some","stop","take","thank","them","then","think","walk","were","when"];

const DOLCH_SECOND_GRADE = ["always","around","because","been","before","best","both","buy","call","cold","does","don't","fast","first","five","found","gave","goes","green","its","made","many","off","or","pull","read","right","sing","sit","sleep","tell","their","these","those","upon","us","use","very","wash","which","why","wish","work","would","write","your"];

const DOLCH_THIRD_GRADE = ["about","better","bring","carry","clean","cut","done","draw","drink","eight","fall","far","full","got","grow","hold","hot","hurt","if","keep","kind","laugh","light","long","much","myself","never","only","own","pick","seven","shall","show","six","small","start","ten","today","together","try","warm"];

const DOLCH_NOUNS = ["apple","baby","back","ball","bear","bed","bell","bird","birthday","boat","box","boy","bread","brother","cake","car","cat","chair","chicken","children","Christmas","coat","corn","cow","day","dog","doll","door","duck","egg","eye","farm","farmer","father","feet","fire","fish","floor","flower","game","garden","girl","goodbye","grass","ground","hand","head","hill","home","horse","house","kitty","leg","letter","man","men","milk","money","morning","mother","name","nest","night","paper","party","picture","pig","rabbit","rain","ring","robin","Santa Claus","school","seed","sheep","shoe","sister","snow","song","squirrel","stick","street","sun","table","thing","time","top","toy","tree","watch","water","way","wind","window","wood"];

// "Heart Words" — the University of Florida Literacy Institute's (UFLI)
// list of "permanently irregular" high-frequency words, i.e. words where
// only one or two letters don't match their usual sound (the part you
// have to learn "by heart"). Source: UFLI Printable Heart Word Cards,
// https://ufli.education.ufl.edu/wp-content/uploads/2022/09/UFLI_Heart_Word_Printable_Cards.pdf
const UFLI_HEART_WORDS = ["the","said","to","do","of","from","are","was","what","your","goes","says","their","were","talk","walk","could","would","should","there","where","who","one","once","two","does","many","any","been","into","friend","because","woman","women","move","both","four","fourth","people","pretty","nothing","other","another","mother","brother","today","very","above","among","again","against","always","almost","floor","poor","door","won","son","month","hour","minute","Monday","Wednesday","February","eye","heart","about","answer","honest","honor","truth","truly","busy","build","built","sure","laugh","whom","whose","toward","through","learn","earth","early","buy","guy","guess","guest","guide","young","touch","enough","tough","rough"];

const DICTIONARIES = [
  { id: "prek",      name: "Pre-K",                          words: DOLCH_PRE_K },
  { id: "kinder",    name: "Kindergarten",                   words: DOLCH_KINDERGARTEN },
  { id: "first",     name: "First Grade",                    words: DOLCH_FIRST_GRADE },
  { id: "second",    name: "Second Grade",                   words: DOLCH_SECOND_GRADE },
  { id: "third",     name: "Third Grade",                    words: DOLCH_THIRD_GRADE },
  { id: "nouns",     name: "Nouns",                           words: DOLCH_NOUNS },
  { id: "all_words",   name: "All Dolch Words (Pre-K – 3rd)",  words: [...DOLCH_PRE_K, ...DOLCH_KINDERGARTEN, ...DOLCH_FIRST_GRADE, ...DOLCH_SECOND_GRADE, ...DOLCH_THIRD_GRADE] },
  { id: "everything",  name: "Everything (incl. Nouns)",       words: [...DOLCH_PRE_K, ...DOLCH_KINDERGARTEN, ...DOLCH_FIRST_GRADE, ...DOLCH_SECOND_GRADE, ...DOLCH_THIRD_GRADE, ...DOLCH_NOUNS] },
  { id: "ufli_heart", name: "UFLI Heart Words",                words: UFLI_HEART_WORDS },
  { id: "ufli_heart_4", name: "UFLI Heart Words (4 Letters or Less)", words: UFLI_HEART_WORDS.filter(w => w.length <= 4) }
];
