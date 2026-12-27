/* U1, laboratory question: launch speed from the height and the distance */
APCSA.frq('f1', {
  type: 3, title: 'The toy launcher', about: 'Find a launch speed without a stopwatch', topics: ['1.5', '1.3'],
  b: [
    String.raw`A spring-loaded toy launcher fires a small ball horizontally with the same unknown launch speed $v_0$ each time. The launcher can be clamped to a stand at different heights above a level floor. A group of students has a meterstick, tape, and sheets of carbon paper that mark the spot where the ball lands. The students do not have a timer or a camera.`,
    { fig: { w: 60, h: 34, alt: 'A launcher on a stand shoots a ball horizontally to the right from height h. The ball lands on carbon paper at the horizontal distance x.', d: [['gr', 2, 7, 58, 7], ['ln', 8, 7, 8, 27, { w: 4 }], ['bx', 4, 26, 10, 4, '', { f: 'b' }], ['ci', 15.6, 28, 1.3, '', { f: 'o' }], ['ar', 18, 28, 27, 28, '$v_0$', { c: 'v' }], ['pa', [[15.6, 28], [20, 27.4], [26, 25.2], [32, 21.4], [38, 16.1], [43, 10.4], [45.5, 7.2]], { s: 1, d: 1, c: 'h' }], ['bx', 41, 7, 10, .8, '', { f: 'k' }], ['tx', 59, 11.5, 'carbon paper'], ['dim', 15.6, 7, 15.6, 26.2, '$h$'], ['dim', 15.6, 2.6, 45.5, 2.6, '$x$', { t: 1 }]] } }
  ],
  parts: [
    { p: 'A (i)', q: String.raw`The students want to vary one quantity and use a linear graph to determine $v_0$. Indicate the quantities that the students should measure.`,
      r: [String.raw`Names **both** measurements: the height $h$ of the launch point above the floor and the horizontal distance $x$ from the launch point to the landing spot.`],
      s: [String.raw`They clamp the launcher to the stand and measure the height $h$ of the launch point above the floor. They launch the ball and measure the horizontal distance $x$ from the point on the floor directly below the launch point to the mark on the carbon paper. They repeat this for at least five different heights.`] },
    { p: 'A (ii)', q: 'Briefly describe a method to reduce the experimental uncertainty in the measurements.',
      r: [String.raw`Describes a method that reduces the uncertainty, for example several launches from each height and the average of the distances, or measurements at several different heights. (“Measure carefully” is not enough.)`],
      s: [String.raw`From each height, they launch the ball five times and use the average of the five distances $x$.`] },
    { p: 'B (i)', q: 'Indicate which quantities the students could graph on the horizontal and vertical axes to obtain a linear graph that can be used to determine $v_0$. Clearly state which quantity is graphed on each axis.',
      r: [String.raw`Names two quantities that really give a straight line, such as $h$ on the horizontal axis and $x^2$ on the vertical axis. (Also right: $\sqrt h$ and $x$, extra constant factors as in $\frac{2h}{g}$ and $x^2$, or the same quantities with the axes switched.)`],
      s: [String.raw`Horizontal axis: $h$. Vertical axis: $x^2$.`] },
    { p: 'B (ii)', q: String.raw`Briefly describe how $v_0$ is related to a feature of the graph from part B (i). Your answer may include an equation.`,
      r: [String.raw`States how the **slope** is related to $v_0$. For $x^2$ versus $h$, the slope is $\frac{2v_0^2}{g}$. For $x$ versus $\sqrt h$, it is $v_0\sqrt{\frac2g}$.`],
      s: [String.raw`During the time $t$, the ball falls a distance $h = \frac12 gt^2$ and moves a horizontal distance $x = v_0t$. With $t^2 = \frac{2h}{g}$, this gives $$x^2 = v_0^2t^2 = \frac{2v_0^2}{g}\,h$$ The slope is $\frac{2v_0^2}{g}$, so $v_0 = \sqrt{\frac{g\cdot\text{slope}}{2}}$.`] },
    { p: 'C (i)', q: [String.raw`In a different experiment, the students place a second launcher on the floor and tilt it so that it launches the ball at an angle $\theta$ above the horizontal. The ball lands at the same height from which it was launched, at a horizontal distance $R$ from the launch point. The launch speed $v_0$ of the second launcher is the same for all angles. The table shows the measured values of $\theta$ and $R$.`, { table: [[String.raw`Angle $\theta$ (degrees)`, String.raw`Distance $R$ (m)`], ['10', '0.32'], ['15', '0.45'], ['20', '0.60'], ['30', '0.78'], ['40', '0.92']] }, String.raw`The students correctly determine that the relationship between $R$ and $\theta$ is given by $$R = \frac{v_0^2}{g}\sin(2\theta)$$ The students create a graph with $R$ on the vertical axis. Label the horizontal axis with a measured or calculated quantity that yields a linear graph. Include units, as appropriate.`],
      r: [String.raw`Labels the horizontal axis with $\sin(2\theta)$, which has no unit, or with $\sin(2\theta)$ times a constant (then with its unit).`],
      s: [String.raw`Horizontal axis: $\sin(2\theta)$. It has no unit.`, { table: [[String.raw`$\theta$ (degrees)`, String.raw`$\sin(2\theta)$`, String.raw`$R$ (m)`], ['10', '0.34', '0.32'], ['15', '0.50', '0.45'], ['20', '0.64', '0.60'], ['30', '0.87', '0.78'], ['40', '0.98', '0.92']] }],
      paper: { gx: [0, 1.2, .2, ''], xt: [], gy: [0, 1, .2, '$R$ (m)'], sub: 2, w: 380, h: 300, alt: 'Empty grid. The vertical axis is R in meters from 0 to 1.0.' } },
    { p: 'C (ii)', on: 1, q: 'On the grid, create the graph. Label the horizontal axis with a numerical scale, and plot the five data points.',
      r: ['The horizontal axis has a numerical scale with equal steps, and the points are spread over at least half of it.', 'All five points are plotted correctly for this scale and for the quantity from part C (i), within about a quarter of a box.'],
      s: [{ fig: { gx: [0, 1.2, .2, '$\\sin(2\\theta)$'], gy: [0, 1, .2, '$R$ (m)'], sub: 2, w: 380, h: 300, l: [[[[0, -.002], [1.08, .995]], { c: 'v' }]], pt: [[.342, .32], [.5, .45], [.643, .6], [.866, .78], [.985, .92]] } }] },
    { p: 'C (iii)', on: 1, q: 'Draw a best-fit line for the data.',
      r: ['Draws one straight line that follows the trend of the points, with about as many points above it as below it. The line does not connect the points one by one.'],
      s: ['The line runs close to all five points. See the graph above.'] },
    { p: 'D', q: String.raw`Use your best-fit line to calculate an experimental value for the launch speed $v_0$ of the second launcher.`,
      r: [String.raw`Takes the slope from two points **on the line** and connects it with $v_0$. For $R$ versus $\sin(2\theta)$: slope $= \frac{v_0^2}{g}$.`, String.raw`Gets a value between 2.9 m/s and 3.2 m/s, with the unit.`],
      s: [String.raw`Two points on the line are $(0.20,\ 0.18\ \text{m})$ and $(1.00,\ 0.92\ \text{m})$. $$\text{slope} = \frac{0.92\ \text{m} - 0.18\ \text{m}}{1.00 - 0.20} = 0.93\ \text{m}$$ $$v_0 = \sqrt{g\cdot\text{slope}} = \sqrt{(10\ \text{m/s}^2)(0.93\ \text{m})} = 3.0\ \text{m/s}$$`],
      x: { lo: 2.9, hi: 3.2, unit: 'm/s', v: A => Math.sqrt(A.fitLine([[10, .32], [15, .45], [20, .60], [30, .78], [40, .92]].map(([t, R]) => [Math.sin(2 * t * Math.PI / 180), R]))[0] * 10) } }
  ],
  slips: [String.raw`Graphing $x$ versus $h$ in part B. These points lie on a curve, because $x$ is proportional to $\sqrt h$.`, String.raw`Leaving the calculator in radian mode in part C: $\sin(20^\circ)$ is 0.34.`, 'Choosing a scale that squeezes all points into one corner, or steps that are not equal.', 'Taking the slope from two data points instead of two points on the line.', String.raw`Stopping at the slope. The question asks for $v_0$.`]
});
