// A goal function with mocked plugin data. The mock replaces the oura plugin's
// activity_summary export and its output is validated against the export's
// outputSchema.

function mockSteps(t, steps) {
  t.mockData("oura", "activity_summary", {
    output: { steps: steps, active_calories: 0, distance: 0 },
  });
}

test("goal_met_when_steps_exceed_target", (t) => {
  mockSteps(t, 6000);

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });

  const result = goal.evaluate();
  t.equal(result.goal.status, "Passed");
  t.equal(result.goal.result, true);
  t.equal(goal.name(), "Walk 5000 steps");
});

test("goal_not_met_below_target", (t) => {
  mockSteps(t, 100);

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });

  t.equal(goal.evaluate().goal.status, "Failed");
});

test("creates_the_oura_data_source", (t) => {
  mockSteps(t, 0);

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });
  const ds = goal.dataSources().activity_summary;

  t.equal(ds.pluginId, "github.com/digital-carrot-app/plugins:oura");
  t.equal(ds.functionId, "activity_summary");
  t.equal(ds.name, "Oura Health Data");
});

test("data_source_error_marks_goal_as_error", (t) => {
  t.mockData("oura", "activity_summary", { error: "token expired" });

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });
  const result = goal.evaluate();

  // A data source failure stops the expression, so the result carries errors
  // instead of a goal status.
  t.equal(result.goal, undefined);
  t.equal(result.messageErrors.errors.length, 1);
});

test("no_data_yet", (t) => {
  t.mockData("oura", "activity_summary", { noData: true });

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });
  const result = goal.evaluate();

  // Before any data exists the data source has no output, so the goal cannot
  // evaluate and reports an error. There is no distinct MissingData status in
  // the engine today; the devkit unit test pins this behaviour.
  t.equal(result.goal, undefined);
  t.equal(result.messageErrors.errors.length, 1);
});

test("re_evaluates_after_new_data", (t) => {
  mockSteps(t, 100);

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });
  t.equal(goal.evaluate().goal.status, "Failed");

  t.mockData("oura", "activity_summary", {
    output: { steps: 9000, active_calories: 0, distance: 0 },
  });
  t.equal(goal.evaluate().goal.status, "Passed");
});

test("progress_badge_reports_steps", (t) => {
  mockSteps(t, 2500);

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });
  const result = goal.evaluate();

  t.equal(result.progress.badge.percentage.numerator, 2500);
  t.equal(result.progress.badge.percentage.denominator, 5000);
});

test("widgets_render", (t) => {
  mockSteps(t, 4200);

  const goal = t.createFunction("oura.steps", { params: { steps: 5000 } });
  goal.evaluate();

  t.matchSnapshot("ui_widgets", goal.widgets());
});
