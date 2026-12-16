// A rule function. Rules return a timestamp, or false when they aren't active.

function mockTracker(t, totalMinutes, currentTask) {
  const started = new Date(Date.now() - 5 * 60 * 1000).toISOString();
  t.mockData("manual_goal", "time_tracker", {
    output: {
      time_per_task: { Unblock: totalMinutes },
      total_time: totalMinutes,
      average_time: totalMinutes,
      last_started: started,
      current_task: currentTask,
    },
  });
}

test("active_while_time_remains", (t) => {
  mockTracker(t, 10, "Unblock");

  const rule = t.createFunction("manual_goal.time_allowance", { params: { minutes: 60 } });
  const result = rule.evaluate();

  // A timestamp rule only sets deactivate_at.
  t.equal(result.rule.isActive, true);
  t.equal(result.rule.activateAt, null);
  t.ok(Date.parse(result.rule.deactivateAt) > Date.now(), "should stay active for a while");
  t.deepEqual(result.hooks, []);
});

test("inactive_when_the_timer_is_stopped", (t) => {
  mockTracker(t, 10, "");

  const rule = t.createFunction("manual_goal.time_allowance", { params: { minutes: 60 } });
  const result = rule.evaluate();

  t.equal(result.rule.isActive, false);
});

test("inactive_when_the_time_is_used_up", (t) => {
  mockTracker(t, 70, "Unblock");

  const rule = t.createFunction("manual_goal.time_allowance", { params: { minutes: 60 } });
  const result = rule.evaluate();

  t.equal(result.rule.isActive, false);
});

test("creates_the_time_tracker_data_source", (t) => {
  mockTracker(t, 0, "");

  const rule = t.createFunction("manual_goal.time_allowance", { params: { minutes: 60 } });
  const ds = rule.dataSources().time_tracker;

  t.equal(ds.pluginId, "manual_goal");
  t.equal(ds.functionId, "time_tracker");
  t.equal(ds.name, "Track time on Unblock distractions");
  t.equal(rule.name(), "60 minutes of access per day");
});

test("control_widget_renders_with_linked_data", (t) => {
  mockTracker(t, 10, "");

  const rule = t.createFunction("manual_goal.time_allowance", { params: { minutes: 60 } });
  rule.evaluate();

  const widgets = rule.widgets();
  t.deepEqual(widgets.controlWidget.messageErrors.errors, []);
  t.matchSnapshot("control_widget", widgets.controlWidget);
});
