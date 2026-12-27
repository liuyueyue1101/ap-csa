/* Workshop: the trap list, one scene for each unit */
(function (A) {
  'use strict';
  const R = String.raw, T = (q, items, why) => ({ sort: ['true', 'trap'], q, items: items.map(([t, trap, w]) => [t, trap ? 1 : 0, w]), why });
  A.lesson('w-traps', {
    topic: 'Review', title: 'The trap list', mins: 60, half: 5,
    goal: 'Recognize the most common wrong ideas in physics within seconds, and know the one sentence that answers each of them.',
    art: { table: [['Sounds right', 'Is it?'], ['No motion, so no force.', '?'], ['Twice as fast, so twice the energy.', '?'], ['The normal force is the weight.', '?'], ['It sank, so nothing pushes it up.', '?']] },
    scenes: [
      { b: [
        'Wrong options on the exam are built from wrong ideas that sound right. The same ones come back every year.\n\nHere are six sentences for each unit. Some are true, some are traps. Decide fast. If you fall into a trap, **say the correct sentence aloud**.',
        { think: 'Why is it worth an hour to look at mistakes?', a: 'Because you recognize a trap that you have seen before. And because a trap that you never fall into again is worth a point in both sections.' }],
        n: 'Write down each sentence that was wrong the first time. These are the personal traps for the card at the end.' },
      { h: 'Unit 1: motion', b: [
        T('True or trap?', [
          ['At the highest point of its flight, a ball thrown straight up has zero acceleration.', 1, 'Its **velocity** is zero for an instant. The acceleration is 10 m/s² downward all the time.'],
          ['An object with a negative acceleration can speed up.', 0, 'If the velocity is negative, too, the speed increases.'],
          ['A stone thrown horizontally and a stone dropped from the same height reach level ground at the same time.', 0, 'The vertical motion is the same.'],
          ['On level ground, twice the launch speed at the same angle means twice the range.', 1, 'Four times: twice the time in the air and twice the horizontal velocity.'],
          ['If two position–time graphs cross, both objects have the same velocity at that moment.', 1, 'They have the same **position**. The velocity is the slope.'],
          ['The average velocity can be zero even though the object was moving the whole time.', 0, 'A round trip has zero displacement.']],
        'Three things that are easily mixed up: position, velocity, acceleration. Always ask which one the sentence is about.') ] },
      { h: 'Unit 2: forces', b: [
        T('True or trap?', [
          ['The normal force on an object is always equal to its weight.', 1, 'Only on a horizontal surface, with no vertical acceleration and no other vertical forces.'],
          ['A truck hits a small car. Both exert forces of equal magnitude on each other.', 0, 'Third law. The car has the greater **acceleration**, because it has less mass.'],
          ['The normal force from the table is the third-law partner of the weight of the book.', 1, 'Both act on the book. The partner of the weight is the pull of the book on the Earth.'],
          ['An object that moves to the right can have a net force to the left.', 0, 'It slows down.'],
          [R`The friction force on a box at rest is always $\mu_s F_N$.`, 1, 'This is the **maximum**. Static friction is only as large as needed.'],
          ['At constant speed on a circle, the net force is not zero.', 0, 'The direction of the velocity changes. The net force points to the center.']],
        'For each force, name the object that exerts it and the object that it acts on.') ] },
      { h: 'Unit 3: energy', b: [
        T('True or trap?', [
          ['Twice the speed means twice the kinetic energy.', 1, 'Four times. The speed is squared.'],
          ['A force perpendicular to the velocity does no work.', 0, 'So the string of a swing and the normal force of a track do no work.'],
          [R`The change in kinetic energy is $\frac12m(v_f - v_i)^2$.`, 1, R`$\frac12mv_f^2 - \frac12mv_i^2$. First square, then subtract.`],
          ['A spring that is compressed twice as far stores four times the energy.', 0, R`$U_s = \frac12k(\Delta x)^2$`],
          ['Kinetic friction can never increase the kinetic energy of an object.', 1, 'A box that is put on a moving belt speeds up because of friction.'],
          ['A slow elevator and a fast elevator do the same work on the same load, for the same height at constant speed.', 0, 'The fast one needs more **power**.']],
        'Before you write “energy is conserved,” ask: Which objects belong to the system? Does friction or a hand do work?') ] },
      { h: 'Unit 4: momentum', b: [
        T('True or trap?', [
          ['If the total momentum is conserved, the kinetic energy is conserved, too.', 1, 'Only in elastic collisions. When objects stick together, kinetic energy is always lost.'],
          ['A ball that hits a wall and bounces back gets a larger impulse than an identical ball that hits it at the same speed and stops.', 0, 'Its momentum changes from $+mv$ to nearly $-mv$.'],
          ['An airbag decreases the change in momentum.', 1, 'The change is the same. It takes longer, so the average **force** is smaller.'],
          ['In a collision, the light cart gets the larger impulse.', 1, 'Equal and opposite impulses. The light cart gets the larger **change in velocity**.'],
          ['After an explosion, both parts can move even though the total momentum is zero.', 0, 'The momenta are opposite and cancel.'],
          ['The center of mass of a system keeps its velocity if no net external force acts.', 0]],
        'Momentum has a sign. Write it down before you add.') ] },
      { h: 'Unit 5: torque', b: [
        T('True or trap?', [
          ['The greatest force always exerts the greatest torque.', 1, 'Distance and angle matter, too. A huge force at the axis exerts no torque at all.'],
          ['All points of a turning wheel have the same angular speed.', 0, 'But the outer points have a greater linear speed.'],
          ['A wheel can turn at constant angular velocity without a net torque.', 0, 'The first law for rotation.'],
          ['An object in rotational equilibrium must be at rest.', 1, 'It can turn at constant angular velocity.'],
          ['The string pulls with the same force on both sides of a pulley that has mass and speeds up.', 1, 'Then there would be no net torque on the pulley. The two tensions are different.'],
          ['With the same mass and radius, a hoop has a greater rotational inertia than a solid disk.', 0, 'All its mass is far from the axis.']],
        'For each torque: force, distance from the axis, angle between them. And choose the axis where an unknown force acts.') ] },
      { h: 'Unit 6: rotating systems', b: [
        T('True or trap?', [
          ['A skater who pulls in the arms spins faster, and the kinetic energy stays the same.', 1, 'The angular momentum stays the same. The kinetic energy increases, because the skater does work.'],
          ['A hoop and a solid disk roll without slipping down the same ramp from rest. The disk is faster at the bottom.', 0, 'The hoop needs a larger share of the energy for turning.'],
          ['Static friction takes energy from a ball that rolls without slipping.', 1, 'The point of contact does not slide, so static friction does no work.'],
          ['An object that moves along a straight line can have angular momentum about a point.', 0, R`$L = rmv\sin\theta$, about every point that is not on the line.`],
          ['If the net external torque is zero, the angular velocity cannot change.', 1, 'The angular **momentum** cannot change. If $I$ decreases, $\\omega$ increases.'],
          ['When a wheel rolls without slipping, the point that touches the ground is at rest for an instant.', 0, 'Relative to the ground, it does not slide. That is why any friction there is **static** friction.']],
        R`Rolling: two kinetic energies, and $v = r\omega$ only without slipping.`) ] },
      { h: 'Unit 7: oscillations', b: [
        T('True or trap?', [
          ['If you pull a block on a spring back twice as far, one oscillation takes twice as long.', 1, 'The period does not depend on the amplitude. The path is longer, but the block is faster.'],
          ['At the end points, the speed is zero and the acceleration is greatest.', 0, 'There the spring is stretched or compressed the most.'],
          ['A pendulum with a heavier ball swings faster.', 1, R`$T = 2\pi\sqrt{\ell/g}$ has no mass in it.`],
          ['On the Moon, a block on a horizontal spring oscillates with the same period as on Earth.', 0, R`$T = 2\pi\sqrt{m/k}$ has no $g$ in it. The period of a pendulum would be longer.`],
          ['At the equilibrium position, no net force acts, so the block stops there.', 1, 'It is fastest there and moves on.'],
          ['With twice the amplitude, the total energy is four times as large.', 0, R`$E = \frac12kA^2$`]],
        'Period: only $m$ and $k$, or only $\\ell$ and $g$.') ] },
      { h: 'Unit 8: fluids', b: [
        T('True or trap?', [
          ['A wide tank and a narrow tank are filled with water to the same height. The pressure at the bottom is the same.', 0, 'The pressure depends only on depth and density, not on the shape.'],
          ['A steel block that lies on the bottom of a pool still feels a buoyant force.', 0, 'It is only smaller than the weight.'],
          ['The deeper a stone sinks, the greater the buoyant force on it.', 1, 'Once it is completely under water, the displaced volume stays the same.'],
          ['The buoyant force on a floating boat equals the weight of the boat.', 0, 'It is at rest, so the forces balance.'],
          ['In a narrow part of a level pipe, the fluid moves faster, so the pressure there is higher.', 1, 'Faster, but the pressure is **lower**. The pressure difference is what speeds the fluid up.'],
          ['A hole twice as far below the surface lets the water out twice as fast.', 1, R`$v = \sqrt{2gh}$: only $\sqrt2$ times as fast.`]],
        'Density is not pressure, and pressure is not force. Check the units.') ] },
      { h: 'Traps on paper', b: [
        'Every year, the chief reader of the exam writes a report about the answers to the free-response questions. Points are lost for the same small reasons again and again.',
        { table: [['Not like this', 'But like this'], ['“because of the formula”', 'name the formula, the quantity, and its place in the formula'], ['$g$ as the name of a force', '$F_g$ or $mg$'], ['$F_{cent}$ in a free-body diagram', 'the real forces: tension, gravity, normal force'], ['$(4D)^2 = 4D^2$', '$(4D)^2 = 16D^2$'], ['slope from two data points', 'slope from two points on the line'], ['an axis without a unit', 'quantity **and** unit, equal steps'], ['a final expression with your own $v$ or $F_N$', 'only the letters that were given'], ['“It increases.”', '“The **tension** increases, because …”']] },
        { key: 'Now your own card: open your list of mistakes on the practice page. Which three traps have caught you more than once? Write them down, each with its correct sentence.' }] }
    ],
    sum: ['Zero velocity does not mean zero acceleration. Zero net force does not mean no motion.', 'Squares: twice the speed means four times the energy, twice the stretch means four times the energy.', 'Equal forces, equal impulses, but different accelerations.', 'Conserved momentum does not mean conserved kinetic energy. Constant angular momentum does not mean constant angular velocity.', 'The period of simple harmonic motion does not depend on the amplitude. The buoyant force on a submerged object does not depend on the depth.', 'My own three traps are on the card.'],
    recap: ['What is wrong with “the normal force is the weight”?', 'Why does an airbag help, although the change in momentum is the same?', 'A skater pulls in the arms. What stays the same, and what does not?', 'What are your three traps, and what is the correct sentence for each of them?'],
    home: 'Put the card with your three traps on your desk. Read it before every mock exam.'
  });
})(window.APCSA);
