export const LESSONS = [
  /* ============================================================ WORLD 1 */
  {
    id: 'w1-hello',
    worldId: 'starter-village',
    title: 'Your First Spell: alert()',
    summary: 'Make the browser speak with a single line of JavaScript.',
    goal: 'Run a line of JavaScript and show a message on screen.',
    minutes: 7,
    xp: 20,
    analogy: {
      title: 'The Town Crier',
      text: 'Starter Village has a town crier with an enormous bell. Give him a sentence and he shouts it to everyone in the square. In JavaScript, the command alert() is your town crier: hand it a message, and the browser announces it.',
    },
    concept: {
      title: 'What JavaScript does',
      paragraphs: [
        'JavaScript is the language that makes web pages do things. A page made only of HTML is like a poster: it can show information, but it cannot answer a click. JavaScript turns that poster into a conversation.',
        'A line of JavaScript that performs an action is called a statement. The browser reads statements from top to bottom, one at a time. The call alert("Hello!") tells the browser to open a small dialog with the text Hello!.',
      ],
      keyPoints: [
        'alert() is a built-in browser command — no setup required.',
        'Text inside quotes is called a string. Quotes mark where the message starts and ends.',
        'JavaScript is case-sensitive: alert() works, Alert() does not.',
      ],
    },
    visual: {
      type: 'alert',
      bubble: 'Welcome to Starter Village!',
      code: 'alert("Welcome!");',
      caption: 'The browser reads the command and shows the message.',
    },
    code: {
      title: 'The village announcement',
      source: `alert("Welcome to Starter Village!");\nalert("The adventure begins.");`,
    },
    lines: [
      { code: 'alert("Welcome to Starter Village!");', explain: 'Calls the built-in alert command with one piece of information: the message string. The semicolon marks the end of the statement.' },
      { code: 'alert("The adventure begins.");', explain: 'A second statement. The browser waits for the first alert to be closed before it runs this line.' },
    ],
    demo: {
      title: 'Try the town crier',
      instructions: 'Change the text between the quotes, then run the code. Watch what appears in the console and the preview.',
      source: `alert("Hello, village!");`,
    },
    practice: {
      title: 'Announce yourself',
      brief: 'Use alert() to show exactly this message: I am ready!',
      instructions: ['Call alert() with the string "I am ready!"', 'Make sure the exclamation mark is inside the quotes.', 'Run the code and check the result.'],
      starter: `// Call alert() here\n`,
      tests: [
        { type: 'alert', equals: 'I am ready!', label: 'The alert says "I am ready!"' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: [
        'Start by typing alert( and then opening a quote.',
        'The whole message goes inside the parentheses: alert("I am ready!");',
        'Do not forget the closing quote and the final ).',
      ],
    },
    quiz: {
      question: 'Which line correctly shows a message with alert()?',
      options: ['alert("Hello!");', 'alert("Hello!")', 'Alert("Hello!");', 'alert(Hello!);'],
      correct: 0,
      explanation: 'alert("Hello!"); is correct: lowercase alert, the text wrapped in quotes, both parentheses closed, and a semicolon at the end.',
    },
  },
  {
    id: 'w1-strings',
    worldId: 'starter-village',
    title: 'Strings: Words That Travel',
    summary: 'Store text in variables and join pieces together.',
    goal: 'Create string variables and combine them with +.',
    minutes: 9,
    xp: 20,
    analogy: {
      title: 'Message Bottles',
      text: 'A string is a message sealed inside a bottle. The bottle keeps every character safe — spaces, punctuation, capital letters and all. You can hand the bottle to someone else, or tie two bottles together to make a longer message.',
    },
    concept: {
      title: 'Text needs quotes',
      paragraphs: [
        'In JavaScript, text is called a string. Strings are written between matching quotes: single quotes, double quotes, or backticks. The quotes themselves are not part of the message; they only show where the text begins and ends.',
        'The plus sign can join strings together. This is called concatenation. "Hello, " + "Robin" produces "Hello, Robin". You can also put a string inside a variable so you can reuse it later.',
      ],
      keyPoints: [
        'let and const create variables — named containers for values.',
        'Join strings with +. Watch the spaces: they are characters too.',
        'Quotes must match: a string that starts with " must end with ".',
      ],
    },
    visual: {
      type: 'string',
      a: '"Hello, "',
      b: '"Robin"',
      result: '"Hello, Robin"',
      caption: 'The + operator glues two strings end to end.',
    },
    code: {
      title: 'A reusable greeting',
      source: `const hero = "Robin";\nconst greeting = "Hello, " + hero + "!";\nconsole.log(greeting);`,
    },
    lines: [
      { code: 'const hero = "Robin";', explain: 'Creates a constant variable named hero and stores the string "Robin" inside it.' },
      { code: 'const greeting = "Hello, " + hero + "!";', explain: 'Builds a new string by joining three pieces: the text "Hello, ", the value inside hero, and "!" .' },
      { code: 'console.log(greeting);', explain: 'Prints the finished message to the browser console so we can inspect it.' },
    ],
    demo: {
      title: 'Build a greeting',
      instructions: 'Change the hero name and the message pieces. Run the code to see the joined result.',
      source: `const hero = "Robin";\nconst greeting = "Hello, " + hero + "!";\nconsole.log(greeting);`,
    },
    practice: {
      title: 'Welcome to the village',
      brief: 'Create a constant named village containing "Starter Village". Then log "Welcome to Starter Village" by joining text with the variable.',
      instructions: [
        'Create const village = "Starter Village";',
        'Use console.log() to print "Welcome to " + village.',
        'The finished line should read: Welcome to Starter Village',
      ],
      starter: `// Create the village variable\n\n// Log the welcome message using the variable\n`,
      tests: [
        { type: 'expr', expr: 'village', equals: 'Starter Village', label: 'village holds "Starter Village"' },
        { type: 'log', equals: 'Welcome to Starter Village', label: 'Console shows the welcome message' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: [
        'Declare the variable with const, then the name, then = and the string.',
        'console.log("Welcome to " + village); joins your text and the variable.',
        'Check the spelling and capital letters: "Starter Village" has two capitals.',
      ],
    },
    quiz: {
      question: 'What is the value of message after this code runs? const name = "Nova"; const message = "Hi, " + name;',
      options: ['"Hi, Nova"', '"Hi, " + name', '"Hi,Nova"', 'Nova'],
      correct: 0,
      explanation: 'The + joins the literal text "Hi, " (including its space) with the value of name, producing "Hi, Nova".',
    },
  },
  {
    id: 'w1-numbers',
    worldId: 'starter-village',
    title: 'Number Variables: Counting Supplies',
    summary: 'Keep track of real numbers, then change them as the story moves.',
    goal: 'Store a number in a variable, update it, and log the result.',
    minutes: 9,
    xp: 20,
    analogy: {
      title: 'The Supply Ledger',
      text: 'The village quartermaster keeps a ledger. Each line has a label and a count: apples: 7, lanterns: 3. When supplies arrive, the quartermaster does not scratch out the old page — they update the number beside the label. Variables work the same way.',
    },
    concept: {
      title: 'Numbers without quotes',
      paragraphs: [
        'A number is written plainly: 7, 42, 3.5. Do not wrap it in quotes, because "7" is a string — a piece of text that happens to contain a digit. JavaScript can do arithmetic with true numbers, but it can only glue strings together.',
        'You can update a variable with its own current value. If apples holds 7, then apples = apples + 5 looks on the right side first, gets 12, and stores 12 back into apples.',
      ],
      keyPoints: [
        'Numbers: no quotes. Strings: quotes. The difference matters.',
        'The = sign means “store this value”, not “is equal to”.',
        'Number variables can be updated as the story changes.',
      ],
    },
    visual: {
      type: 'number',
      name: 'apples',
      value: 7,
      change: '+ 5',
      result: 12,
      caption: 'The variable keeps its name and receives a new value.',
    },
    code: {
      title: 'Counting the apple crates',
      source: `let apples = 7;\nconsole.log(apples);\napples = apples + 5;\nconsole.log(apples);`,
    },
    lines: [
      { code: 'let apples = 7;', explain: 'Creates a variable named apples and stores the number 7. let is used because the value will change.' },
      { code: 'console.log(apples);', explain: 'Prints 7. The console shows the current value, not the variable name.' },
      { code: 'apples = apples + 5;', explain: 'Reads apples (7), adds 5, and stores the result (12) back into apples.' },
      { code: 'console.log(apples);', explain: 'Now prints 12, because the variable was updated.' },
    ],
    demo: {
      title: 'The quartermaster’s ledger',
      instructions: 'Change the starting count or the amount added. Run the code and watch both console lines.',
      source: `let apples = 7;\nconsole.log("Before: " + apples);\napples = apples + 5;\nconsole.log("After: " + apples);`,
    },
    practice: {
      title: 'Restock the chests',
      brief: 'Start with 7 apples, add 5 more, and log the final number. The console should show 12.',
      instructions: [
        'Create let apples = 7;',
        'Update it with apples = apples + 5;',
        'Log the final value once, using console.log(apples).',
      ],
      starter: `// Start with 7 apples\n\n// Add 5 more\n\n// Log the final count\n`,
      tests: [
        { type: 'expr', expr: 'apples', equals: 12, label: 'apples ends up as the number 12' },
        { type: 'log', equals: '12', label: 'Console shows 12' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: [
        'Use the number 7 without quotes.',
        'apples = apples + 5; reads the old value and replaces it.',
        'Only log after the update. Logging before gives 7.',
      ],
    },
    quiz: {
      question: 'What will console.log(coins) show? let coins = 4; coins = coins + 6;',
      options: ['10', '4', '46', '"coins"'],
      correct: 0,
      explanation: 'coins starts at 4, then receives 4 + 6. The final value is the number 10, and console.log shows 10.',
    },
  },
  {
    id: 'w1-naming',
    worldId: 'starter-village',
    title: 'Naming Your Variables',
    summary: 'Give your containers clear names that JavaScript accepts.',
    goal: 'Follow the rules and habits for naming variables.',
    minutes: 8,
    xp: 20,
    analogy: {
      title: 'Labels on Jars',
      text: 'The herbalist has a wall of identical jars. Without labels, every jar is a mystery. With good labels — lavender, mint, sunpetal — anyone can find what they need. A variable name is a label: it should be legal, clear and consistent.',
    },
    concept: {
      title: 'Rules and habits',
      paragraphs: [
        'JavaScript has rules for names. A name may contain letters, digits, $ and _, but it cannot start with a digit. It cannot contain spaces, and it cannot be a reserved word such as let or function. Names are case-sensitive: heroName and heroname are different variables.',
        'Beyond the rules, choose names that explain themselves. A well-named variable turns code into a sentence. Use camelCase for two-word names: potionCount, heroName, isReady. Booleans often start with is, has or can.',
      ],
      keyPoints: [
        'Legal: heroName, potion_count, $gold. Illegal: 2potions, hero name, let.',
        'Use camelCase for multi-word names.',
        'const for values that never change; let for values that do.',
      ],
    },
    visual: {
      type: 'naming',
      options: [
        { name: 'potionCount', ok: true, note: 'clear + camelCase' },
        { name: 'hero name', ok: false, note: 'spaces are not allowed' },
        { name: '2potions', ok: false, note: 'cannot start with a digit' },
        { name: 'isReady', ok: true, note: 'a helpful boolean name' },
      ],
      caption: 'A name is a legal label that also tells a story.',
    },
    code: {
      title: 'A tidy inventory',
      source: `const heroName = "Nova";\nlet potionCount = 3;\nconst isReady = potionCount > 0;\nconsole.log(heroName + " has " + potionCount + " potions.");`,
    },
    lines: [
      { code: 'const heroName = "Nova";', explain: 'The name changes to heroName thanks to camelCase: two words, no space, second word capitalised.' },
      { code: 'let potionCount = 3;', explain: 'let is chosen because the count may change when a potion is used.' },
      { code: 'const isReady = potionCount > 0;', explain: 'A comparison creates a boolean (true or false). The name isReady reads clearly as a question.' },
      { code: 'console.log(heroName + " has " + potionCount + " potions.");', explain: 'Joins strings and a number into one readable sentence.' },
    ],
    demo: {
      title: 'Rename the adventurer',
      instructions: 'Try a different legal name. Can you predict what the console prints?',
      source: `const heroName = "Nova";\nconst potionCount = 3;\nconsole.log(heroName + " carries " + potionCount + " potions.");`,
    },
    practice: {
      title: 'Label the supplies',
      brief: 'Create a constant potionCount set to 3 and a let heroName set to "Nova". Then log: Nova has 3 potions',
      instructions: [
        'Use camelCase for both names.',
        'potionCount should be a number; heroName should be a string.',
        'Build the sentence with + signs inside console.log().',
      ],
      starter: `// Create potionCount\n\n// Create heroName\n\n// Log the sentence\n`,
      tests: [
        { type: 'expr', expr: 'potionCount', equals: 3, label: 'potionCount is the number 3' },
        { type: 'expr', expr: 'heroName', equals: 'Nova', label: 'heroName is "Nova"' },
        { type: 'log', equals: 'Nova has 3 potions', label: 'Console shows "Nova has 3 potions"' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: [
        'Names cannot contain spaces. Use potionCount, not potion count.',
        'Put the number 3 in the console.log() by joining the variable, not by typing 3.',
        'console.log(heroName + " has " + potionCount + " potions");',
      ],
    },
    quiz: {
      question: 'Which variable name is NOT allowed in JavaScript?',
      options: ['2potions', 'potionCount', '_potion', '$potion'],
      correct: 0,
      explanation: 'A JavaScript identifier cannot begin with a digit, so 2potions is invalid. The others follow the rules.',
    },
  },
  {
    id: 'w1-syntax',
    worldId: 'starter-village',
    title: 'Syntax: The Rules of the Spell',
    summary: 'Punctuation, quotes and comments — the small marks that keep code working.',
    goal: 'Recognise and fix common syntax mistakes.',
    minutes: 8,
    xp: 20,
    analogy: {
      title: 'The Recipe Card',
      text: 'A recipe that says “add two eggs then bake” is easy to follow. A recipe with the amounts cut off is not. Programming syntax is the punctuation that keeps instructions readable — for the computer and for you.',
    },
    concept: {
      title: 'The computer is literal',
      paragraphs: [
        'JavaScript does not guess what you meant. A missing quote, an unclosed parenthesis or a misspelled command stops the whole statement. The browser reports a syntax error and points at the line where it became confused.',
        'Semicolons end simple statements. Curly braces { } wrap blocks of code. Parentheses ( ) hold the information a command needs. Comments begin with // and are ignored by the browser — useful for notes and for temporarily disabling a line.',
      ],
      keyPoints: [
        'Every opening quote, parenthesis and brace needs a matching closing one.',
        'Comments start with // and are not executed.',
        'Read error messages from the first reported line, not the last.',
      ],
    },
    visual: {
      type: 'syntax',
      broken: 'alert("The gate is open)',
      fixed: 'alert("The gate is open");',
      notes: ['Missing closing quote', 'Add the quote, close the parenthesis, finish with ;'],
      caption: 'One tiny mark can make the whole spell fail.',
    },
    code: {
      title: 'A well-punctuated spell',
      source: `// This is a comment. The browser ignores it.\nalert("The gate is open");\nconsole.log("Two statements, two semicolons.");`,
    },
    lines: [
      { code: '// This is a comment...', explain: 'Everything after // on this line is a note for humans. JavaScript skips it.' },
      { code: 'alert("The gate is open");', explain: 'The string is closed with a quote, the alert call is closed with ), and the statement ends with ;.' },
      { code: 'console.log("Two statements, two semicolons.");', explain: 'A second complete statement. Keeping punctuation consistent prevents surprises.' },
    ],
    demo: {
      title: 'Fix the broken spell',
      instructions: 'The code below has a deliberate punctuation mistake. Run it, read the error, fix it, and run again.',
      source: `// Fix the missing character\nconsole.log("The gate is open);`,
    },
    practice: {
      title: 'Repair the gate spell',
      brief: 'Fix the line so it alerts exactly: The gate is open',
      instructions: [
        'Read the starting code carefully. One quote and one parenthesis are wrong.',
        'The finished line should be alert("The gate is open");',
        'Run the code — there should be no syntax error and one alert.',
      ],
      starter: `// The gate is stuck. Fix the punctuation.\nalert("The gate is open)`,
      tests: [
        { type: 'alert', equals: 'The gate is open', label: 'The alert says "The gate is open"' },
        { type: 'noError', label: 'No syntax or runtime errors' },
      ],
      hints: [
        'Count the quotes: every opening quote needs a closing partner.',
        'The string must end with " before the closing parenthesis.',
        'The correct line is alert("The gate is open");',
      ],
    },
    quiz: {
      question: 'What is wrong with this line? console.log("Hello"',
      options: ['The closing parenthesis is missing.', 'console.log should be capitalised.', 'The string needs more quotes.', 'Nothing is wrong.'],
      correct: 0,
      explanation: 'The call opens with ( but never closes it. Add the missing ) at the end: console.log("Hello");',
    },
  },

  /* ============================================================ WORLD 2 */
  {
    id: 'w2-arithmetic',
    worldId: 'number-mountains',
    title: 'Arithmetic in the Mountains',
    summary: 'Add, subtract, multiply and divide your way through stone doors.',
    goal: 'Use +, -, *, / and % in the right order.',
    minutes: 10,
    xp: 25,
    analogy: {
      title: 'The Counting Gate',
      text: 'Each mountain gate has three dials: a number, an operation, and another number. Turn the dials in the order carved above the door, and the gate opens. JavaScript follows a similar order of operations — multiplication before addition, unless brackets say otherwise.',
    },
    concept: {
      title: 'Operators and precedence',
      paragraphs: [
        'JavaScript uses + for addition, - for subtraction, * for multiplication, and / for division. The percent sign % is the remainder operator: 17 % 5 is 2, because 17 divided by 5 leaves a remainder of 2.',
        'Operations run in a set order. Multiplication, division and remainder happen before addition and subtraction. Brackets override that order: (2 + 3) * 4 is 20, while 2 + 3 * 4 is 14.',
      ],
      keyPoints: [
        '* means multiply; x is not an operator.',
        'Brackets make your intention unmistakable.',
        'The remainder operator % is surprisingly useful for even/odd and wrapping.',
      ],
    },
    visual: {
      type: 'math',
      expression: '3 * 4 + 2',
      steps: ['3 * 4 = 12', '12 + 2 = 14'],
      result: 14,
      caption: 'Multiplication is resolved before addition.',
    },
    code: {
      title: 'Opening the gate',
      source: `const base = 12;\nconst toll = 7 * 2;\nconst total = base + toll;\nconsole.log(total);`,
    },
    lines: [
      { code: 'const base = 12;', explain: 'Stores the base toll as a number.' },
      { code: 'const toll = 7 * 2;', explain: 'Multiplication happens first, so toll becomes 14.' },
      { code: 'const total = base + toll;', explain: 'Adds two variables. total becomes 26.' },
      { code: 'console.log(total);', explain: 'Prints 26, the number the gate expects.' },
    ],
    demo: {
      title: 'Turn the dials',
      instructions: 'Change the numbers and see how the result changes. Try adding brackets.',
      source: `const base = 12;\nconst toll = 7 * 2;\nconst total = base + toll;\nconsole.log("Total: " + total);`,
    },
    practice: {
      title: 'Pay the toll',
      brief: 'Create const total = 3 * 4 + 2; and log it. The green gate expects 14.',
      instructions: ['Write the expression exactly as described.', 'Use console.log(total) to show the result.', 'Do not type the answer directly — let JavaScript calculate it.'],
      starter: `// Build the toll calculation\n`,
      tests: [
        { type: 'expr', expr: 'total', equals: 14, label: 'total is 14' },
        { type: 'log', equals: '14', label: 'Console shows 14' },
        { type: 'source', pattern: '3\\s*\\*\\s*4\\s*\\+\\s*2|3\\s*\\*\\s*\\(\\s*4\\s*\\+\\s*2\\s*\\)', label: 'Calculation is written in code' },
      ],
      hints: ['Start with const total =', 'Use * for multiplication, then + 2.', 'console.log(total);'],
    },
    quiz: {
      question: 'What is the value of 2 + 3 * 4?',
      options: ['14', '20', '24', '9'],
      correct: 0,
      explanation: 'Multiplication happens before addition: 3 * 4 is 12, then 2 + 12 is 14. Use brackets if you want 20.',
    },
  },
  {
    id: 'w2-clever-numbers',
    worldId: 'number-mountains',
    title: 'Clever Numbers: Prompts, Rounding & Chance',
    summary: 'Read numbers from a visitor, round them, and add a little randomness.',
    goal: 'Convert text input into a number and round a decimal.',
    minutes: 11,
    xp: 25,
    analogy: {
      title: 'The Mountain Oracle',
      text: 'Visitors whisper their numbers to the oracle as words on paper. The oracle must turn the paper into a real number before doing arithmetic. That is what Number() does: it converts text into a numeric value.',
    },
    concept: {
      title: 'From text to number',
      paragraphs: [
        'prompt() asks the visitor a question and returns their answer as a string. If you type 12, prompt gives you "12" — text. Wrap it in Number() to get the actual number 12. parseInt() converts to a whole number and parseFloat() keeps decimals.',
        'Math.round() rounds to the nearest whole number. Math.floor() always rounds down, Math.ceil() always rounds up. Math.random() gives a decimal from 0 up to (but not including) 1, which you can turn into a random whole number.',
      ],
      keyPoints: [
        'Number("12") → 12, Number("twelve") → NaN (“not a number”).',
        'Math.round(7.6) → 8; Math.round(7.4) → 7.',
        'A random integer from 1 to 6: Math.floor(Math.random() * 6) + 1.',
      ],
    },
    visual: {
      type: 'prompt',
      question: 'How many steps to the summit?',
      typed: '"7.8"',
      converted: 'Number("7.8") → 7.8',
      rounded: 'Math.round(7.8) → 8',
      caption: 'Text becomes a number, then finds its nearest whole value.',
    },
    code: {
      title: 'Reading the visitor’s number',
      source: `const answer = prompt("How many steps?");\nconst steps = Number(answer);\nconst rounded = Math.round(steps);\nconsole.log("About " + rounded + " steps.");`,
    },
    lines: [
      { code: 'const answer = prompt("How many steps?");', explain: 'Shows a question box. Whatever the visitor types comes back as a string.' },
      { code: 'const steps = Number(answer);', explain: 'Converts the text into a numeric value so arithmetic works.' },
      { code: 'const rounded = Math.round(steps);', explain: 'Rounds to the nearest whole number.' },
      { code: 'console.log("About " + rounded + " steps.");', explain: 'Joins the number to a sentence for a friendly result.' },
    ],
    demo: {
      title: 'Ask the oracle',
      instructions: 'The sandbox answers prompts with a default value. Change the code to test Number(), Math.round() and Math.random().',
      source: `const answer = prompt("Pick a number between 1 and 10", "7.8");\nconst value = Number(answer);\nconsole.log("Number: " + value);\nconsole.log("Rounded: " + Math.round(value));`,
    },
    practice: {
      title: 'Round the mountain price',
      brief: 'Convert the string "12.5" into a number, round it, and log the result. The gate expects 13.',
      instructions: ['Create const price = Number("12.5");', 'Round it with Math.round() and store the result.', 'Log the rounded number.'],
      starter: `// Convert the text price to a number\n`,
      tests: [
        { type: 'expr', expr: 'price', equals: 12.5, label: 'price is the number 12.5' },
        { type: 'expr', expr: 'rounded', equals: 13, label: 'rounded is 13' },
        { type: 'log', equals: '13', label: 'Console shows 13' },
        { type: 'source', pattern: 'Math\\.round', label: 'Math.round is used' },
      ],
      hints: ['const price = Number("12.5");', 'const rounded = Math.round(price);', 'console.log(rounded);'],
    },
    quiz: {
      question: 'What does Number("8") + 2 produce?',
      options: ['10', '"82"', '"10"', 'NaN'],
      correct: 0,
      explanation: 'Number("8") becomes the number 8, and 8 + 2 is 10. Without Number(), "8" + 2 would join text and produce "82".',
    },
  },

  /* ============================================================ WORLD 3 */
  {
    id: 'w3-conditions',
    worldId: 'logic-forest',
    title: 'If, Else, and the Forked Path',
    summary: 'Teach your program to choose between two roads.',
    goal: 'Write an if/else that reacts to a value.',
    minutes: 10,
    xp: 25,
    analogy: {
      title: 'The Fork in the Fog',
      text: 'The forest path splits. A sign reads: “If the bridge is safe, cross it. Otherwise, take the low road.” You check the bridge, then choose. An if statement is that sign: it checks a condition, then runs one block of code or another.',
    },
    concept: {
      title: 'Conditions produce true or false',
      paragraphs: [
        'A condition is a question with a yes/no answer. Comparisons create those answers: === means “strictly equal”, !== means “not equal”, > and < compare size, >= and <= include equality. The result is a boolean: true or false.',
        'if runs its block only when the condition is true. else runs when it is false. else if lets you test a second condition before falling back to else. The code inside the curly braces is the block that belongs to that branch.',
      ],
      keyPoints: [
        'Use === for comparison. A single = assigns a value.',
        'Curly braces { } group the statements that belong to a branch.',
        'Only one branch of an if/else chain runs.',
      ],
    },
    visual: {
      type: 'condition',
      condition: 'age >= 13',
      yes: 'Enter the forest',
      no: 'Wait at the gate',
      caption: 'The condition is evaluated once; one path opens.',
    },
    code: {
      title: 'The bridge check',
      source: `const bridgeIsSafe = true;\n\nif (bridgeIsSafe) {\n  console.log("Cross the bridge");\n} else {\n  console.log("Take the low road");\n}`,
    },
    lines: [
      { code: 'const bridgeIsSafe = true;', explain: 'A boolean variable. Its value is either true or false.' },
      { code: 'if (bridgeIsSafe) {', explain: 'Checks the value in the parentheses. Because it is true, the next block runs.' },
      { code: 'console.log("Cross the bridge");', explain: 'This statement is inside the if block, so it only runs when the condition is true.' },
      { code: '} else {', explain: 'The else block belongs to the false case. It is skipped here.' },
    ],
    demo: {
      title: 'Change the sign',
      instructions: 'Flip bridgeIsSafe to false and run again. Watch which message appears.',
      source: `const bridgeIsSafe = true;\n\nif (bridgeIsSafe) {\n  console.log("Cross the bridge");\n} else {\n  console.log("Take the low road");\n}`,
    },
    practice: {
      title: 'Choose the forest path',
      brief: 'Create const age = 14. If age is at least 13, log "Enter". Otherwise log "Wait".',
      instructions: ['Use a comparison with >=.', 'Write an if block and an else block.', 'The console should show Enter.'],
      starter: `const age = 14;\n\n// Write your if / else below\n`,
      tests: [
        { type: 'log', equals: 'Enter', label: 'The correct branch logs "Enter"' },
        { type: 'expr', expr: 'age', equals: 14, label: 'age is still 14' },
        { type: 'source', pattern: 'if\\s*\\(', label: 'An if statement is used' },
        { type: 'source', pattern: 'else', label: 'An else branch is used' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: [
        'The condition goes inside parentheses: if (age >= 13) { ... }',
        'Inside the true branch, write console.log("Enter");',
        'After the closing brace, add else { console.log("Wait"); }',
      ],
    },
    quiz: {
      question: 'What will this code log? const score = 4; if (score > 5) { console.log("High"); } else { console.log("Low"); }',
      options: ['Low', 'High', 'Nothing', 'Both High and Low'],
      correct: 0,
      explanation: '4 > 5 is false, so the else branch runs and logs "Low".',
    },
  },
  {
    id: 'w3-logic',
    worldId: 'logic-forest',
    title: 'Logic Gates: AND, OR, NOT',
    summary: 'Combine conditions to make sharper decisions.',
    goal: 'Combine booleans with &&, || and !.',
    minutes: 10,
    xp: 25,
    analogy: {
      title: 'Two Keys for One Door',
      text: 'Some forest doors need two keys at once: the sun key AND the moss key. Others open with either key. A few are sealed by a trick door that opens only when the torch is NOT lit. Logical operators let you describe these rules precisely.',
    },
    concept: {
      title: 'Combining booleans',
      paragraphs: [
        'The AND operator && is true only when both sides are true. The OR operator || is true when at least one side is true. The NOT operator ! flips a boolean: !true is false, !false is true.',
        'JavaScript checks left to right and stops early when the answer is already known. For example, false && anything is immediately false. This is called short-circuit evaluation. switch is an alternative to a long chain of else if when you compare one value against several exact cases.',
      ],
      keyPoints: [
        'Use parentheses around grouped conditions to keep them readable.',
        '&& needs both; || needs one; ! reverses.',
        'switch compares one value with === against each case.',
      ],
    },
    visual: {
      type: 'logic',
      a: 'hasMap',
      b: 'hasTorch',
      op: '&&',
      result: 'true only if both are true',
      caption: 'AND is the strictest gate. OR is the friendliest. NOT flips the sign.',
    },
    code: {
      title: 'The careful explorer',
      source: `const hasMap = true;\nconst hasTorch = false;\n\nif (hasMap && !hasTorch) {\n  console.log("Explore carefully");\n} else {\n  console.log("Prepare first");\n}`,
    },
    lines: [
      { code: 'const hasMap = true;', explain: 'The explorer has a map.' },
      { code: 'const hasTorch = false;', explain: 'The explorer does not have a torch.' },
      { code: 'if (hasMap && !hasTorch)', explain: 'true && !false becomes true && true, which is true. Both requirements are met.' },
      { code: 'console.log("Explore carefully");', explain: 'The if block runs. Exploring without a torch is allowed, but with a warning.' },
    ],
    demo: {
      title: 'Open the logic gate',
      instructions: 'Try all four combinations of hasMap and hasTorch. Predict the result before running.',
      source: `const hasMap = true;\nconst hasTorch = false;\n\nconsole.log("Map and torch: " + (hasMap && hasTorch));\nconsole.log("Map or torch: " + (hasMap || hasTorch));\nconsole.log("No torch: " + !hasTorch);`,
    },
    practice: {
      title: 'The explorer’s rule',
      brief: 'With hasMap true and hasTorch false, use AND and NOT to log "Explore carefully".',
      instructions: ['Keep the two provided variables.', 'Write if (hasMap && !hasTorch) { ... }', 'Log exactly "Explore carefully" inside the true branch.'],
      starter: `const hasMap = true;\nconst hasTorch = false;\n\n// Write the condition\n`,
      tests: [
        { type: 'log', equals: 'Explore carefully', label: 'The correct message is logged' },
        { type: 'source', pattern: '&&', label: 'AND (&&) is used' },
        { type: 'source', pattern: '!\\s*hasTorch', label: 'NOT (!) is applied to hasTorch' },
      ],
      hints: [
        'The condition is hasMap && !hasTorch.',
        'Wrap it in parentheses: if (hasMap && !hasTorch) {',
        'Log "Explore carefully" exactly, with a capital E.',
      ],
    },
    quiz: {
      question: 'If isRaining is true and hasUmbrella is false, what is isRaining && hasUmbrella?',
      options: ['false', 'true', 'undefined', '"false"'],
      correct: 0,
      explanation: 'AND is true only when both values are true. Since hasUmbrella is false, the whole expression is false.',
    },
  },

  /* ============================================================ WORLD 4 */
  {
    id: 'w4-arrays',
    worldId: 'array-ocean',
    title: 'Arrays: A Crate Full of Values',
    summary: 'Store many values in one ordered list and find them by index.',
    goal: 'Create an array, read items and check its length.',
    minutes: 10,
    xp: 25,
    analogy: {
      title: 'The Numbered Cargo Hold',
      text: 'A ship’s hold has numbered slots: slot 0 holds rope, slot 1 holds a lantern, slot 2 holds a map. The slots stay in order. An array is that hold — one variable, many values, each with an index.',
    },
    concept: {
      title: 'Indexes start at zero',
      paragraphs: [
        'An array is written with square brackets and commas: ["rope", "lantern", "map"]. Each item has a position called an index. The first item is at index 0, not 1. So cargo[0] is "rope" and cargo[2] is "map".',
        'The length property tells you how many items an array holds. An empty array has length 0. The last index is always length - 1, which is why loops often start at 0 and stop before length.',
      ],
      keyPoints: [
        'Square brackets [ ] create an array.',
        'Access an item with arrayName[index]. Indexes begin at 0.',
        'array.length gives the number of items.',
      ],
    },
    visual: {
      type: 'array',
      name: 'cargo',
      items: ['rope', 'lantern', 'map'],
      highlight: 1,
      caption: 'One variable, three ordered values. The lantern sits at index 1.',
    },
    code: {
      title: 'Checking the cargo',
      source: `const cargo = ["rope", "lantern", "map"];\nconsole.log(cargo[0]);\nconsole.log(cargo[1]);\nconsole.log(cargo.length);`,
    },
    lines: [
      { code: 'const cargo = ["rope", "lantern", "map"];', explain: 'Creates one array with three strings, in a fixed order.' },
      { code: 'console.log(cargo[0]);', explain: 'Reads the first item: "rope".' },
      { code: 'console.log(cargo[1]);', explain: 'Reads the second item: "lantern".' },
      { code: 'console.log(cargo.length);', explain: 'Prints 3, the number of slots in the array.' },
    ],
    demo: {
      title: 'Inspect the hold',
      instructions: 'Change an item or add another item between the brackets. Run the code to see how indexes shift.',
      source: `const cargo = ["rope", "lantern", "map"];\nconsole.log("First: " + cargo[0]);\nconsole.log("Second: " + cargo[1]);\nconsole.log("Slots: " + cargo.length);`,
    },
    practice: {
      title: 'Find the lantern',
      brief: 'Create const cargo = ["rope", "lantern", "map"]; log the item at index 1, then log the array length.',
      instructions: ['Use the exact cargo items and order.', 'Access the lantern with cargo[1].', 'The console should show "lantern" and then 3.'],
      starter: `// Create the cargo array\n\n// Log the second item\n\n// Log how many items there are\n`,
      tests: [
        { type: 'expr', expr: 'cargo[1]', equals: 'lantern', label: 'cargo[1] is "lantern"' },
        { type: 'expr', expr: 'cargo.length', equals: 3, label: 'cargo has 3 items' },
        { type: 'log', equals: 'lantern', label: 'Console shows lantern' },
        { type: 'log', equals: '3', label: 'Console shows 3' },
      ],
      hints: [
        'const cargo = ["rope", "lantern", "map"];',
        'Indexes start at 0, so the lantern is cargo[1].',
        'console.log(cargo.length); prints the number of items.',
      ],
    },
    quiz: {
      question: 'What is pets[1]? const pets = ["cat", "dog", "owl"];',
      options: ['"dog"', '"cat"', '"owl"', '1'],
      correct: 0,
      explanation: 'Index 0 is "cat", index 1 is "dog", and index 2 is "owl".',
    },
  },
  {
    id: 'w4-array-moves',
    worldId: 'array-ocean',
    title: 'Rearranging the Cargo',
    summary: 'Add, remove and join items without losing track of the list.',
    goal: 'Use push, unshift, pop, shift and join.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'The Ship’s Loading Crew',
      text: 'The crew can load a crate at the back, squeeze one onto the front, or unload from either end. Each action changes the list. Arrays have verbs for all of these moves, and the list remembers the new order.',
    },
    concept: {
      title: 'Array methods change the list',
      paragraphs: [
        'push() adds to the end; pop() removes from the end. unshift() adds to the front; shift() removes from the front. These methods change the original array. join() does not change the array — it builds a string from the items, separated by whatever text you choose.',
        'indexOf() finds the position of an item, returning -1 when it is missing. splice() can remove or insert items at a chosen index. For now, master the four end methods and join — they cover most everyday cargo work.',
      ],
      keyPoints: [
        'push/pop work at the end; unshift/shift work at the front.',
        'join(", ") turns an array into a readable string.',
        'Methods are called with a dot: cargo.push("compass").',
      ],
    },
    visual: {
      type: 'arrayMoves',
      steps: [
        { code: 'cargo.push("compass")', list: ['rope', 'lantern', 'map', 'compass'] },
        { code: 'cargo.unshift("map")', list: ['map', 'rope', 'lantern', 'map', 'compass'] },
        { code: 'cargo.join(", ")', list: 'map, rope, lantern, map, compass' },
      ],
      caption: 'The list grows at both ends. join only creates a string.',
    },
    code: {
      title: 'Loading the Sea Sprite',
      source: `const cargo = ["rope"];\ncargo.push("lantern");\ncargo.unshift("map");\nconsole.log(cargo);\nconsole.log(cargo.join(" | "));`,
    },
    lines: [
      { code: 'const cargo = ["rope"];', explain: 'Starts with a single item. const protects the variable, but the array itself can still change.' },
      { code: 'cargo.push("lantern");', explain: 'Adds "lantern" to the end, so the array becomes ["rope", "lantern"].' },
      { code: 'cargo.unshift("map");', explain: 'Adds "map" to the front, shifting the others right.' },
      { code: 'console.log(cargo.join(" | "));', explain: 'Builds a single string with " | " between items, for a tidy display.' },
    ],
    demo: {
      title: 'Load the ship',
      instructions: 'Try push(), unshift(), pop() and shift(). Log the array after each move to see the order change.',
      source: `const cargo = ["rope", "lantern"];\ncargo.push("compass");\ncargo.unshift("map");\nconsole.log(cargo.join(", "));\nconsole.log("Items: " + cargo.length);`,
    },
    practice: {
      title: 'Add and join',
      brief: 'Start with ["rope"]. Push "lantern", unshift "map", then log the joined string "map, rope, lantern".',
      instructions: ['Use cargo.push() for the lantern.', 'Use cargo.unshift() for the map.', 'Log cargo.join(", ") — note the comma and space.'],
      starter: `const cargo = ["rope"];\n\n// Add lantern to the end\n\n// Add map to the front\n\n// Log the joined list\n`,
      tests: [
        { type: 'expr', expr: 'cargo.join(",")', equals: 'map,rope,lantern', label: 'Cargo is ordered map, rope, lantern' },
        { type: 'log', equals: 'map, rope, lantern', label: 'Console shows "map, rope, lantern"' },
        { type: 'sourceIncludes', includes: ['push', 'unshift', 'join'], label: 'push, unshift and join are used' },
      ],
      hints: [
        'cargo.push("lantern"); adds to the end.',
        'cargo.unshift("map"); adds to the front.',
        'console.log(cargo.join(", ")); uses a comma and a space as the separator.',
      ],
    },
    quiz: {
      question: 'After const a = [1, 2, 3]; a.push(4); what is a?',
      options: ['[1, 2, 3, 4]', '[4, 1, 2, 3]', '[1, 2, 3]', '[1, 2, 4]'],
      correct: 0,
      explanation: 'push() adds its argument to the end of the array. The new array is [1, 2, 3, 4].',
    },
  },

  /* ============================================================ WORLD 5 */
  {
    id: 'w5-loops',
    worldId: 'looping-desert',
    title: 'For Loops: Repeat Without Repeating Yourself',
    summary: 'Light five lanterns with one small block of code.',
    goal: 'Write a for loop that repeats a set number of times.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'The Lantern Row',
      text: 'A row of lanterns lines the desert road. You could write “light the first, light the second…” five times. Or you could leave a note: start at 1, keep going while the number is at most 5, and move to the next lantern each time. A for loop is that note.',
    },
    concept: {
      title: 'Three parts of a for loop',
      paragraphs: [
        'A for loop has three parts inside its parentheses: a starting point, a condition, and an update. for (let i = 1; i <= 5; i++) reads: start i at 1; keep going while i is at most 5; add 1 to i after each pass.',
        'The code inside the curly braces is the loop body. It runs once per pass. The loop variable i is a normal variable — you can print it, use it in arithmetic, or use it to reach into an array. Choose a condition that eventually becomes false, or the loop will never stop.',
      ],
      keyPoints: [
        'i++ means i = i + 1.',
        'The condition is checked before each pass.',
        'Loops pair naturally with array indexes, which also start at 0.',
      ],
    },
    visual: {
      type: 'loop',
      start: 1,
      end: 5,
      body: 'lightLantern(i)',
      caption: 'One instruction, five lanterns. The loop variable counts the passes.',
    },
    code: {
      title: 'Lighting the row',
      source: `for (let i = 1; i <= 5; i++) {\n  console.log("Lantern " + i + " is lit");\n}`,
    },
    lines: [
      { code: 'for (let i = 1; i <= 5; i++) {', explain: 'Starts i at 1. Before each pass, checks that i is at most 5. After each pass, adds 1 to i.' },
      { code: 'console.log("Lantern " + i + " is lit");', explain: 'The loop body. It runs five times, each time using the current value of i.' },
      { code: '}', explain: 'Closes the loop body. The browser jumps back to the for header and checks the condition again.' },
    ],
    demo: {
      title: 'Count the lanterns',
      instructions: 'Change 5 to another number. Try starting at 0. Watch how the console changes.',
      source: `for (let i = 1; i <= 5; i++) {\n  console.log("Lantern " + i + " is lit");\n}`,
    },
    practice: {
      title: 'Light five torches',
      brief: 'Use a for loop to log "Torch 1" through "Torch 5", one per line.',
      instructions: ['Start the loop variable at 1.', 'Continue while the variable is less than or equal to 5.', 'Log "Torch " + i inside the loop.'],
      starter: `// Write a for loop that logs Torch 1 … Torch 5\n`,
      tests: [
        { type: 'log', equals: 'Torch 1', label: 'First line is "Torch 1"' },
        { type: 'log', equals: 'Torch 5', label: 'Last line is "Torch 5"' },
        { type: 'log', contains: 'Torch', count: 5, label: 'Exactly five torch lines are logged' },
        { type: 'source', pattern: 'for\\s*\\(', label: 'A for loop is used' },
      ],
      hints: [
        'Start with for (let i = 1; i <= 5; i++) {',
        'Inside the braces, log "Torch " + i.',
        'console.log("Torch " + i); builds each line from the loop variable.',
      ],
    },
    quiz: {
      question: 'How many times does this loop run? for (let i = 0; i < 3; i++) { ... }',
      options: ['3 times', '2 times', '4 times', 'Forever'],
      correct: 0,
      explanation: 'i takes the values 0, 1 and 2. When i becomes 3, the condition 3 < 3 is false, so the loop runs three times.',
    },
  },
  {
    id: 'w5-loop-control',
    worldId: 'looping-desert',
    title: 'While, Break & Continue',
    summary: 'Repeat until something changes, and steer the loop from inside.',
    goal: 'Write a while loop and use break or continue.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'The Sand Clock',
      text: 'A for loop is a row of known lanterns. A while loop is a sand clock: keep going until the sand runs out. You may not know the exact number of passes in advance. break stops the clock early; continue skips one grain and moves to the next.',
    },
    concept: {
      title: 'Repeat while a condition holds',
      paragraphs: [
        'A while loop checks its condition before every pass. while (count > 0) runs as long as count is greater than zero. Something inside the loop must change count, or the loop becomes endless and the page freezes.',
        'break leaves the loop immediately. continue skips the rest of the current pass and jumps to the next one. In a for loop, the update still happens after continue. Use these tools sparingly and keep the loop condition easy to read.',
      ],
      keyPoints: [
        'while is best when the number of passes is unknown.',
        'Always change something that affects the condition.',
        'break exits; continue skips one pass. Nested loops need care.',
      ],
    },
    visual: {
      type: 'while',
      condition: 'count > 0',
      start: 5,
      body: 'console.log(count); count--;',
      caption: 'The condition is the clock. count-- guarantees the clock eventually stops.',
    },
    code: {
      title: 'Counting down the sand',
      source: `let count = 5;\n\nwhile (count > 0) {\n  console.log(count);\n  count--;\n}\n\nconsole.log("The clock is empty.");`,
    },
    lines: [
      { code: 'let count = 5;', explain: 'The starting amount. It must be let because it changes.' },
      { code: 'while (count > 0) {', explain: 'Checks the condition before each pass. With count at 5, the loop begins.' },
      { code: 'console.log(count);', explain: 'Prints the current number: 5, then 4, then 3…' },
      { code: 'count--;', explain: 'Subtracts 1. Without this line the condition would stay true forever.' },
      { code: 'console.log("The clock is empty.");', explain: 'Runs after the loop, once count reaches 0.' },
    ],
    demo: {
      title: 'Empty the sand clock',
      instructions: 'Run the countdown. Then try removing count-- to see the timeout protect you from an endless loop.',
      source: `let count = 5;\n\nwhile (count > 0) {\n  console.log(count);\n  count--;\n}\nconsole.log("Done!");`,
    },
    practice: {
      title: 'Count down from five',
      brief: 'Use a while loop to log 5, 4, 3, 2, 1. Then log "Liftoff!".',
      instructions: ['Start let count = 5.', 'Loop while count > 0, logging count and subtracting 1.', 'After the loop, log "Liftoff!".'],
      starter: `let count = 5;\n\n// Write your while loop\n\n// Log Liftoff! after the loop\n`,
      tests: [
        { type: 'log', contains: '5', count: 1, label: '5 is logged once' },
        { type: 'log', equals: '1', label: 'The countdown reaches 1' },
        { type: 'log', equals: 'Liftoff!', label: 'Console shows "Liftoff!"' },
        { type: 'expr', expr: 'count', equals: 0, label: 'count ends at 0' },
        { type: 'source', pattern: 'while\\s*\\(', label: 'A while loop is used' },
      ],
      hints: [
        'while (count > 0) {',
        'Log count, then count--; to move toward zero.',
        'After the closing brace, console.log("Liftoff!");',
      ],
    },
    quiz: {
      question: 'What does break do inside a loop?',
      options: ['Leaves the loop immediately', 'Skips one pass and continues', 'Restarts the loop from the beginning', 'Pauses the loop for one second'],
      correct: 0,
      explanation: 'break exits the nearest loop right away. continue is the one that skips the rest of the current pass.',
    },
  },

  /* ============================================================ WORLD 6 */
  {
    id: 'w6-functions',
    worldId: 'function-kingdom',
    title: 'Functions: Bottled Spells',
    summary: 'Package a task once, then reuse it with different inputs.',
    goal: 'Define a function with a parameter and return value.',
    minutes: 12,
    xp: 30,
    analogy: {
      title: 'The Spell Bottle',
      text: 'The royal crafters bottle useful spells. A bottle labelled welcome can greet any traveler: you hand it a name, and it returns a greeting. You do not rebuild the spell each time — you reuse the bottle. A function is a named, reusable block of code.',
    },
    concept: {
      title: 'Define once, call many times',
      paragraphs: [
        'A function definition starts with the word function, a name, a list of parameters in parentheses, and a body in curly braces. Parameters are placeholders for values the function receives. When you call the function, the values you pass in are called arguments.',
        'The return statement sends a value back to the caller and ends the function. A function without return gives back undefined. Naming a function with a verb — welcome, calculateTotal, drawStar — makes its purpose obvious.',
      ],
      keyPoints: [
        'Parameters are inputs; the return value is the output.',
        'Calling the function runs the body. Defining it does not.',
        'return stops the function immediately and hands back a value.',
      ],
    },
    visual: {
      type: 'function',
      name: 'welcome(name)',
      input: '"Mira"',
      output: '"Welcome, Mira!"',
      caption: 'The same spell bottle works for every traveler.',
    },
    code: {
      title: 'The welcome spell',
      source: `function welcome(name) {\n  return "Welcome, " + name + "!";\n}\n\nconsole.log(welcome("Mira"));\nconsole.log(welcome("Rowan"));`,
    },
    lines: [
      { code: 'function welcome(name) {', explain: 'Defines a function named welcome. name is a parameter — a placeholder for whichever traveler arrives.' },
      { code: 'return "Welcome, " + name + "!";', explain: 'Builds a greeting and sends it back to whoever called the function.' },
      { code: '}', explain: 'Ends the function body. Defining the function does not run it yet.' },
      { code: 'console.log(welcome("Mira"));', explain: 'Calls the function with the argument "Mira". The returned string is passed to console.log.' },
    ],
    demo: {
      title: 'Test the spell bottle',
      instructions: 'Call welcome() with different names. Try calling it with no argument to see what happens.',
      source: `function welcome(name) {\n  return "Welcome, " + name + "!";\n}\n\nconsole.log(welcome("Mira"));\nconsole.log(welcome("Rowan"));`,
    },
    practice: {
      title: 'Invent the welcome spell',
      brief: 'Write a function welcome(name) that returns "Welcome, " + name + "!". Log welcome("Mira") and welcome("Sam").',
      instructions: ['Use the function keyword, the name welcome, and one parameter called name.', 'Return the greeting from inside the function.', 'Call it twice with different names.'],
      starter: `// Define welcome here\n\n// Call it twice\n`,
      tests: [
        { type: 'expr', expr: 'welcome("Mira")', equals: 'Welcome, Mira!', label: 'welcome("Mira") returns the right greeting' },
        { type: 'expr', expr: 'welcome("Sam")', equals: 'Welcome, Sam!', label: 'welcome("Sam") works too' },
        { type: 'log', equals: 'Welcome, Mira!', label: 'The console shows the Mira greeting' },
        { type: 'source', pattern: 'function\\s+welcome|welcome\\s*=\\s*\\(' , label: 'A welcome function is defined' },
      ],
      hints: [
        'function welcome(name) { ... }',
        'Inside, return "Welcome, " + name + "!";',
        'Call it with console.log(welcome("Mira"));',
      ],
    },
    quiz: {
      question: 'What does a function return if it has no return statement?',
      options: ['undefined', 'null', '0', 'It throws an error'],
      correct: 0,
      explanation: 'A function without return finishes and hands back undefined. This is a common source of unexpected “undefined” output.',
    },
  },
  {
    id: 'w6-scope',
    worldId: 'function-kingdom',
    title: 'Scope & Reusable Magic',
    summary: 'Understand where variables live, and give parameters sensible defaults.',
    goal: 'Explain local vs global scope and use a default parameter.',
    minutes: 10,
    xp: 30,
    analogy: {
      title: 'Rooms in the Tower',
      text: 'Each tower room has its own chest of ingredients. A chest inside the potion room cannot be seen from the library. But the tower’s front door key works everywhere. Scope decides which variables are visible where: function-local chests stay inside the function, while outer variables remain visible within it.',
    },
    concept: {
      title: 'Variables live in a scope',
      paragraphs: [
        'A variable declared inside a function is local to that function. It disappears when the function finishes and cannot be read outside. A variable declared outside all functions is global-ish (module scope in modern code) and can be read by inner functions.',
        'Parameters are local variables too. If an argument is omitted, the parameter is undefined unless you give it a default: function welcome(name = "traveler"). Default parameters make functions forgiving. Arrow functions (name) => expression are a shorter way to write small functions.',
      ],
      keyPoints: [
        'Local variables are born and die inside a function.',
        'A function can read outer variables, but outer code cannot read its locals.',
        'Default parameters fill in missing arguments.',
      ],
    },
    visual: {
      type: 'scope',
      outer: ['kingdom = "Eldoria"', 'welcome(name)'],
      inner: ['greeting = "Hello, " + name', 'name (parameter)'],
      caption: 'Inner spells can see the kingdom. The kingdom cannot see the greeting.',
    },
    code: {
      title: 'A forgiving potion spell',
      source: `const kingdom = "Eldoria";\n\nfunction makePotion(color, power = 2) {\n  const label = color + " potion (" + power + ")";\n  return label;\n}\n\nconsole.log(makePotion("red"));\nconsole.log(makePotion("blue", 5));`,
    },
    lines: [
      { code: 'const kingdom = "Eldoria";', explain: 'An outer variable. The function can read it.' },
      { code: 'function makePotion(color, power = 2) {', explain: 'color is required. power gets a default of 2 when the caller leaves it out.' },
      { code: 'const label = color + " potion (" + power + ")";', explain: 'label is local. It exists only while this function is running.' },
      { code: 'return label;', explain: 'Sends the local string back to the caller. The local variable itself stays hidden.' },
    ],
    demo: {
      title: 'Brew with defaults',
      instructions: 'Call makePotion with one argument, then with two. Notice how the default fills the gap.',
      source: `function makePotion(color, power = 2) {\n  return color + " potion (" + power + ")";\n}\n\nconsole.log(makePotion("red"));\nconsole.log(makePotion("blue", 5));`,
    },
    practice: {
      title: 'Potion with a default',
      brief: 'Write makePotion(color, power = 2) that returns color + " potion (" + power + ")". Log makePotion("red").',
      instructions: ['Give power a default value of 2.', 'Return the label string.', 'The console should show: red potion (2)'],
      starter: `// Define makePotion with a default power\n\n// Log the red potion\n`,
      tests: [
        { type: 'expr', expr: 'makePotion("red")', equals: 'red potion (2)', label: 'The default power is used' },
        { type: 'expr', expr: 'makePotion("blue", 5)', equals: 'blue potion (5)', label: 'A supplied power overrides the default' },
        { type: 'log', equals: 'red potion (2)', label: 'Console shows the red potion' },
      ],
      hints: [
        'The parameter list is (color, power = 2).',
        'return color + " potion (" + power + ")");',
        'console.log(makePotion("red"));',
      ],
    },
    quiz: {
      question: 'Where can a variable declared inside a function be used?',
      options: ['Only inside that function', 'Everywhere on the page', 'Only in the console', 'In any other function'],
      correct: 0,
      explanation: 'A local variable is scoped to the function body. Code outside the function cannot see it.',
    },
  },

  /* ============================================================ WORLD 7 */
  {
    id: 'w7-events',
    worldId: 'event-city',
    title: 'Events: The City Wakes Up',
    summary: 'Make a button respond when someone clicks it.',
    goal: 'Attach a click event listener to a button.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'Doorbells and Lamplighters',
      text: 'A doorbell does nothing until someone presses it. Then it rings. In a web page, an event is a press: a click, a key, a form submission. An event listener is the wiring between the doorbell and the bell.',
    },
    concept: {
      title: 'Listen, then react',
      paragraphs: [
        'Find the element with document.querySelector(), then call addEventListener("click", function). The first argument names the event; the second is the function that should run. That function is often called a callback or handler.',
        'The handler can change the page, play a sound, or log a message. Load your script after the HTML (or use defer) so the elements exist when the script looks for them. If querySelector returns null, the element was not there yet or the selector is wrong.',
      ],
      keyPoints: [
        'document.querySelector("#id") finds the first matching element.',
        'addEventListener("click", handler) wires up the event.',
        'Handlers run later, when the event happens — not when they are defined.',
      ],
    },
    visual: {
      type: 'event',
      target: '#lantern',
      event: 'click',
      reaction: 'status.textContent = "The lantern glows!"',
      caption: 'The listener waits quietly until the click arrives.',
    },
    code: {
      title: 'The city lantern',
      source: `const button = document.querySelector("#lantern");\nconst status = document.querySelector("#status");\n\nbutton.addEventListener("click", function () {\n  status.textContent = "The lantern glows!";\n});`,
    },
    lines: [
      { code: 'const button = document.querySelector("#lantern");', explain: 'Finds the button with id="lantern" and stores the element in a variable.' },
      { code: 'const status = document.querySelector("#status");', explain: 'Finds the paragraph where the result should appear.' },
      { code: 'button.addEventListener("click", function () {', explain: 'Registers a click listener. The function is the handler that will run on each click.' },
      { code: 'status.textContent = "The lantern glows!";', explain: 'Changes the paragraph’s text when the click happens.' },
    ],
    demo: {
      title: 'Light the lantern',
      instructions: 'Click the button in the preview. The handler updates the status text.',
      fixture: `<button id="lantern">Light the lantern</button>\n<p id="status">The lantern is dark.</p>`,
      source: `const button = document.querySelector("#lantern");\nconst status = document.querySelector("#status");\n\nbutton.addEventListener("click", function () {\n  status.textContent = "The lantern glows!";\n});`,
    },
    practice: {
      title: 'Wire the city bell',
      brief: 'When the button is clicked, change #status to say "Bong!".',
      instructions: ['Select #bell and #status.', 'Add a click listener to the bell.', 'Inside the handler, set status.textContent = "Bong!".'],
      starter: `const bell = document.querySelector("#bell");\nconst status = document.querySelector("#status");\n\n// Add a click listener to bell\n`,
      fixture: `<button id="bell">Ring the bell</button>\n<p id="status">The bell is silent.</p>`,
      clicks: ['#bell'],
      tests: [
        { type: 'dom', selector: '#status', text: 'Bong!', label: 'After the click, #status says "Bong!"' },
        { type: 'sourceIncludes', includes: ['addEventListener'], label: 'addEventListener is used' },
        { type: 'source', pattern: '#bell|\\bbell\\b', label: 'The bell element is targeted' },
        { type: 'noError', label: 'Code runs without errors' },
      ],
      hints: [
        'bell.addEventListener("click", function () { ... });',
        'Inside the function, select the status variable you already have.',
        'status.textContent = "Bong!";',
      ],
    },
    quiz: {
      question: 'When does the code inside a click handler run?',
      options: ['Each time the element is clicked', 'Immediately when the page loads', 'Only once, ever', 'When the user scrolls past it'],
      correct: 0,
      explanation: 'The handler is registered once but called each time the click event occurs on that element.',
    },
  },
  {
    id: 'w7-forms',
    worldId: 'event-city',
    title: 'Forms: Reading What People Type',
    summary: 'Take a value from an input and use it in a greeting.',
    goal: 'Read input.value and handle a form submission.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'The City Registry',
      text: 'The registry clerk asks for your name, writes it on a form, and stamps a reply. The input field holds the visitor’s answer; reading input.value is the clerk copying it into the ledger.',
    },
    concept: {
      title: 'Inputs hold values',
      paragraphs: [
        'An input element has a value property containing whatever is currently typed. A button click or a form submit can read that value. For a form, listen for the "submit" event rather than the button click, and call event.preventDefault() to stop the browser reloading the page.',
        'Always validate what you receive. Trim whitespace with value.trim(), check for an empty string, and give the user a clear message. The most common bug is reading the input before the user has typed anything.',
      ],
      keyPoints: [
        'input.value is always a string, even for number inputs (until you convert it).',
        'Use form submit + event.preventDefault() for real forms.',
        'trim() removes spaces at both ends — perfect for names.',
      ],
    },
    visual: {
      type: 'form',
      label: 'Traveler name',
      value: 'Nova',
      click: 'Greet',
      result: 'Hello, Nova!',
      caption: 'The input holds the name; the handler turns it into a personal reply.',
    },
    code: {
      title: 'The city greeter',
      source: `const nameInput = document.querySelector("#name");\nconst output = document.querySelector("#output");\nconst form = document.querySelector("#greet-form");\n\nform.addEventListener("submit", function (event) {\n  event.preventDefault();\n  const name = nameInput.value.trim();\n  output.textContent = "Hello, " + name + "!";\n});`,
    },
    lines: [
      { code: 'const nameInput = document.querySelector("#name");', explain: 'Finds the text input so its current value can be read later.' },
      { code: 'form.addEventListener("submit", function (event) {', explain: 'Listens for the form’s submit event, which fires on button click or Enter.' },
      { code: 'event.preventDefault();', explain: 'Stops the browser’s default form submission, which would reload the page.' },
      { code: 'const name = nameInput.value.trim();', explain: 'Reads the typed text and removes leading/trailing spaces.' },
      { code: 'output.textContent = "Hello, " + name + "!";', explain: 'Writes a friendly reply into the output paragraph.' },
    ],
    demo: {
      title: 'Sign the registry',
      instructions: 'Type a name and submit the form. The reply updates without a page reload.',
      fixture: `<form id="greet-form">\n  <label for="name">Name</label>\n  <input id="name" value="Nova">\n  <button type="submit">Greet</button>\n</form>\n<p id="output">Waiting…</p>`,
      source: `const form = document.querySelector("#greet-form");\nconst nameInput = document.querySelector("#name");\nconst output = document.querySelector("#output");\n\nform.addEventListener("submit", function (event) {\n  event.preventDefault();\n  output.textContent = "Hello, " + nameInput.value.trim() + "!";\n});`,
    },
    practice: {
      title: 'Greet the traveler',
      brief: 'On submit, read #name and set #output to "Hello, NAME!" — the test types "Nova".',
      instructions: ['Listen for submit on #greet-form.', 'Prevent the default page reload.', 'Read #name, trim it, and write the greeting into #output.'],
      starter: `const form = document.querySelector("#greet-form");\nconst nameInput = document.querySelector("#name");\nconst output = document.querySelector("#output");\n\n// Listen for submit and update the output\n`,
      fixture: `<form id="greet-form">\n  <label for="name">Name</label>\n  <input id="name" value="Nova">\n  <button type="submit">Greet</button>\n</form>\n<p id="output">Waiting…</p>`,
      setup: `document.querySelector("#name").value = "Nova";`,
      clicks: ['#greet-form button'],
      tests: [
        { type: 'dom', selector: '#output', text: 'Hello, Nova!', label: 'The output says "Hello, Nova!"' },
        { type: 'sourceIncludes', includes: ['addEventListener', 'preventDefault'], label: 'addEventListener and preventDefault are used' },
        { type: 'sourceIncludes', includes: ['.value'], label: 'The input value is read' },
      ],
      hints: [
        'form.addEventListener("submit", function (event) { ... });',
        'Call event.preventDefault(); first.',
        'output.textContent = "Hello, " + nameInput.value.trim() + "!";',
      ],
    },
    quiz: {
      question: 'Why call event.preventDefault() in a submit handler?',
      options: ['To stop the browser reloading the page', 'To clear the input', 'To make the handler run faster', 'To validate the email address'],
      correct: 0,
      explanation: 'A form’s default submit navigates or reloads. preventDefault() keeps the page in place so your JavaScript can respond.',
    },
  },

  /* ============================================================ WORLD 8 */
  {
    id: 'w8-dom',
    worldId: 'dom-castle',
    title: 'The DOM: Shaping the Castle Walls',
    summary: 'Select elements and change their text, attributes and styles.',
    goal: 'Use querySelector and textContent to change a page.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'The Castle of Elements',
      text: 'The browser reads your HTML and builds a living model of the page called the DOM — the Document Object Model. Every heading, paragraph and button is a room in the castle. JavaScript can walk into a room, repaint the walls, or add furniture.',
    },
    concept: {
      title: 'Select, then change',
      paragraphs: [
        'document.querySelector() takes a CSS selector and returns the first matching element. Use #id for an id, .class for a class, or a tag name. document.querySelectorAll() returns all matches as a NodeList.',
        'Once you have an element, textContent changes its text; innerHTML changes its HTML (use it only with trusted content); setAttribute changes an attribute; element.style changes one CSS property; classList.add/remove/toggle manages classes. Prefer textContent for user-provided text to avoid injecting HTML.',
      ],
      keyPoints: [
        'querySelector uses CSS selector syntax, quotes around the selector.',
        'textContent is safe for plain text. innerHTML parses HTML.',
        'classList keeps style rules in CSS and behaviour in JavaScript.',
      ],
    },
    visual: {
      type: 'dom',
      tree: [
        { tag: 'document', depth: 0 },
        { tag: 'body', depth: 1 },
        { tag: 'header', depth: 2 },
        { tag: 'h1#title', depth: 3, highlight: true },
        { tag: 'p.lede', depth: 3 },
        { tag: 'button#open', depth: 3 },
      ],
      caption: 'querySelector("#title") walks the tree and returns the h1.',
    },
    code: {
      title: 'Restoring the banner',
      source: `const banner = document.querySelector("#banner");\nbanner.textContent = "The Castle Stands";\nbanner.style.color = "#7a3f1e";\nbanner.classList.add("restored");`,
    },
    lines: [
      { code: 'const banner = document.querySelector("#banner");', explain: 'Selects the element with id="banner".' },
      { code: 'banner.textContent = "The Castle Stands";', explain: 'Replaces all of the element’s text with the new string.' },
      { code: 'banner.style.color = "#7a3f1e";', explain: 'Sets one inline CSS property. Inline styles beat most stylesheet rules.' },
      { code: 'banner.classList.add("restored");', explain: 'Adds a CSS class so styles can react without hard-coding every value.' },
    ],
    demo: {
      title: 'Repaint the hall',
      instructions: 'Change the text, colour and class in the code. Run it to see the castle update.',
      fixture: `<h1 id="banner">The Empty Hall</h1>\n<p class="lede">Dust gathers on the throne.</p>`,
      source: `const banner = document.querySelector("#banner");\nbanner.textContent = "The Castle Stands";\nbanner.style.color = "#7a3f1e";\nbanner.classList.add("restored");`,
    },
    practice: {
      title: 'Restore the banner',
      brief: 'Select #banner and set its text to "The Castle Awakens".',
      instructions: ['Use document.querySelector("#banner").', 'Change the element’s textContent.', 'The preview and test both check the visible text.'],
      starter: `// Select the banner and restore its text\n`,
      fixture: `<h1 id="banner">The Blank Banner</h1>`,
      tests: [
        { type: 'dom', selector: '#banner', text: 'The Castle Awakens', label: '#banner now says "The Castle Awakens"' },
        { type: 'source', pattern: 'querySelector', label: 'querySelector is used' },
        { type: 'sourceIncludes', includes: ['textContent'], label: 'textContent is used' },
      ],
      hints: [
        'const banner = document.querySelector("#banner");',
        'banner.textContent = "The Castle Awakens";',
        'Capital T, capital C and capital A — match the text exactly.',
      ],
    },
    quiz: {
      question: 'Which method safely changes an element’s plain text?',
      options: ['textContent', 'innerHTML always', 'style', 'setAttribute'],
      correct: 0,
      explanation: 'textContent sets plain text and does not parse HTML, so it is the safe choice for text (especially user input).',
    },
  },
  {
    id: 'w8-create',
    worldId: 'dom-castle',
    title: 'Creating Elements from Thin Air',
    summary: 'Build new rooms in the castle with createElement and append.',
    goal: 'Create elements, set their text, and add them to the page.',
    minutes: 11,
    xp: 30,
    analogy: {
      title: 'The Stonecutter’s Workshop',
      text: 'The stonecutter carves a new block, shapes it, then carries it to the wall and sets it in place. In the DOM: createElement() carves the block, textContent shapes it, and append() sets it into place.',
    },
    concept: {
      title: 'Create, shape, attach',
      paragraphs: [
        'document.createElement("li") creates a new list item that is not yet visible — it exists only in memory. Set its textContent or classes, then append it to a parent element. Only when it is attached to the document does it appear on the page.',
        'append() can add several children at once and accepts text strings too. remove() takes an element out of the page. For lists, create each item in a loop and append it to the list element. Remember document fragment or fragment for many items is a performance nicety, not required.',
      ],
      keyPoints: [
        'createElement() makes an element that is not on the page yet.',
        'append() attaches it to a parent.',
        'Loops + createElement is how lists and feeds are built.',
      ],
    },
    visual: {
      type: 'create',
      parent: 'ul#shards',
      children: ['li: Shard 1', 'li: Shard 2', 'li: Shard 3'],
      caption: 'Each new li is carved, labelled, then appended to the list.',
    },
    code: {
      title: 'Hanging the castle banners',
      source: `const list = document.querySelector("#banners");\n\nfor (let i = 1; i <= 3; i++) {\n  const item = document.createElement("li");\n  item.textContent = "Banner " + i;\n  list.append(item);\n}`,
    },
    lines: [
      { code: 'const list = document.querySelector("#banners");', explain: 'Finds the parent element that will hold the new items.' },
      { code: 'for (let i = 1; i <= 3; i++) {', explain: 'Repeats the creation process three times.' },
      { code: 'const item = document.createElement("li");', explain: 'Creates a fresh list item. It is not on the page yet.' },
      { code: 'item.textContent = "Banner " + i;', explain: 'Gives the item its visible text, using the loop number.' },
      { code: 'list.append(item);', explain: 'Attaches the item to the list. Now it appears in the page.' },
    ],
    demo: {
      title: 'Build a banner row',
      instructions: 'Change the loop count or the text. Run the code to see the list grow.',
      fixture: `<ul id="banners"></ul>`,
      source: `const list = document.querySelector("#banners");\n\nfor (let i = 1; i <= 3; i++) {\n  const item = document.createElement("li");\n  item.textContent = "Banner " + i;\n  list.append(item);\n}`,
    },
    practice: {
      title: 'Hang three shards',
      brief: 'Create three list items with the text "Shard 1", "Shard 2" and "Shard 3", and append them to #shards.',
      instructions: ['Find the #shards list.', 'Use a loop or three explicit creations.', 'Each item’s text must match exactly, including the capital S.'],
      starter: `const list = document.querySelector("#shards");\n\n// Create and append three shard items\n`,
      fixture: `<ul id="shards"></ul>`,
      tests: [
        { type: 'dom', selector: '#shards li', count: 3, label: 'The list has three items' },
        { type: 'dom', selector: '#shards', text: 'Shard 1Shard 2Shard 3', label: 'The items say Shard 1–3' },
        { type: 'sourceIncludes', includes: ['createElement', 'append'], label: 'createElement and append are used' },
      ],
      hints: [
        'for (let i = 1; i <= 3; i++) { ... }',
        'const item = document.createElement("li"); item.textContent = "Shard " + i;',
        'list.append(item);',
      ],
    },
    quiz: {
      question: 'After createElement("li"), is the new item visible on the page?',
      options: ['No — it must be appended to an element on the page', 'Yes, immediately at the top', 'Only after a page reload', 'Yes, but only on mobile'],
      correct: 0,
      explanation: 'createElement builds the element in memory. It appears only after being appended to a parent that is part of the document.',
    },
  },

  /* ============================================================ WORLD 9 */
  {
    id: 'w9-objects',
    worldId: 'object-academy',
    title: 'Objects: Ideas with Pockets',
    summary: 'Group related data and behaviour into one tidy character.',
    goal: 'Create an object with properties and a method.',
    minutes: 12,
    xp: 35,
    analogy: {
      title: 'A Character Sheet',
      text: 'An adventurer’s sheet has a name, a class, hit points, and an action: attack. The facts and the behaviour belong together. An object is that sheet: named properties hold values, and methods hold functions that can use those values.',
    },
    concept: {
      title: 'Properties and methods',
      paragraphs: [
        'An object literal is written with curly braces and key: value pairs: { name: "Robin", power: 42 }. Read a property with dot notation (hero.name) or brackets (hero["name"]). Add or change properties by assigning to them.',
        'A function stored in an object is called a method. Inside a method, this refers to the object it was called on. With this.name, the method can read its own object’s name. Arrow functions do not bind their own this, so use a regular function for methods that need this.',
      ],
      keyPoints: [
        'Objects group related values under named keys.',
        'Dot notation reads and writes properties.',
        'Methods use this to refer to their own object.',
      ],
    },
    visual: {
      type: 'object',
      name: 'hero',
      fields: [
        { key: 'name', value: '"Robin"' },
        { key: 'power', value: '42' },
        { key: 'greet()', value: '"I am Robin"', method: true },
      ],
      caption: 'One object, three related pieces of knowledge.',
    },
    code: {
      title: 'The academy student',
      source: `const hero = {\n  name: "Robin",\n  power: 42,\n  greet: function () {\n    return "I am " + this.name + ", power " + this.power;\n  }\n};\n\nconsole.log(hero.greet());`,
    },
    lines: [
      { code: 'const hero = {', explain: 'Starts an object literal. The curly braces hold key: value pairs.' },
      { code: 'name: "Robin",', explain: 'A property called name with the string value "Robin". Commas separate properties.' },
      { code: 'greet: function () {', explain: 'A property whose value is a function — a method. It can be called with hero.greet().' },
      { code: 'return "I am " + this.name + ", power " + this.power;', explain: 'this.name and this.power read the properties of the object the method was called on.' },
      { code: 'console.log(hero.greet());', explain: 'Calls the method and logs the returned string.' },
    ],
    demo: {
      title: 'Meet the hero',
      instructions: 'Add a property or change the method. Try logging hero.name and hero.power separately.',
      source: `const hero = {\n  name: "Robin",\n  power: 42,\n  greet: function () {\n    return "I am " + this.name + ", power " + this.power;\n  }\n};\n\nconsole.log(hero.greet());\nconsole.log(hero.name);`,
    },
    practice: {
      title: 'Build a hero object',
      brief: 'Create const hero with name "Robin", power 42, and a greet() method returning "I am Robin, power 42".',
      instructions: ['Use an object literal with three properties.', 'greet must be a method that uses this.name and this.power.', 'Log hero.greet(); the console should show the full sentence.'],
      starter: `// Build the hero object here\n\n// Log hero.greet()\n`,
      tests: [
        { type: 'expr', expr: 'hero.name', equals: 'Robin', label: 'hero.name is "Robin"' },
        { type: 'expr', expr: 'hero.power', equals: 42, label: 'hero.power is the number 42' },
        { type: 'expr', expr: 'hero.greet()', equals: 'I am Robin, power 42', label: 'hero.greet() returns the right sentence' },
        { type: 'log', equals: 'I am Robin, power 42', label: 'Console shows the greeting' },
      ],
      hints: [
        'const hero = { name: "Robin", power: 42, ... };',
        'greet: function () { return "I am " + this.name + ", power " + this.power; }',
        'Do not use an arrow function here — this needs to point at hero.',
      ],
    },
    quiz: {
      question: 'Inside a method, what does this refer to?',
      options: ['The object the method was called on', 'The browser window always', 'The previous function', 'The method’s name'],
      correct: 0,
      explanation: 'For a regular method call like hero.greet(), this refers to hero. Arrow functions behave differently and do not bind their own this.',
    },
  },
  {
    id: 'w9-browser',
    worldId: 'object-academy',
    title: 'The Browser Object & JSON',
    summary: 'Store structured data, print it, and read a little about the browser.',
    goal: 'Use JSON to copy an object and explore browser properties.',
    minutes: 10,
    xp: 30,
    analogy: {
      title: 'The Academy Library',
      text: 'The library stores every character on a neat index card. JSON is the academy’s standard card format: simple text that any language can read. The browser itself is also a great big object, with properties such as innerWidth, location and history.',
    },
    concept: {
      title: 'Structured data that travels',
      paragraphs: [
        'JSON.stringify() turns an object into a JSON string. JSON.parse() turns that string back into an object. This is how data is saved and sent — including this site’s progress, which is stored as JSON in localStorage.',
        'The window object represents the browser tab. window.innerWidth is the viewport width, location.href is the current address, and history.back() moves back one page. Treat these as read-only tools unless you have a clear reason to change them.',
      ],
      keyPoints: [
        'JSON is text, not an object — it is a portable snapshot.',
        'JSON.stringify() → string; JSON.parse() → new object.',
        'Browser APIs live on window, document and location.',
      ],
    },
    visual: {
      type: 'json',
      object: ['name: "Nova"', 'power: 9', 'pet: "fox"'],
      json: '{"name":"Nova","power":9,"pet":"fox"}',
      caption: 'The same data, one as a live object and one as a portable string.',
    },
    code: {
      title: 'Copying a hero',
      source: `const hero = { name: "Nova", power: 9 };\nconst json = JSON.stringify(hero);\nconst copy = JSON.parse(json);\n\nconsole.log(json);\nconsole.log(copy.name);`,
    },
    lines: [
      { code: 'const hero = { name: "Nova", power: 9 };', explain: 'A normal object with two properties.' },
      { code: 'const json = JSON.stringify(hero);', explain: 'Converts the object into a JSON string: {"name":"Nova","power":9}.' },
      { code: 'const copy = JSON.parse(json);', explain: 'Parses the string into a brand-new object with the same values.' },
      { code: 'console.log(copy.name);', explain: 'Reads the copied object. It prints "Nova".' },
    ],
    demo: {
      title: 'Make a portable copy',
      instructions: 'Add another property to hero, stringify it, and inspect the JSON. Then parse it back.',
      source: `const hero = { name: "Nova", power: 9, pet: "fox" };\nconst json = JSON.stringify(hero);\nconsole.log(json);\nconst copy = JSON.parse(json);\nconsole.log(copy);\nconsole.log(copy.pet);`,
    },
    practice: {
      title: 'Round-trip the hero',
      brief: 'Create hero = { name: "Nova", power: 9 }. Stringify it to json, parse it into copy, and log copy.name.',
      instructions: ['Use JSON.stringify(hero) and JSON.parse(...).', 'copy should be a new object, not the same reference.', 'The console should show "Nova".'],
      starter: `const hero = { name: "Nova", power: 9 };\n\n// Stringify and parse\n\n// Log copy.name\n`,
      tests: [
        { type: 'expr', expr: 'copy.name', equals: 'Nova', label: 'copy.name is "Nova"' },
        { type: 'expr', expr: 'copy === hero', equals: false, label: 'copy is a new object' },
        { type: 'log', equals: 'Nova', label: 'Console shows Nova' },
        { type: 'sourceIncludes', includes: ['JSON.stringify', 'JSON.parse'], label: 'JSON.stringify and JSON.parse are used' },
      ],
      hints: [
        'const json = JSON.stringify(hero);',
        'const copy = JSON.parse(json);',
        'console.log(copy.name);',
      ],
    },
    quiz: {
      question: 'What does JSON.stringify({ a: 1 }) produce?',
      options: ['The string \'{"a":1}\'', 'The number 1', 'A new array', 'undefined'],
      correct: 0,
      explanation: 'JSON.stringify() returns a JSON-formatted string. JSON.parse() can turn that string back into an object.',
    },
  },

  /* ============================================================ WORLD 10 */
  {
    id: 'w10-validate',
    worldId: 'final-realm',
    title: 'Validation: Guarding the Gate',
    summary: 'Check what a visitor typed before letting it through.',
    goal: 'Validate input and reject bad values with a clear message.',
    minutes: 12,
    xp: 40,
    analogy: {
      title: 'The Gatekeeper’s Checklist',
      text: 'The final gate has a keeper with a checklist: is the name present? Is it long enough? Is the email shaped like an email? A value that fails the checklist never reaches the realm. Validation is that checklist, written in code.',
    },
    concept: {
      title: 'Check early, explain clearly',
      paragraphs: [
        'Validation means checking input against rules before using it. Basic checks: not empty, minimum length, contains the characters you need. value.trim() removes accidental spaces so "  " counts as empty. For email-shaped text, a simple pattern such as /^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$/ catches obvious mistakes without pretending to be perfect.',
        'When input fails, tell the user what to fix in plain language. Return a result object (valid: true/false, message) or throw an error that the caller can catch. Never trust input just because it came from a form — users type all sorts of things.',
      ],
      keyPoints: [
        'Trim before checking for empty input.',
        'Check length and required characters.',
        'Give specific, friendly error messages.',
      ],
    },
    visual: {
      type: 'validation',
      field: 'name',
      rules: [
        { label: 'Not empty', ok: true },
        { label: 'At least 2 characters', ok: true },
        { label: 'Looks like a name', ok: true },
      ],
      result: 'valid',
      caption: 'Every rule must pass before the gate opens.',
    },
    code: {
      title: 'The gatekeeper’s check',
      source: `function validateName(name) {\n  const clean = String(name).trim();\n  if (clean.length < 2) {\n    throw new Error("A name needs at least 2 letters.");\n  }\n  return true;\n}\n\nconsole.log(validateName("Robin"));`,
    },
    lines: [
      { code: 'function validateName(name) {', explain: 'A reusable validation spell that accepts any candidate name.' },
      { code: 'const clean = String(name).trim();', explain: 'Converts the input to a string (in case it is not) and removes surrounding spaces.' },
      { code: 'if (clean.length < 2) {', explain: 'Rejects empty or one-character names.' },
      { code: 'throw new Error("A name needs at least 2 letters.");', explain: 'Stops the function and raises an error with a clear message for the caller.' },
      { code: 'return true;', explain: 'If no rule failed, the name is valid.' },
    ],
    demo: {
      title: 'Test the gatekeeper',
      instructions: 'Call validateName with different values. Try wrapping a bad value in try/catch to see the error message.',
      source: `function validateName(name) {\n  const clean = String(name).trim();\n  if (clean.length < 2) throw new Error("A name needs at least 2 letters.");\n  return true;\n}\n\nconsole.log(validateName("Robin"));\ntry {\n  validateName(" ");\n} catch (error) {\n  console.log("Rejected: " + error.message);\n}`,
    },
    practice: {
      title: 'Guard the final gate',
      brief: 'Write validateName(name) that throws "Name too short" when the trimmed name has fewer than 2 characters, and returns true otherwise.',
      instructions: ['Trim the input first.', 'Throw an Error with exactly "Name too short".', 'Log validateName("Robin").'],
      starter: `// Write validateName here\n\n// Log a valid name\n`,
      tests: [
        { type: 'expr', expr: 'validateName("Robin")', equals: true, label: 'A valid name returns true' },
        { type: 'expr', expr: 'validateName("")', throws: true, label: 'An empty name throws an error' },
        { type: 'expr', expr: '(() => { try { validateName(" "); return "no error"; } catch (e) { return e.message; } })()', equals: 'Name too short', label: 'Whitespace is rejected with the right message' },
        { type: 'sourceIncludes', includes: ['throw'], label: 'throw is used' },
      ],
      hints: [
        'function validateName(name) { ... }',
        'const clean = name.trim(); if (clean.length < 2) throw new Error("Name too short");',
        'Return true after the if block.',
      ],
    },
    quiz: {
      question: 'Why is name.trim() useful before validating?',
      options: ['It removes spaces at both ends so blank input is caught', 'It makes the text uppercase', 'It converts the name to a number', 'It shortens the name to two letters'],
      correct: 0,
      explanation: 'trim() removes surrounding whitespace, so a value like "   " becomes "" and can be rejected as empty.',
    },
  },
  {
    id: 'w10-errors',
    worldId: 'final-realm',
    title: 'Errors: Catch, Explain, Continue',
    summary: 'Handle mistakes gracefully with try, catch and finally.',
    goal: 'Catch an error and return a helpful fallback.',
    minutes: 12,
    xp: 40,
    analogy: {
      title: 'The Safety Net',
      text: 'The final realm has trapeze artists. They still practise, but a net waits below in case someone slips. try/catch is that net: the risky trick happens inside try, and if it fails, catch handles the fall without stopping the whole show.',
    },
    concept: {
      title: 'Fail without falling apart',
      paragraphs: [
        'Put risky code inside a try block. If it throws, control jumps to catch, which receives the error object. finally runs either way — useful for cleanup. You can throw your own errors with throw new Error("message") when a rule is broken.',
        'Not every error should be caught. Catch what you can explain and recover from; let programming mistakes surface during development. Log the message, show a friendly notice, and keep the rest of the page alive.',
      ],
      keyPoints: [
        'try runs risky code; catch handles a thrown error.',
        'error.message is the human-readable description.',
        'finally runs whether or not an error occurred.',
      ],
    },
    visual: {
      type: 'error',
      risky: 'divide(10, 0)',
      caught: 'catch (error) → "Cannot divide by zero"',
      finally: 'cleanup()',
      caption: 'The fall is caught; the program continues.',
    },
    code: {
      title: 'The safe divider',
      source: `function safeDivide(a, b) {\n  try {\n    if (b === 0) throw new Error("Cannot divide by zero");\n    return a / b;\n  } catch (error) {\n    return "Oops: " + error.message;\n  }\n}\n\nconsole.log(safeDivide(10, 2));\nconsole.log(safeDivide(10, 0));`,
    },
    lines: [
      { code: 'function safeDivide(a, b) {', explain: 'A function that promises not to crash on a zero divisor.' },
      { code: 'try {', explain: 'Begins the protected block. If anything here throws, the catch block takes over.' },
      { code: 'if (b === 0) throw new Error("Cannot divide by zero");', explain: 'Raises a deliberate error with a clear message.' },
      { code: '} catch (error) {', explain: 'Receives the thrown error object. error.message is the text passed to Error().' },
      { code: 'return "Oops: " + error.message;', explain: 'Returns a friendly fallback instead of letting the error escape.' },
    ],
    demo: {
      title: 'Practise the safety net',
      instructions: 'Call safeDivide with zero and with normal numbers. Add a finally block to see when it runs.',
      source: `function safeDivide(a, b) {\n  try {\n    if (b === 0) throw new Error("Cannot divide by zero");\n    return a / b;\n  } catch (error) {\n    return "Oops: " + error.message;\n  }\n}\n\nconsole.log(safeDivide(10, 2));\nconsole.log(safeDivide(10, 0));`,
    },
    practice: {
      title: 'Safe divide',
      brief: 'Write safeDivide(a, b) that throws "Cannot divide by zero" when b is 0, otherwise returns a / b. Log safeDivide(10, 0).',
      instructions: ['Use try/catch inside the function.', 'On b === 0, throw new Error("Cannot divide by zero").', 'The console should show "Oops: Cannot divide by zero".'],
      starter: `// Write safeDivide with try / catch\n\n// Log the zero case\n`,
      tests: [
        { type: 'expr', expr: 'safeDivide(10, 2)', equals: 5, label: 'safeDivide(10, 2) returns 5' },
        { type: 'expr', expr: 'safeDivide(10, 0)', equals: 'Oops: Cannot divide by zero', label: 'The zero case returns the friendly message' },
        { type: 'log', equals: 'Oops: Cannot divide by zero', label: 'Console shows the friendly message' },
        { type: 'sourceIncludes', includes: ['try', 'catch'], label: 'try and catch are used' },
      ],
      hints: [
        'function safeDivide(a, b) { try { ... } catch (error) { ... } }',
        'if (b === 0) throw new Error("Cannot divide by zero");',
        'In catch, return "Oops: " + error.message;',
      ],
    },
    quiz: {
      question: 'Which block runs whether or not an error was thrown inside try?',
      options: ['finally', 'catch', 'throw', 'else'],
      correct: 0,
      explanation: 'finally always runs after try and catch, making it ideal for cleanup work.',
    },
  },
];

export const LESSON_MAP = Object.fromEntries(LESSONS.map((lesson) => [lesson.id, lesson]));

export function lessonsForWorld(worldId) {
  return LESSONS.filter((lesson) => lesson.worldId === worldId);
}

export function nextLessonId(id) {
  const index = LESSONS.findIndex((lesson) => lesson.id === id);
  return index >= 0 && index < LESSONS.length - 1 ? LESSONS[index + 1].id : null;
}

export function previousLessonId(id) {
  const index = LESSONS.findIndex((lesson) => lesson.id === id);
  return index > 0 ? LESSONS[index - 1].id : null;
}
