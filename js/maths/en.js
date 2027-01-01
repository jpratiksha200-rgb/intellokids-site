/* Maths in English: every word Brainy says on a Maths page (the course itself, the same for every language, is
   js/maths/course.js). UK school wording: add, take away, altogether, equal groups, number bonds, fact family, times, shared between.

   PAGES[level][page id] = the page's lines, each one or two short sentences:
     say    said when the page opens (what to look at, what to do)
     end    said after the last tap (the one small idea of the page)
     each   one line per thing on a "look" page            bins   one line per box on a "sort" page
     next   the hidden places of a pattern                 facts  the facts of a family / the two halves of a comparison
     mid    the middle step (through ten)                  tens, ones   the two parts of a tens-and-ones number
     turn   an array turned round                          rows   the rows of a fraction wall
     hops   the hops along a fraction number line
   Every sentence is one recording in Brainy's voice (infra/voice/lines.html lists them through Maths.lines()); a page with
   a sentence that isn't recorded is not shown. Numbers are written as numerals, as children meet them at school; fractions
   are written in words so they are said properly ("one half", "three quarters").
   LEVEL 1 IS FOR THREE-YEAR-OLDS: no numerals, no counting and no number words in it (infra/check-maths.mjs fails if one
   slips in). infra/check-maths.mjs also works out every number fact in this file again. */
