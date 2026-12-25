APCSA.frq('m2q3', {
  exam: 1, type: 3, title: 'Deliveries',
  b: ['The `Delivery` class stores information about one delivery of a pizza service.', { code: `public class Delivery {
    /** Returns the name of the driver */
    public String getDriver() { /* implementation not shown */ }

    /** Returns the number of minutes the delivery took */
    public int getMinutes() { /* implementation not shown */ }
}` }, 'The `DeliveryLog` class keeps all deliveries and the names of all drivers.', { code: `public class DeliveryLog {
    private ArrayList<Delivery> deliveries;
    private ArrayList<String> drivers;

    /**
     * Returns the name of the driver with the lowest average delivery
     * time, as described below
     * Preconditions: drivers contains at least one name and no name twice.
     *                Every driver in drivers has at least one delivery.
     *                The lists contain no null elements.
     * Postcondition: deliveries and drivers are unchanged.
     */
    public String fastestDriver() { /* to be implemented */ }
}` }, 'Write the `DeliveryLog` method `fastestDriver`. For each driver in `drivers`, the average is the sum of the minutes of all their deliveries divided by the number of their deliveries, as a decimal number. The method returns the name of the driver with the lowest average. If there is a tie, the driver who comes first in `drivers` is returned.\n\nFor example, suppose `drivers` contains `["Mia", "Tom", "Zoe"]` and `deliveries` contains the following.', { table: [['Driver', 'Tom', 'Mia', 'Zoe', 'Tom', 'Mia', 'Tom'], ['Minutes', '20', '25', '22', '24', '18', '21']] }, 'The averages are 21.5 for Mia, about 21.67 for Tom, and 22.0 for Zoe. The method should return `"Mia"`.'],
  pre: `public class Delivery {
    private String driver;
    private int minutes;
    public Delivery(String d, int m) { driver = new String(d); minutes = m; }
    public String getDriver() { return driver; }
    public int getMinutes() { return minutes; }
}
public class DeliveryLog {
    private ArrayList<Delivery> deliveries;
    private ArrayList<String> drivers;
    public DeliveryLog(String names, String d, int[] m) { drivers = new ArrayList<String>(); deliveries = new ArrayList<Delivery>(); for (String s : names.split(" ")) { drivers.add(s); } String[] w = d.split(" "); for (int i = 0; i < w.length; i++) { deliveries.add(new Delivery(w[i], m[i])); } }
/*CODE*/
}`,
  start: `public String fastestDriver()
{

}`,
  sol: `public String fastestDriver() {
    String fastest = "";
    double best = -1;
    for (String name : drivers) {
        int sum = 0;
        int count = 0;
        for (Delivery d : deliveries) {
            if (d.getDriver().equals(name)) {
                sum += d.getMinutes();
                count++;
            }
        }
        double average = (double) sum / count;
        if (best < 0 || average < best) {
            best = average;
            fastest = name;
        }
    }
    return fastest;
}`,
  tests: [['example from the text', 'System.out.println(new DeliveryLog("Mia Tom Zoe", "Tom Mia Zoe Tom Mia Tom", new int[] {20, 25, 22, 24, 18, 21}).fastestDriver());'], ['decimals decide', 'System.out.println(new DeliveryLog("Mia Tom", "Mia Mia Tom", new int[] {20, 21, 20}).fastestDriver());'], ['last driver is fastest', 'System.out.println(new DeliveryLog("A B C", "A B C C", new int[] {30, 25, 10, 12}).fastestDriver());'], ['one driver', 'System.out.println(new DeliveryLog("A", "A A", new int[] {300, 500}).fastestDriver());'], ['fastest in the middle', 'System.out.println(new DeliveryLog("A B C", "A B C", new int[] {30, 20, 24}).fastestDriver());'], ['tie', 'System.out.println(new DeliveryLog("A B", "B A", new int[] {15, 15}).fastestDriver());'], ['called twice', 'DeliveryLog d = new DeliveryLog("A B C", "A B C C", new int[] {30, 25, 10, 12}); d.fastestDriver(); System.out.println(d.fastestDriver());']],
  rubric: [{ t: '**1.** Visits all drivers and, for each, all deliveries', by: ['last driver is fastest'] }, { t: '**2.** Compares the driver of a delivery with the name, using `equals` or `compareTo`, not `==`', by: ['last driver is fastest'] }, { t: '**3.** Adds minutes and counts deliveries, starting at 0 for each driver', by: ['example from the text'] }, { t: '**4.** Computes the average as a decimal number', by: ['decimals decide'] }, { t: '**5.** Finds the lowest average, the first one in a tie, and returns the **name** (algorithm)' }],
  slips: ['`sum / count` with two `int` values cuts off the decimals.', '`(double) (sum / count)` casts too late.', 'Declaring `sum` and `count` outside the outer loop.', 'Starting the minimum at 0 or at 100.'],
  wrong: [['integer division', `public String fastestDriver() {
    String fastest = drivers.get(0);
    double best = 1000000;
    for (String name : drivers) {
        int sum = 0;
        int count = 0;
        for (Delivery d : deliveries) {
            if (d.getDriver().equals(name)) {
                sum += d.getMinutes();
                count++;
            }
        }
        double average = sum / count;
        if (average <= best) {
            best = average;
            fastest = name;
        }
    }
    return fastest;
}`], ['empties the list', `public String fastestDriver() {
    String fastest = "";
    double best = -1;
    for (String name : drivers) {
        double sum = 0;
        int count = 0;
        for (int i = deliveries.size() - 1; i >= 0; i--) {
            if (deliveries.get(i).getDriver().equals(name)) {
                sum += deliveries.remove(i).getMinutes();
                count++;
            }
        }
        if (best < 0 || sum / count < best) {
            best = sum / count;
            fastest = name;
        }
    }
    return fastest;
}`]]
});
