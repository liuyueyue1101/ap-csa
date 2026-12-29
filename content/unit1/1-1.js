APCSA.lesson('u1-1', {
  topic: '1.1', title: 'Exactly what you wrote', full: 'Introduction to Algorithms, Programming, and Compilers', mins: 55,
  goal: 'Describe a task as an **algorithm**, and tell **syntax errors**, **run-time errors** and **logic errors** apart.',
  art: { pixels: '.YYYYY.\nYKYYYKY\nYYYYYYY\nYYKKKYY\nYKYYYKY\n.YYYYY.', cap: 'Painted by six lines of Java' },
  recap: ['What is an algorithm? Give an example that needs no computer.', 'Which kind of error is found before the program starts, and who finds it?', 'A program runs to its end and prints a wrong number. What kind of error is that, and how do you find it?', 'What is an exception?'],
  home: 'Write down the way from your front door to your bed as commands for a robot: forward, turn left, turn right, open. Let someone in your family follow them, exactly as written.',
  sum: ['An **algorithm** is a step-by-step plan for a task, in words or as a diagram. **Sequencing**: the steps run in order, one at a time.', 'The **compiler** checks the grammar of the whole program first. With a **syntax error**, nothing runs at all.', '**Run-time error**: the program starts, but stops before it reaches the end. An **exception** such as `ArithmeticException` is one.', '**Logic error**: there is no error message, but the program does something wrong. You find it only by testing with a result that you know.', 'Any text editor can hold Java code. An **IDE** puts editor, compiler and run button into one window.'],
  scenes: [
    { b: ['Six lines of Java painted this sad face. You may not change a single letter of them. And still you can make it happy.\n\nHow?'],
      n: 'First lesson, so no warm-up. If Unit 1 is review, start with the exam questions (button on this page) and open only the scenes behind the mistakes.' },

    { h: 'Make it happy', ek: ['1.1.A.2'], b: [
      { run: 'System.out.println(".YYYYY.");\nSystem.out.println("YKYYYKY");\nSystem.out.println("YYYYYYY");\nSystem.out.println("YYKKKYY");\nSystem.out.println("YKYYYKY");\nSystem.out.println(".YYYYY.");', pixels: 1, nostep: 1, goal: '.YYYYY.\nYKYYYKY\nYYYYYYY\nYKYYYKY\nYYKKKYY\n.YYYYY.', out: '.YYYYY.\nYKYYYKY\nYYYYYYY\nYKYYYKY\nYYKKKYY\n.YYYYY.', sol: 'System.out.println(".YYYYY.");\nSystem.out.println("YKYYYKY");\nSystem.out.println("YYYYYYY");\nSystem.out.println("YKYYYKY");\nSystem.out.println("YYKKKYY");\nSystem.out.println(".YYYYY.");', q: 'Each line paints one row of squares: `Y` is yellow, `K` is black. Run it once. Then make the face happy. Move lines only: select a line, cut it with Ctrl + X and paste it with Ctrl + V (on a Mac: Command + X and Command + V). Do not type a single letter.',
        hint: ['Which two lines paint the mouth?', 'Those two lines have to change places.'], win: 'The same six statements, but in another order. The order is part of the program.' },
      'A friend understands “you know what I mean”. A computer does not. It does exactly what you wrote, one **statement** after the other, even if that is nonsense. A statement is one complete instruction. Here every line is one statement, and it ends with a semicolon.'] },

    { h: 'Drive the robot', ek: ['1.1.A.1', '1.1.A.2'], b: [
      { viz: 'robot', q: 'The robot knows three commands: `bot.forward();`, `bot.turnLeft();` and `bot.turnRight();`. Java runs them from top to bottom, one at a time. Finish the program so that the robot reaches the flag.',
        map: ['######', '#>...#', '####.#', '####G#', '######'], run: 'bot.forward();\nbot.forward();', sol: 'bot.forward();\nbot.forward();\nbot.forward();\nbot.turnRight();\nbot.forward();\nbot.forward();',
        hint: ['Drive forward until the robot is in the corner. That takes three commands.', 'Turning does not move the robot. It only changes the direction.'], why: 'A plan made of steps, carried out in order. That is your first **algorithm**.' },
      'An **algorithm** is a step-by-step process for a task. Doing the steps in their order, one after the other, is called **sequencing**.'],
      n: 'Let your student trace the way with a finger and say the commands aloud before typing. “Turn right” is meant from the robot’s point of view.' },

    { h: 'You already know hundreds of algorithms', ek: ['1.1.A.1', '1.1.A.2'], b: [
      { side: [[{ order: ['Boil the water.', 'Open the lid of the cup.', 'Pour the water over the noodles.', 'Wait three minutes.', 'Eat.'], alt: [[1, 0, 2, 3, 4]], words: 1, q: 'Cup noodles. Put the steps in order.', why: 'The first two steps can change places. No other pair can: each later step needs the result of the one before.' }], [{ viz: 'flow', steps: ['Drive forward three times', 'Turn right', 'Drive forward twice'], label: 'Diagram: drive forward three times, turn right, drive forward twice' }, 'This is your robot program as a **diagram**. An algorithm can be written in words or drawn. A program is an algorithm in a language that a computer can follow.']] },
      { think: 'Back to the noodles. A robot cook follows your list, but this time the step “Open the lid” is missing. What happens?', a: 'It pours boiling water onto the closed lid. A person would fill in the missing step. A computer does not know that a step is missing.' }] },

    { h: 'Three ways to be wrong', ek: ['1.1.C.1', '1.1.C.2', '1.1.C.3', '1.1.B.2'], b: [
      { viz: 'robot', q: 'This program has **three mistakes of three different kinds**. Run it, read what happens, fix one thing, run it again.', map: ['#######', '#>...##', '####.##', '####.G#', '#######'],
        run: 'bot.forward();\nbot.forward();\nbot.foward();\nbot.turnLeft();\nbot.forward();\nbot.forward();\nbot.turnLeft();', sol: 'bot.forward();\nbot.forward();\nbot.forward();\nbot.turnRight();\nbot.forward();\nbot.forward();\nbot.turnLeft();\nbot.forward();',
        hint: ['Line 3: read the word letter by letter.', 'After line 4 the robot must look down, not up.', 'The robot stops one square before the flag. What is missing at the end?'], why: 'First a syntax error, then a run-time error, then a logic error. You have now met all three.' },
      'The **compiler** is the program that checks your Java text and translates it for the computer. If it finds a mistake, nothing runs.',
      { table: [['Kind', 'What you see', 'Who finds it'], ['**Syntax error**', 'Nothing runs. The code breaks the rules of the language.', 'the compiler'], ['**Run-time error**', 'The program starts, but it stops before it reaches the end.', 'the running program'], ['**Logic error**', 'No error message. The program does something wrong.', 'you, by testing']] }],
      n: 'Do not name the mistakes. After each run ask: “Did it start? Did it finish? Is the result right?”' },

    { h: 'Did it start? Did it finish? Is it right?', ek: ['1.1.C.1', '1.1.C.2', '1.1.C.3', '1.1.C.4'], b: [
      { sort: ['Syntax error', 'Run-time error', 'Logic error'], q: 'What kind of error is it?', items: [
        ['The semicolon at the end of line 4 is missing.', 0, 'The code breaks a grammar rule, so nothing starts.'], ['The program divides a whole number by 0 and stops.', 1, 'It started, then stopped: an `ArithmeticException`.'], ['The shop program adds the tax twice and shows 118 instead of 109.', 2, 'It started, it finished, and the number is wrong.'],
        ['`Sytem.out.println("Hi");`', 0, 'The compiler does not know the word `Sytem`.'], ['The program tries to read the tenth letter of a word with only four letters, and stops.', 1, 'Another exception. The grammar was fine.'], ['The app says “Good night” at breakfast.', 2, 'It does what the code says. The code says the wrong thing.']],
        why: 'Three questions are enough: Did it start? Did it finish? Is the result right?' },
      { key: 'An **exception** is a run-time error that interrupts the normal flow of the program. The lines after it are not executed.' }] },

    { h: 'From your text to a running program', ek: ['1.1.B.1', '1.1.B.2'], b: [
      { side: [[{ code: 'public class Hello {\n    public static void main(String[] args) {\n        System.out.println("Hello!");\n    }\n}', file: 'Hello.java' }, 'This is a whole Java program. You can write it in any text editor. An **IDE** (integrated development environment) is an editor with everything else built in: compiler, run button, and help with finding mistakes.'],
        [{ order: ['Write the program in an editor.', 'Compile it.', 'Run it.', 'Compare the output with the result you expected.'], words: 1, q: 'What happens in which order?', why: 'The **compiler** reads the whole program and translates it. If it finds an error, there is nothing to run yet: you fix the code and compile again.' }]] },
      'Who had the idea of a compiler? In the early 1950s programmers copied pieces of programs by hand, and made mistakes. Grace Hopper asked: “Why not make the computer do it?” So she sat down and wrote one of the first compilers.\n\nIn this course you write only the lines that matter. The page adds the frame around them.'] },

    { h: 'Read the message', ek: ['1.1.B.2', '1.1.C.1'], b: [
      { run: 'System.out.println("Level 1")\nSystem.out.printn("Ready?");\nSystem.out.println("Go!");', q: 'Two syntax errors. Run it, read the message, and go to the line it names. Fix that line, then run it again.', sol: 'System.out.println("Level 1");\nSystem.out.println("Ready?");\nSystem.out.println("Go!");', out: 'Level 1\nReady?\nGo!', nostep: 1,
        hint: ['The message `\';\' expected` means that a semicolon is missing at that place.', '`cannot find symbol` means: this name does not exist. Look for a missing letter.'], win: 'Not a single line was printed while one line was broken. The compiler checks everything first.' },
      { tip: 'The message shows where the compiler got stuck. The mistake is on that line, or just before it.' }],
      n: 'Let your student read the message aloud. Reading messages calmly is a skill, and it pays off in every later lesson.' },

    { h: 'The compiler is happy. Are you?', ek: ['1.1.C.2'], b: [
      { run: 'System.out.println(3 * (8 + 2));', q: 'Three tickets for 8 dollars each, plus **one** booking fee of 2 dollars for the whole order. Write down the total you expect. Then run the program and fix it.', sol: 'System.out.println(3 * 8 + 2);', out: '26', mustnot: [['\\b26\\b', 'That prints the right number, but only for this order. Let Java calculate it.']], nostep: 1,
        hint: ['The program pays the fee three times.', 'Only the tickets are multiplied by 3.'], win: 'You found it because you knew the answer **before** you ran the program. That is testing.' },
      { exam: 'The compiler checks grammar, not meaning. “It compiles” never proves that a program is correct.' }] },

    { h: 'How the exam asks it', rest: ['From your text to a running program'], b: [
      { ask: 'A programmer wants to print the average of 10 and 20. The following program compiles, runs, and prints 20. Which statement describes the problem?', code: 'System.out.println(10 + 20 / 2);', t: '1.1', sk: '1.A', look: ['Three ways to be wrong', 'The compiler is happy. Are you?'], o: ['It has a logic error, because the output is not the intended one.', 'It has a syntax error, because parentheses are missing.', 'It has a run-time error, because the result is wrong.', 'It has no error, because it compiles and runs to its end.'],
        why: 'The average is 15. Java divided first, exactly as written. Nothing broke, but the result is wrong.', no: ['A syntax error would have stopped the program from running at all.', 'A run-time error stops the program in the middle. This one finished.', 'Compiling and finishing do not make a result right.'], v: 'man' },
      { ask: 'Which of these mistakes is reported **before** a program starts to run?', t: '1.1', sk: '1.A', look: ['Did it start? Did it finish? Is it right?', 'The compiler is happy. Are you?'], o: ['A closing parenthesis is missing.', 'A number is divided by zero.', 'The fee is added before the price is doubled, not after it.', 'A price in a formula is outdated.'], why: 'Missing parentheses break the rules of the language. The compiler reports them.', no: ['The compiler accepts `10 / 0`. The program stops when it gets there.', 'Both orders are correct Java. Only a test shows the wrong result.', 'The compiler cannot know the right price.'], v: 'man' },
      { ask: 'An algorithm starts with the number 5 and carries out two steps. Which order of steps ends with 16?', t: '1.1', sk: '1.A', look: ['Make it happy', 'Drive the robot'], o: ['Add 3, then double', 'Double, then add 3', 'Double, then double', 'Add 3, then add 3'], why: '5 + 3 is 8, and 8 doubled is 16.', no: ['That gives 10 and then 13. The same two steps in the other order.', 'That gives 10 and then 20.', 'That gives 8 and then 11.'], v: { same: ['(n + 3) * 2', 'n * 2 + 3', 'n * 2 * 2', 'n + 3 + 3'], is: '16', in: ['int n = 5;'] } }] }
  ]
});