(function () {
  const COUNT_ALL = 'How many altogether?';
  const FACTS4 = '4 facts from 3 numbers!';
  const WRITE = 'We write it like this.';
  const TOP_BOTTOM = ['The bottom number says how many equal parts make the whole.', 'The top number says how many parts we have.'];

  const PAGES = {
    // ---------------- Level 1: Sort and match (no numbers) ----------------
    1: {
      same: { say: 'These stars are the same.', each: ['A yellow star.', 'A yellow star.'], end: 'Same shape. Same colour. They are the same!' },
      diff: { say: 'Which is different?', each: ['A ball.', 'A ball.', 'A duck! The duck is different.'], end: 'The duck is not the same. It is different.' },
      colour: { say: 'Look at the colours.', each: ['A red block.', 'A red block.', 'A blue block! Its colour is different.'], end: 'Same shape, but a different colour.' },
      match: { say: 'Find the socks that match.', each: ['A purple sock.', 'A green sock. It does not match.', 'A purple sock. It matches!'], end: 'The purple socks match. They make a pair.' },
      samefish: { say: 'Which things are the same?', each: ['A fish.', 'A car. The car is different.', 'A fish.'], end: 'The fish are the same.' },

      big: { say: 'Big and small.', each: ['This teddy is big.', 'This teddy is small.'], end: 'A big teddy and a small teddy.' },
      tall: { say: 'Tall and short.', each: ['This tree is tall.', 'This tree is short.'], end: 'A tall tree and a short tree.' },
      long: { say: 'Long and short.', each: ['This pencil is long.', 'This pencil is short.'], end: 'A long pencil and a short pencil.' },
      biggest: { say: 'Look at the balls.', each: ['This ball is the smallest.', 'This ball is bigger.', 'This ball is the biggest.'], end: 'Small, bigger, biggest!' },
      full: { say: 'Full and empty.', each: ['This jar is full.', 'This jar is empty.'], end: 'A full jar and an empty jar.' },

      circle: { say: 'This is a circle. It is round.', each: ['A circle.', 'A ball is round like a circle.', 'A clock is a circle too.'], end: 'A circle is round. It has no corners.' },
      square: { say: 'This is a square.', each: ['A square.', 'A window can be a square.', 'This block looks like a square.'], end: 'All the sides of a square are the same.' },
      triangle: { say: 'This is a triangle.', each: ['A triangle.', 'A slice of pizza is like a triangle.', 'The sail of a boat is a triangle.'], end: 'A triangle has pointy corners.' },
      rectangle: { say: 'This is a rectangle.', each: ['A rectangle.', 'A door is a rectangle.'], end: 'A rectangle has long sides and short sides.' },
      shapes: { say: 'Tap a shape to hear its name.', each: ['Circle.', 'Square.', 'Triangle.', 'Rectangle.'], end: 'Circle, square, triangle, rectangle!' },

      bycolour: { say: 'Let\'s sort by colour. Tap a block.', bins: ['Red goes with red.', 'Blue goes with blue.'], end: 'All sorted! Red with red. Blue with blue.' },
      bykind: { say: 'Apples here. Fish there. Tap to sort.', bins: ['An apple. It goes with the apples.', 'A fish. It goes with the fish.'], end: 'All sorted! Apples with apples. Fish with fish.' },
      bysize: { say: 'Let\'s sort by size. Tap a star.', bins: ['A big star. It goes with the big stars.', 'A small star. It goes with the small stars.'], end: 'All sorted! Big with big. Small with small.' },
      byshape: { say: 'Let\'s sort by shape. Tap a shape.', bins: ['A circle. It goes with the circles.', 'A square. It goes with the squares.'], end: 'All sorted! The colours are different, but the shapes match.' },

      more: { say: 'Which plate has more apples?', each: ['Lots of apples! This plate has more.', 'Only a few apples. This plate has fewer.'], end: 'This plate has more apples.' },
      fewer: { say: 'Which plate has fewer biscuits?', each: ['Hardly any biscuits! This plate has fewer.', 'Lots of biscuits! This plate has more.'], end: 'This plate has fewer biscuits.' },
      each: { say: 'Does every teddy get a cup?', end: 'Yes! Every teddy has a cup. There are just as many cups as teddies.' },
      morebees: { say: 'Does every bee get a flower?', end: 'No! A bee has no flower. There are more bees than flowers.' },
      fewerhats: { say: 'Does every duck get a hat?', end: 'No! A duck has no hat. There are fewer hats than ducks.' },

      pcolour: { say: 'Red, blue, red, blue, red. What comes next?', next: ['Blue!'], end: 'Red, blue, red, blue. It is a pattern.' },
      pthings: { say: 'Apple, banana, apple, banana, apple! What comes next?', next: ['A banana!'], end: 'The pattern goes on and on.' },
      psize: { say: 'Big, small, big, small. What comes next?', next: ['A big star!'], end: 'Big, small, big, small, big.' },
      pshape: { say: 'Circle, square, circle, square. What comes next?', next: ['A circle!', 'Then a square!'], end: 'You can see the pattern!' }
    },

    // ---------------- Level 2: Counting to 10 ----------------
    2: {
      c1: { say: 'How many ducks? Tap to count.', end: 'There is 1 duck.' },
      c2: { say: 'How many cars? Tap each car.', end: 'There are 2 cars.' },
      c3: { say: 'How many fish? Tap each fish.', end: 'There are 3 fish.' },
      c3any: { say: 'Count the apples. Start anywhere!', end: '3 apples. The last number tells you how many.' },
      stairs3: { say: 'Look at the towers. Tap to build them.', end: '1, 2, 3. Each tower has 1 more.' },

      c4: { say: 'How many stars? Tap each star.', end: 'There are 4 stars.' },
      c5: { say: 'How many ducks? Tap each duck.', end: 'There are 5 ducks.' },
      frame5: { say: 'This is a five frame. Tap to fill it.', end: '5 counters. The five frame is full.' },
      frame4: { say: 'Tap to put the counters in.', end: '4 counters. 1 space is empty.' },
      c5ring: { say: 'The flowers are in a ring. Count each flower once.', end: 'There are 5 flowers.' },
      c4any: { say: 'Count the balls. Start anywhere!', end: 'However you count them, there are 4 balls.' },
      faces: { say: 'Tap a pattern. How many dots?', end: 'You can see how many without counting!' },

      c6: { say: 'This is a ten frame. Tap to count.', end: '6. That is 5 and 1 more.' },
      c7: { say: 'Tap to count the counters.', end: '7. That is 5 and 2 more.' },
      c8: { say: 'Tap to count the counters.', end: '8. That is 5 and 3 more.' },
      c9: { say: 'Tap to count the counters.', end: '9. That is 5 and 4 more.' },
      c10: { say: 'Tap to count the counters.', end: '10. The ten frame is full.' },
      c7things: { say: 'How many apples? Tap each apple.', end: 'There are 7 apples.' },
      c10things: { say: 'How many stars? Tap each star.', end: 'There are 10 stars.' },

      zero: { say: '3 biscuits. Tap to eat them!', end: 'No biscuits left. That is zero.' },
      track: { say: 'This is a number line. Tap to hop along.', end: '0 to 10. Each hop is 1 more.' },
      stairs5: { say: 'Look at the towers. Tap to build them.', end: '1, 2, 3, 4, 5. Each tower has 1 more.' },
      back: { say: 'Now count back from 10.', end: '10 down to 0. Each hop is 1 less.' },
      after: { say: 'Which number comes after 4?', end: '5 comes after 4.' },
      before: { say: 'Which number comes before 7?', end: '6 comes before 7.' },

      more3: { say: '2 apples. Here comes 1 more!', end: '1 more than 2 is 3.' },
      more6: { say: '5 ducks. Here comes 1 more!', end: '1 more than 5 is 6.' },
      more10: { say: '9 stars. Here comes 1 more!', end: '1 more than 9 is 10.' },
      less3: { say: '4 cars. 1 drives away.', end: '1 less than 4 is 3.' },
      less7: { say: '8 balloons. 1 floats away.', end: '1 less than 8 is 7.' },
      less0: { say: '1 fish. It swims away.', end: '1 less than 1 is 0. No fish!' }
    },

    // ---------------- Level 3: Numbers to 20 ----------------
    3: {
      n11: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 1 more is 11.' },
      n12: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 2 more is 12.' },
      n13: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 3 more is 13.' },
      n14: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 4 more is 14.' },
      n15: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 5 more is 15.' },
      n16: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 6 more is 16.' },
      n17: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 7 more is 17.' },
      n18: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 8 more is 18.' },
      n19: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 9 more is 19.' },
      n20: { say: 'A full ten frame is 10. Tap to count on.', end: '10 and 10 more is 20. Both ten frames are full!' },

      on: { say: 'Count on from 10. Tap to hop.', end: '10 to 20. Each hop is 1 more.' },
      back: { say: 'Now count back from 20.', end: '20 down to 10. Each hop is 1 less.' },
      after: { say: 'Which number comes after 14?', end: '15 comes after 14.' },
      before: { say: 'Which number comes before 20?', end: '19 comes before 20.' },
      gap: { say: 'Which number is hiding?', end: '13! It comes after 12 and before 14.' },
      more17: { say: 'What is 1 more than 16?', end: '1 more than 16 is 17.' },
      less11: { say: 'What is 1 less than 12?', end: '1 less than 12 is 11.' },

      cmore: { say: '6 red counters and 4 blue counters.', end: '6 is more than 4.' },
      cless: { say: '5 red counters and 9 blue counters.', end: '5 is less than 9.' },
      cequal: { say: '7 red counters and 7 blue counters.', end: '7 is equal to 7. They are the same.' },
      cmore15: { say: '12 red counters and 15 blue counters.', end: '15 is more than 12.' },
      cless11: { say: '18 red counters and 11 blue counters.', end: '11 is less than 18.' },
      online: { say: 'Find 8 and 14 on the number line.', end: '14 is further along. 14 is more than 8.' },

      order3: { say: 'Put the numbers in order. Smallest first.', end: '3, 5, 7. From smallest to greatest.' },
      order15: { say: 'Put the numbers in order. Smallest first.', end: '9, 12, 15. From smallest to greatest.' },
      orderdown: { say: 'Now the greatest first.', end: '20, 18, 16. From greatest to smallest.' }
    },

    // ---------------- Level 4: Adding and taking away (within 10) ----------------
    4: {
      pw5: { say: 'The whole is 5. Tap to split it into 2 parts.', end: '3 and 2 make 5.' },
      pw5b: { say: 'The whole is 5 again. Split it another way.', end: '4 and 1 make 5.' },
      pw6: { say: 'The whole is 6. Tap to split it into 2 parts.', end: '4 and 2 make 6.' },
      pw7: { say: 'The whole is 7. Tap to split it into 2 parts.', end: '5 and 2 make 7.' },
      pw8: { say: 'The whole is 8. Tap to split it into 2 parts.', end: '3 and 5 make 8.' },

      add3: { say: '2 ducks and 1 more duck. ' + COUNT_ALL, end: '2 add 1 equals 3.' },
      add5: { say: '3 apples and 2 more apples. ' + COUNT_ALL, end: '3 add 2 equals 5.' },
      signs: { say: 'We can write adding with signs.', each: ['This is the plus sign. It means add.', 'This is the equals sign. It means is the same as.'], end: '3 plus 2 equals 5.' },
      add7: { say: '4 cars and 3 more cars. ' + COUNT_ALL, end: '4 add 3 equals 7.' },
      add9: { say: '5 stars and 4 more stars. ' + COUNT_ALL, end: '5 add 4 equals 9.' },
      add0: { say: '4 fish and 0 more fish. ' + COUNT_ALL, end: '4 add 0 equals 4. Adding zero changes nothing.' },
      counton: { say: '6 add 3. Start at 6 and count on 3.', end: '6 add 3 equals 9.' },
      swap: { say: 'Does the order matter when we add?', facts: ['2 add 5 equals 7.', '5 add 2 equals 7.'], end: 'The answer is the same. You can add in any order.' },

      b9: { say: 'How many more to make 10? Tap to fill the ten frame.', end: '9 and 1 make 10. That is a number bond to 10.' },
      b8: { say: 'How many more to make 10? Tap to fill the ten frame.', end: '8 and 2 make 10.' },
      b7: { say: 'How many more to make 10? Tap to fill the ten frame.', end: '7 and 3 make 10.' },
      b6: { say: 'How many more to make 10? Tap to fill the ten frame.', end: '6 and 4 make 10.' },
      b5: { say: 'How many more to make 10? Tap to fill the ten frame.', end: '5 and 5 make 10.' },
      b10: { say: 'The whole is 10. Here is a tricky way to split it.', end: '10 and 0 make 10.' },

      sub2: { say: '3 balloons. Tap to take away 1.', end: '3 take away 1 leaves 2.' },
      sub3: { say: '5 biscuits. Tap to take away 2.', end: '5 take away 2 leaves 3.' },
      sub6: { say: '6 apples. Tap to take away 4.', end: '6 take away 4 leaves 2.' },
      minus: { say: 'We can write taking away with signs.', each: ['This is the minus sign. It means take away.', 'This is the equals sign. It means is the same as.'], end: '5 minus 2 equals 3.' },
      sub8: { say: '8 stars. Tap to take away 3.', end: '8 take away 3 equals 5.' },
      suball: { say: '4 fish. Tap to take away 4.', end: '4 take away 4 equals 0. Nothing is left.' },
      sub0: { say: '7 cars. Take away 0.', end: '7 take away 0 equals 7. Taking away zero changes nothing.' },
      countback: { say: '9 take away 4. Start at 9 and count back 4.', end: '9 take away 4 equals 5.' },

      fam7: { say: '3, 4 and 7 make a fact family.', facts: ['3 add 4 equals 7.', '4 add 3 equals 7.', '7 take away 3 equals 4.', '7 take away 4 equals 3.'], end: FACTS4 },
      fam8: { say: '2, 6 and 8 make a fact family.', facts: ['2 add 6 equals 8.', '6 add 2 equals 8.', '8 take away 2 equals 6.', '8 take away 6 equals 2.'], end: FACTS4 },
      diff3: { say: '7 red counters and 4 blue counters. How many more red counters?', end: 'The difference between 7 and 4 is 3.' },
      diff9: { say: '9 red counters and 6 blue counters. How many more red counters?', end: 'The difference between 9 and 6 is 3.' },
      missing: { say: 'The whole is 9. A part is 4. What is the missing part?', end: '4 and 5 make 9. The missing part is 5.' }
    },

    // ---------------- Level 5: Tens and ones ----------------
    5: {
      ten: { say: 'Count 10 cubes. Tap each cube.', end: '10 ones make 1 ten.' },
      t30: { say: 'Each stick is 1 ten. Tap to count in tens.', end: '3 tens are 30.' },
      t70: { say: 'Each stick is 1 ten. Tap to count in tens.', end: '7 tens are 70.' },
      intens: { say: 'Hop along in tens.', end: '10 tens are 100.' },

      n12: { say: 'How many tens? How many ones?', tens: '1 ten.', ones: '2 ones.', end: '1 ten and 2 ones make 12.' },
      n25: { say: 'How many tens? How many ones?', tens: '2 tens.', ones: '5 ones.', end: '2 tens and 5 ones make 25.' },
      n34: { say: 'How many tens? How many ones?', tens: '3 tens.', ones: '4 ones.', end: '3 tens and 4 ones make 34.' },
      n47: { say: 'How many tens? How many ones?', tens: '4 tens.', ones: '7 ones.', end: '4 tens and 7 ones make 47.' },
      n60: { say: 'How many tens? How many ones?', tens: '6 tens.', ones: '0 ones.', end: '6 tens and 0 ones make 60.' },
      n99: { say: 'How many tens? How many ones?', tens: '9 tens.', ones: '9 ones.', end: '9 tens and 9 ones make 99.' },

      rows: { say: 'This is a hundred square.', facts: ['Along a row, each number is 1 more.', 'Down a column, each number is 10 more.'], end: 'It shows every number from 1 to 100.' },
      more1: { say: 'Find 23. What is 1 more?', end: '1 more than 23 is 24.' },
      more10: { say: 'Find 23. What is 10 more?', end: '10 more than 23 is 33. It is 1 row down.' },
      less10: { say: 'Find 58. What is 10 less?', end: '10 less than 58 is 48. It is 1 row up.' },
      less1: { say: 'Find 40. What is 1 less?', end: '1 less than 40 is 39.' },

      tensfirst: { say: 'Which is greater, 34 or 27? Look at the tens first.', end: '3 tens are more than 2 tens. 34 is greater than 27.' },
      less: { say: 'Which is greater, 45 or 52? Look at the tens first.', end: '4 tens are fewer than 5 tens. 45 is less than 52.' },
      ones: { say: '63 and 68. The tens are the same, so look at the ones.', end: '3 ones are fewer than 8 ones. 63 is less than 68.' },
      signs: { say: 'These signs compare numbers.', each: ['This sign means is greater than.', 'This sign means is less than.', 'This sign means is equal to.'], end: 'The wide end is always next to the greater number.' },
      digits: { say: '41 and 14 have the same digits. Look at the tens.', end: '4 tens are more than 1 ten. 41 is greater than 14.' },

      make13: { say: '8 add 5. Make 10 first.', mid: '8 and 2 make 10.', end: '10 and 3 more is 13. 8 add 5 equals 13.' },
      make13b: { say: '9 add 4. Make 10 first.', mid: '9 and 1 make 10.', end: '10 and 3 more is 13. 9 add 4 equals 13.' },
      make12: { say: '7 add 5. Make 10 first.', mid: '7 and 3 make 10.', end: '10 and 2 more is 12. 7 add 5 equals 12.' },
      add17: { say: '12 add 5. Add the ones.', end: '2 ones and 5 ones make 7 ones. 12 add 5 equals 17.' },
      back8: { say: '13 take away 5. Go back to 10 first.', mid: '13 take away 3 is 10.', end: '10 take away 2 is 8. 13 take away 5 equals 8.' },
      back8b: { say: '15 take away 7. Go back to 10 first.', mid: '15 take away 5 is 10.', end: '10 take away 2 is 8. 15 take away 7 equals 8.' },
      fam13: { say: '8, 5 and 13 make a fact family.', facts: ['8 add 5 equals 13.', '5 add 8 equals 13.', '13 take away 8 equals 5.', '13 take away 5 equals 8.'], end: FACTS4 },

      double3: { say: 'Double means the same again. Tap to double 3.', end: 'Double 3 is 6.' },
      double5: { say: 'Tap to double 5.', end: 'Double 5 is 10.' },
      double7: { say: 'Tap to double 7.', end: 'Double 7 is 14.' },
      half8: { say: 'Half means 2 equal groups. Tap to share 8.', end: 'Half of 8 is 4.' },
      half10: { say: 'Tap to share 10 into 2 equal groups.', end: 'Half of 10 is 5.' },
      even8: { say: 'Put 8 socks into pairs.', end: 'Every sock has a partner. 8 is an even number.' },
      odd7: { say: 'Put 7 socks into pairs.', end: '1 sock is left over. 7 is an odd number.' },
      twos: { say: 'Count in twos. Tap to hop.', end: 'Counting in twos lands on the even numbers.' }
    },

    // ---------------- Level 6: Times tables ----------------
    6: {
      g3x2: { say: '3 groups. 2 socks in each group. Tap to count.', end: '3 equal groups of 2 make 6.' },
      g2x5: { say: '2 groups. 5 apples in each group. Tap to count.', end: '2 equal groups of 5 make 10.' },
      unequal: { say: 'Are these groups equal? Tap to count.', end: 'No. The groups are different sizes. They are not equal groups.' },
      g4x3: { say: '4 equal groups of 3. Tap to add them up.', end: '3 add 3 add 3 add 3 equals 12.' },
      times: { say: '3 groups of 4. We can write it with a times sign.', end: '3 times 4 equals 12.' },

      a2x3: { say: 'An array has rows and columns. Tap each row.', end: '2 rows of 3 make 6. 2 times 3 equals 6.' },
      a3x5: { say: '3 rows of 5. Tap each row.', end: '3 times 5 equals 15.' },
      turn: { say: '3 rows of 4. Tap each row.', turn: 'Now turn it round. 4 rows of 3.', end: '3 times 4 equals 12. 4 times 3 equals 12. The answer is the same!' },
      turn2: { say: '2 rows of 6. Tap each row.', turn: 'Now turn it round. 6 rows of 2.', end: '2 times 6 equals 12. 6 times 2 equals 12. The answer is the same!' },
      a4x5: { say: '4 rows of 5. Tap each row.', end: '4 times 5 equals 20.' },

      twos: { say: 'Count in twos. Tap to hop.', end: 'These are the answers in the 2 times table.' },
      table2: { say: 'The 2 times table. Tap to build it.', end: 'Every answer in the 2 times table is an even number.' },
      double: { say: '2 times a number is double the number.', end: 'Double 6 is 12. 2 times 6 equals 12.' },
      pairs: { say: '5 pairs of socks. Tap to count in twos.', end: '5 times 2 equals 10.' },

      tens: { say: 'Count in tens. Tap to hop.', end: 'These are the answers in the 10 times table.' },
      table10: { say: 'The 10 times table. Tap to build it.', end: 'Every answer in the 10 times table ends in 0.' },
      rods: { say: '4 tens. Tap to count in tens.', end: '4 times 10 equals 40.' },

      fives: { say: 'Count in fives. Tap to hop.', end: 'These are the answers in the 5 times table.' },
      table5: { say: 'The 5 times table. Tap to build it.', end: 'Every answer in the 5 times table ends in 5 or 0.' },
      a6x5: { say: '6 rows of 5. Tap each row.', end: '6 times 5 equals 30.' },

      threes: { say: 'Count in threes. Tap to hop.', end: 'These are the answers in the 3 times table.' },
      table3: { say: 'The 3 times table. Tap to build it.', end: 'The answers go odd, even, odd, even.' },
      fours: { say: 'Count in fours. Tap to hop.', end: 'These are the answers in the 4 times table.' },
      table4: { say: 'The 4 times table. Tap to build it.', end: '4 times a number is double, then double again.' },

      ones: { say: '4 groups with 1 apple in each group.', end: '4 times 1 equals 4.' },
      onegroup: { say: '1 group of 6 stars.', end: '1 times 6 equals 6. Times 1 changes nothing.' },
      zero: { say: '3 plates with 0 biscuits on each plate.', end: '3 times 0 equals 0. Times does not always make a number bigger!' },

      share6: { say: 'Share 6 biscuits between 2 plates. Tap to share.', end: '6 shared between 2 is 3 each.' },
      share12: { say: 'Share 12 apples between 3 plates. Tap to share.', end: '12 shared between 3 is 4 each.' },
      divide: { say: 'Share 10 stars between 2 plates. Tap to share.', end: '10 shared between 2 is 5 each. 10 divided by 2 equals 5.' },
      grouping: { say: 'Put 12 counters into groups of 4.', end: 'There are 3 groups of 4 in 12. 12 divided by 4 equals 3.' },
      inverse: { say: 'Times and divide go together.', facts: ['3 times 5 equals 15.', '15 divided by 3 equals 5.', '15 divided by 5 equals 3.'], end: 'Dividing undoes times.' }
    },

    // ---------------- Level 7: Fractions ----------------
    7: {
      cut2: { say: 'This is 1 whole. Tap to cut it into 2 equal parts.', end: '2 equal parts. Each part is one half.' },
      half: { say: 'A bar cut into 2 equal parts. Tap to colour 1 part.', end: 'One half is coloured. ' + WRITE },
      nothalf: { say: 'Are these halves?', end: 'No. The parts are not equal, so they are not halves.' },
      ways: { say: 'A square can be cut in half in different ways.', end: 'The 2 parts are equal. Each part is one half.' },
      whole2: { say: 'Tap to colour both halves.', end: '2 halves make 1 whole.' },

      cut4: { say: 'This is 1 whole. Tap to cut it into 4 equal parts.', end: '4 equal parts. Each part is one quarter.' },
      quarter: { say: 'A bar cut into 4 equal parts. Tap to colour 1 part.', end: 'One quarter is coloured. ' + WRITE },
      notquarter: { say: 'Are these quarters?', end: 'No. The parts are not equal, so they are not quarters.' },
      twoq: { say: 'Tap to colour 2 quarters.', end: '2 quarters are the same as one half.' },
      threeq: { say: 'Tap to colour 3 quarters.', end: 'Three quarters are coloured. ' + WRITE },
      whole4: { say: 'Tap to colour all 4 quarters.', end: '4 quarters make 1 whole.' },

      cut3: { say: 'This is 1 whole. Tap to cut it into 3 equal parts.', end: '3 equal parts. Each part is one third.' },
      third: { say: 'A circle cut into 3 equal parts. Tap to colour 1 part.', end: 'One third is coloured. ' + WRITE },
      twothirds: { say: 'Tap to colour 2 thirds.', end: 'Two thirds are coloured. ' + WRITE },
      notthirds: { say: 'Are these thirds?', end: 'No. The parts are not equal, so they are not thirds.' },
      whole3: { say: 'Tap to colour all 3 thirds.', end: '3 thirds make 1 whole.' },

      name: { say: 'A fraction has a top number and a bottom number.', facts: TOP_BOTTOM, end: '1 part out of 4 equal parts. One quarter.' },
      name34: { say: 'Look at this fraction.', facts: TOP_BOTTOM, end: '3 parts out of 4 equal parts. Three quarters.' },
      wall: { say: 'This is a fraction wall. Tap to build it.', rows: ['1 whole.', '2 halves make 1 whole.', '3 thirds make 1 whole.', '4 quarters make 1 whole.'], end: 'The more equal parts, the smaller each part.' },
      bigger: { say: 'Which is bigger, one half or one quarter?', facts: ['One half.', 'One quarter.'], end: 'One half is bigger than one quarter.' },
      bigger3: { say: 'Which is bigger, one third or one quarter?', facts: ['One third.', 'One quarter.'], end: 'One third is bigger than one quarter.' },
      same: { say: 'Look at one half and two quarters.', facts: ['One half.', 'Two quarters.'], end: 'They are the same amount. One half equals two quarters.' },

      half8: { say: 'Find half of 8. Share 8 into 2 equal groups.', end: 'Half of 8 is 4.' },
      half12: { say: 'Find half of 12. Share 12 into 2 equal groups.', end: 'Half of 12 is 6.' },
      quarter8: { say: 'Find one quarter of 8. Share 8 into 4 equal groups.', end: 'One quarter of 8 is 2.' },
      quarter12: { say: 'Find one quarter of 12. Share 12 into 4 equal groups.', end: 'One quarter of 12 is 3.' },
      third9: { say: 'Find one third of 9. Share 9 into 3 equal groups.', end: 'One third of 9 is 3.' },
      threeq12: { say: 'Find three quarters of 12. Share 12 into 4 equal groups.', mid: 'One quarter of 12 is 3.', end: 'Three quarters of 12 is 9.' },

      halfline: { say: 'Fractions live between 0 and 1. Tap to hop in halves.', hops: ['One half.', 'Two halves. That is 1 whole.'], end: 'One half is halfway between 0 and 1.' },
      quarterline: { say: 'Now hop in quarters.', hops: ['One quarter.', 'Two quarters. That is one half.', 'Three quarters.', 'Four quarters. That is 1 whole.'], end: '4 quarters make 1 whole.' },
      thirdline: { say: 'Now hop in thirds.', hops: ['One third.', 'Two thirds.', 'Three thirds. That is 1 whole.'], end: '3 thirds make 1 whole.' }
    }
  };

  window.IK_MATHS = window.IK_MATHS || {};
  window.IK_MATHS.en = {
    PAGES,
    // The parts of each level (shown as headings on the level's page and in the parents' card; never spoken).
    PARTS: {
      1: { same: 'Same and different', size: 'Big and small', shapes: 'Shapes', sort: 'Sorting', more: 'More and fewer', patterns: 'Patterns' },
      2: { to3: '1, 2, 3', to5: '4 and 5', to10: '6 to 10', order: 'Zero and counting in order', onemore: 'One more, one less' },
      3: { to15: '11 to 15', to20: '16 to 20', line20: 'The number line to 20', compare: 'More, less or equal', order: 'Putting numbers in order' },
      4: { parts: 'Parts and wholes', add: 'Adding', bonds: 'Number bonds to 10', takeaway: 'Taking away', families: 'Fact families and difference' },
      5: { tens: 'Counting in tens', tensones: 'Tens and ones', square: 'The hundred square', compare: 'Greater than, less than', to20: 'Adding and taking away to 20', doubles: 'Doubles, halves, odd and even' },
      6: { groups: 'Equal groups', arrays: 'Arrays', x2: 'The 2 times table', x10: 'The 10 times table', x5: 'The 5 times table', x3x4: 'The 3 and 4 times tables', x1x0: 'Times 1 and times 0', share: 'Sharing and grouping' },
      7: { halves: 'Halves', quarters: 'Quarters', thirds: 'Thirds', meaning: 'What a fraction means', amounts: 'Fractions of amounts', line: 'Fractions on a number line' }
    },
    // One row of a times table, as Brainy chants it.
    TABLE: '{a} times {b} is {c}.',
    // The optional checks ("Can you find …?"). {v}, {a}, {b}, {c} are the numbers of the question (js/maths/course.js).
    Q: {
      q_diff: 'Which is different?', q_big: 'Which is big?', q_small: 'Which is small?', q_tall: 'Which is tall?',
      q_circle: 'Which is the circle?', q_square: 'Which is the square?', q_triangle: 'Which is the triangle?', q_rectangle: 'Which is the rectangle?',
      q_withApples: 'Which goes with the apples?', q_withRed: 'Which goes with the red blocks?', q_withCircles: 'Which goes with the circles?',
      q_more: 'Which plate has more?', q_fewer: 'Which plate has fewer?', q_next: 'What comes next?',
      q_find: 'Can you find the number {v}?', q_has: 'Which plate has {v}?', q_frame: 'Which ten frame shows {v}?', q_frames: 'Which ten frames show {v}?',
      q_after: 'Which number comes after {v}?', q_before: 'Which number comes before {v}?',
      q_onemore: 'What is 1 more than {v}?', q_oneless: 'What is 1 less than {v}?',
      q_moreThan: 'Which number is more than {v}?', q_lessThan: 'Which number is less than {v}?',
      q_smallest: 'Which number is the smallest?', q_greatest: 'Which number is the greatest?',
      q_make: 'What do {a} and {b} make?', q_add: 'What is {a} add {b}?', q_bond: 'What goes with {a} to make 10?',
      q_sub: 'What is {a} take away {b}?', q_diffOf: 'What is the difference between {a} and {b}?', q_missing: 'What goes with {a} to make {c}?',
      q_tens: 'What are {v} tens?', q_tensMake100: 'How many tens make 100?', q_tensOnes: 'Which number has {a} tens and {b} ones?',
      q_tenMore: 'What is 10 more than {v}?', q_tenLess: 'What is 10 less than {v}?', q_greaterThan: 'Which number is greater than {v}?',
      q_double: 'What is double {v}?', q_half: 'What is half of {v}?', q_odd: 'Which number is odd?',
      q_groupsOf: 'What do {a} groups of {b} make?', q_equalGroups: 'Which picture shows equal groups?', q_times: 'What is {a} times {b}?',
      q_rowsOf: 'What do {a} rows of {b} make?', q_shared: 'What is {a} shared between {b}?', q_divide: 'What is {a} divided by {b}?',
      q_showsHalf: 'Which shape shows one half?', q_cutHalves: 'Which shape is cut into halves?', q_showsQuarter: 'Which shape shows one quarter?',
      q_showsThreeQ: 'Which shape shows three quarters?', q_showsThird: 'Which shape shows one third?', q_showsTwoThirds: 'Which shape shows two thirds?',
      q_fracSmallest: 'Which fraction is the smallest?', q_fracBiggest: 'Which fraction is the biggest?', q_sameAsHalf: 'Which fraction is the same as one half?',
      q_quarterOf: 'What is one quarter of {v}?', q_thirdOf: 'What is one third of {v}?',
      q_quartersWhole: 'How many quarters make 1 whole?', q_halvesWhole: 'How many halves make 1 whole?', q_thirdsWhole: 'How many thirds make 1 whole?'
    },
    // A tip for home, on the parents' card, for the level the child is on.
    TIPS: {
      1: 'Sort the washing together: socks with socks, big with big. Ask “which is different?” and “who has more?”.',
      2: 'Count real things out loud together: stairs, spoons, toy cars. Touch each thing once as you count, then ask “how many?”.',
      3: 'Count on from 10 with fingers or pasta shapes: “10 and 3 more is…?”. Spot numbers up to 20 on doors and buses.',
      4: 'Take ten small things and a cup. Hide some under the cup and ask how many are hidden: that is number bonds to 10.',
      5: 'Bundle straws or pencils in tens and say “2 tens and 5 ones”. On a hundred square, find 10 more and 10 less.',
      6: 'Say one times table for a few minutes a day. Look for arrays at home: egg boxes, muffin trays, window panes.',
      7: 'Cut toast, fruit or pizza into equal parts and name them: halves, quarters, thirds. Ask “are the parts equal?”.'
    }
  };
})();
