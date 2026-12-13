// The location plugin reads location records from the app through the location
// capability. Records are added directly, so no OS permission is needed.

const HOUR = 60 * 60 * 1000;
const MIN = 60 * 1000;

function setup(t) {
  t.configurePlugin("location", {});
  t.addLocation("my_location", { name: "Gym", lat: 40.0, lng: -105.0, radius: 100 });
}

test("time_in_location_across_visits", (t) => {
  setup(t);
  const now = Date.now();
  t.addLocationRecord("my_location", "enter", now - 3 * HOUR);
  t.addLocationRecord("my_location", "exit", now - 1 * HOUR);

  const ds = t.createDataSource("location", "location", { location: "my_location" });

  let out = ds.run();
  t.equal(out.is_in_location, false);
  t.equal(out.time_in_location, 120);
  t.equal(out.enter_events, 1);
  t.equal(out.exit_events, 1);
  t.ok(out.time_outside_location > 0);

  t.addLocationRecord("my_location", "enter", now - 30 * MIN);
  out = ds.run();
  t.equal(out.is_in_location, true);
  t.equal(out.time_in_location, 150);

  t.addLocationRecord("my_location", "exit", now - 15 * MIN);
  out = ds.run();
  t.equal(out.is_in_location, false);
  t.equal(out.time_in_location, 135);
});

test("instance_name_uses_location_name", (t) => {
  setup(t);

  const ds = t.createDataSource("location", "location", { location: "my_location" });

  t.equal(ds.state().name, "Time spent in Gym");
});
