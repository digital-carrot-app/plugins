/// <reference path="./hints.d.ts" />

// TypeScript's DOM lib already declares a global `location`. Install this
// export dynamically so the two can coexist without a duplicate identifier.
/** @type {LocationFunctions["location"]} */
function location_export(input) {
  var data = input.imports.geofence.query(input.config.local.location, {});

  var enter = 0;
  var exit = 0;
  var lastEnter = "";
  var lastExit = "";

  for (const e of data.records) {
    if (e.type == "exit") {
      exit++;
      lastExit = e.time;
    }
    if (e.type == "enter") {
      enter++;
      lastEnter = e.time;
    }
  }

  return {
    is_in_location: data.isInLocationNow,
    time_in_location: data.secondsInLocation / 60,
    time_outside_location: data.secondsOutOfLocation / 60,
    exit_events: exit,
    enter_events: enter,
    last_exit_time: lastExit,
    last_enter_time: lastEnter,
  };
}

globalThis["location"] = /** @type {any} */ (location_export);
