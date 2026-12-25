APCSA.lesson('u3-1', {
  topic: '3.1', title: 'Design before code', mins: 55,
  goal: 'Turn a paragraph of English into a class design: what each object **knows** and what it can **do**.',
  art: { viz: 'creature', state: 1 },
  recap: ['What does abstraction hide, and what does it keep?', 'Instance variable or class variable: which one has a separate copy for every object?', 'Name two things you may change inside a method without telling the people who call it.', 'What are the three boxes of a class diagram?'],
  home: 'Finish the paper design of your creature: 3 to 5 attributes with types, 4 behaviors, and one thing that every creature shares. You will turn it into Java in 3.3.',
  scenes: [
    { b: ['Your creature is already an *object*: it has a **state** (the table) and it could have **behavior**. In Unit 3 you build its class from nothing, and by 3.9 it can battle other creatures.'], n: 'Let the student pick a name. The same name always gives the same creature, and it follows the student through the whole unit. Ask: "Which of these facts could change while the program runs?"' },

    { h: 'You use things you have never looked inside', ek: ['3.1.A.1', '3.1.A.4'], b: [
      'You have called `Math.sqrt(x)` many times. Nobody showed you the code inside it, and you never missed it.\n\n**Abstraction** means keeping the main idea and hiding the details that do not matter right now.',
      { sort: ['Need it to call the method', 'Hidden detail'], q: 'You want to use someone else’s method. Which facts do you actually need?', items: [
        ['the name of the method', 0], ['the types of its parameters', 0], ['what it returns', 0], ['the names of its local variables', 1, 'Local variables live inside the method. Callers never see them.'], ['whether it uses a `for` loop or a `while` loop', 1], ['what it is supposed to do', 0]],
        why: 'Name, parameters, return type and purpose are the promise. The loop and the local variables are private business. Knowing **what** without knowing **how** is called **procedural abstraction**.' }],
      n: 'Retrieval from Unit 1: ask for the header of Math.pow before opening the activity. The phrase to listen for is "what, not how".' },

    { h: 'One name instead of a pile of variables', ek: ['3.1.A.2', '3.1.A.3'], b: [
      { cmp: [{ h: 'Loose variables', ok: false, code: 'String name1 = "Momo";\nint hunger1 = 4;\nint energy1 = 7;\nString name2 = "Pixel";\nint hunger2 = 9;\nint energy2 = 2;', p: 'What stops you from feeding Momo and lowering `hunger2`? Nothing.' }, { h: 'One type that bundles them', ok: true, frag: 1, code: 'Creature a = new Creature("Momo", 4, 7);\nCreature b = new Creature("Pixel", 9, 2);\n\na.eat(3);', p: 'Each object carries its own data. The rest of the program says `Creature` and stops thinking about the parts.' }] },
      'That is **data abstraction**: you give data a name and use it without caring how it is stored. The pieces of data a class keeps are its **attributes**.',
      { sort: ['One per creature', 'One for the whole class'], q: 'Some attributes belong to each object (**instance variables**). Others are shared by the class (**class variables**). Which is which?', items: [
        ['the name', 0], ['the hunger level', 0], ['how many creatures have been created so far', 1, 'No single creature owns this number. The class keeps it.'], ['whether this creature is asleep', 0], ['the highest energy any creature may have', 1, 'The rule is the same for everyone, so store it once.']],
        why: 'Test it with a question: "If I change it for Momo, should it change for Pixel?" Yes means one shared copy.' }],
      n: 'Do not teach the word static yet. It arrives in 3.7. The question "one each, or one shared?" is the whole idea.' },

    { h: 'Say it once', ek: ['3.1.A.4', '3.1.A.5'], b: [
      'This code prints a status card. It works, and it is annoying: the same idea is written three times.',
      { run: 'System.out.print("hunger ");\nfor (int i = 0; i < 7; i++) {\n    System.out.print("#");\n}\nSystem.out.println();\nSystem.out.print("energy ");\nfor (int i = 0; i < 4; i++) {\n    System.out.print("#");\n}\nSystem.out.println();\nSystem.out.print("mood   ");\nfor (int i = 0; i < 9; i++) {\n    System.out.print("#");\n}\nSystem.out.println();',
        q: 'Write **one** method with the header `public static void bar(String label, int n)`, then replace all of this with three calls to it.', out: 'hunger #######\nenergy ####\nmood   #########',
        must: [['void\\s+bar\\s*\\(', 'The output is right. Now make a method named `bar` do the work.'], ['bar\\s*\\([^)]*\\)\\s*;[^]*bar\\s*\\([^)]*\\)\\s*;[^]*bar\\s*\\([^)]*\\)\\s*;', 'The output is right. Call `bar` three times instead of repeating the loop.']],
        hint: ['Copy the first block into the method. Then ask: which parts of it are different in the other two blocks?', 'Print `label` first. Then let the loop run `n` times.'],
        sol: 'public static void bar(String label, int n) {\n    System.out.print(label);\n    for (int i = 0; i < n; i++) {\n        System.out.print("#");\n    }\n    System.out.println();\n}\n\nbar("hunger ", 7);\nbar("energy ", 4);\nbar("mood   ", 9);',
        win: 'Fifteen lines of repetition became three calls. **Parameters** let one method handle every bar. Splitting a big job into small named methods is called **method decomposition**.' }],
      n: 'Ask: "If we want * instead of #, how many places change now? How many before?"' },

    { h: 'Change the inside, keep the promise', ek: ['3.1.A.6'], b: [
      { cmp: [{ h: 'Version 1: add them up', code: 'public static int sumTo(int n) {\n    int total = 0;\n    for (int i = 1; i <= n; i++) {\n        total += i;\n    }\n    return total;\n}' }, { h: 'Version 2: use a formula', code: 'public static int sumTo(int n) {\n    return n * (n + 1) / 2;\n}' }] },
      'For `sumTo(1000)`, version 2 calculates once instead of adding a thousand times. Both return 500500, so nobody who calls the method has to change anything. (They agree for every `n` from 0 to 46340. After that, `n * (n + 1)` does not fit into an `int` any more.)',
      { sort: ['Callers never notice', 'Callers break'], q: 'You are editing a method that 50 classes already use. What happens to them?', items: [
        ['Replace the loop with a formula that gives the same result', 0], ['Rename a local variable', 0], ['Add a second parameter', 1, 'Every existing call now has too few arguments.'], ['Return a `String` instead of an `int`', 1, 'Code such as `int x = sumTo(5);` stops compiling.'], ['Rename the method', 1], ['Store intermediate results to make it faster', 0]],
        why: 'As long as the **signature** and **what the method does** stay the same, the inside is yours to improve.' }],
      n: 'The exam asks this in words: "Which change can be made without affecting classes that call the method?"' },

    { h: 'From a paragraph to a class', ek: ['3.1.A.7'], b: [
      { html: '<p class="spec">A library tracks its <b>books</b>. Each book has a <b>title</b>, an <b>author</b> and a <b>number of pages</b>. A reader can <b>check out</b> a book or <b>return</b> it. The app must be able to tell <b>whether a book is available</b>. The app has a blue logo.</p>' },
      { sort: ['Class', 'Attribute', 'Behavior', 'Not needed'], q: 'Nouns often become classes or attributes. Verbs often become methods. Sort them.', items: [
        ['book', 0], ['title', 1], ['number of pages', 1], ['check out', 2], ['return', 2], ['tell whether it is available', 2, 'It is a question the object answers, so it is a method that returns a `boolean`.'], ['blue logo', 3, 'Leaving things out is also abstraction.']],
        why: 'One noun the paragraph never mentions is needed too: to answer "is it available?" the object must remember a `boolean` attribute.' }],
      n: 'Push on the hidden attribute. Ask: "How would the object know whether it is available?" Finding missing state is the design skill the FRQ rewards.' },

    { h: 'Draw it before you type it', ek: ['3.1.A.7'], b: [
      { side: [[{ viz: 'uml', name: 'Book', attrs: ['- title: String', '- author: String', '- pages: int', '- available: boolean'], methods: ['+ checkOut(): void', '+ returnBook(): void', '+ isAvailable(): boolean', '+ getTitle(): String'] }],
        ['A **class diagram** has three boxes: the class name, the attributes, the behaviors.\n\n- `-` means **private**: only the class itself may touch it.\n- `+` means **public**: other classes may use it.\n- The type comes after the colon. For a method, that is the return type.', { exam: 'The exam uses exactly this drawing. The usual right answer keeps data private (`-`) and makes the methods other classes need public (`+`).' }]] },
      { ask: 'A `Movie` class stores a title and an average rating from 0.0 to 5.0. Other classes must be able to read both. Which design fits best?', t: '3.1', sk: '1.A',
        o: ['`- title: String`, `- rating: double`, `+ getTitle(): String`, `+ getRating(): double`', '`+ title: String`, `+ rating: double`, `- getTitle(): String`, `- getRating(): double`', '`- title: String`, `- rating: int`, `+ getTitle(): String`, `+ getRating(): int`', '`- title: String`, `- rating: double`, `+ getTitle(): void`, `+ getRating(): void`'],
        why: 'Private data, public methods that give back a copy of it, and `double` because a rating can be 4.7.', no: ['This is backwards. Public data can be changed by anyone, and private methods cannot be called from outside.', 'An `int` cannot hold a rating such as 4.7.', 'A `void` method gives nothing back, so other classes still could not read the values.'], v: 'man' }] },

    { h: 'Design your creature on paper', ek: ['3.1.A.7'], b: [
      'Take a sheet of paper and draw the three boxes for `Creature`.\n\n1. Give it 3 to 5 attributes. Write a type for each.\n2. Give it 4 behaviors. For each one, decide what it needs (parameters) and what it gives back (return type).\n3. Write down one fact that all creatures share.',
      { think: 'Explain your drawing to someone as if they had to build the class without asking you anything. Where did they get stuck?', a: 'One possible design:\n\n- Attributes: `- name: String`, `- hunger: int`, `- energy: int`, `- asleep: boolean`\n- Behaviors: `+ eat(amount: int): void`, `+ sleep(hours: int): void`, `+ getName(): String`, `+ isHungry(): boolean`\n- Shared by the class: the number of creatures created so far\n\nIf your partner asked "hungry means what number?", your design was missing a rule. Write the rule next to the method.' }],
      n: 'Keep the paper. It is the blueprint for 3.3 to 3.5. Resist fixing it: a missing attribute discovered later is a better lesson than one pointed out now.' },

    { h: 'How the exam asks it', b: [
      { ask: 'A method `rank` in class `League` is called by several other classes. A programmer wants to rewrite the body of `rank` so that it runs faster. Which of the following must stay the same so that the other classes do not need to change?', t: '3.1', sk: '1.A',
        o: ['The method signature and what the method does', 'The algorithm used in the body', 'The names of the local variables in the body', 'The number of lines in the body'], why: 'Callers depend on how to call the method and on what it does. Everything between the braces can change.', no: ['The algorithm is a hidden detail. Improving it is the reason for the rewrite.', 'Local variables cannot be seen outside the method.', 'Length has no effect on callers.'], v: 'man' },
      { ask: 'A bike-share company is designing a `Bike` class. Each bike has an ID number and a battery level. The company also needs the total number of bikes it owns. Which is the most appropriate design?', t: '3.1', sk: '1.A',
        o: ['The ID and battery level are instance variables, and the total is a class variable.', 'The ID, battery level and total are all instance variables.', 'The ID, battery level and total are all class variables.', 'The total is an instance variable, and the ID and battery level are class variables.'], why: 'Every bike has its own ID and battery level. The total describes the whole group, so there should be exactly one copy.', no: ['Every bike would carry its own copy of the total, and the copies would disagree as soon as a bike is added.', 'All bikes would then share one ID and one battery level.', 'This is reversed: bikes would share one battery level.'], v: 'man' },
      { ask: 'A program prints receipts. The same six lines that format a price appear in four methods. Which change is the best example of procedural abstraction?', t: '3.1', sk: '1.A',
        o: ['Write one method with the price as a parameter, and call it four times.', 'Copy the six lines into a fifth method so that every method has them.', 'Make the price a class variable so that all methods can use it.', 'Add a comment above each copy that explains what the six lines do.'], why: 'The six lines exist only once then, under a name, and the parameter lets the method handle any price.', no: ['That adds another copy to maintain.', 'Sharing the data does not remove the repeated code, and different receipts need different prices.', 'Comments explain repetition. They do not remove it.'], v: 'man' }],
      n: 'These are 90-second questions. Have the student say why each wrong answer is wrong before checking.' }
  ]
});
