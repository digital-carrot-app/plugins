// Skip-day functions return whether today is a rest day. They are linked to a
// goal, which reports Skipped when a rest day applies.

test("skips_the_goal_on_a_configured_day", (t) => {
  t.mockData("oura", "activity_summary", {
    output: { steps: 0, active_calories: 0, distance: 0 },
  });

  const today = new Date().getDay();
  const skip = t.createFunction("skip_day_weekly", { params: { dayOfWeek: [today] } });
  const goal = t.createFunction("oura.steps", { params: { steps: 5000 }, skipDays: [skip.id] });

  const result = goal.evaluate();

  // Skip-day instances are only evaluated as linked functions of a goal.
  t.equal(result.linkedFunctions[skip.id].skipDay.skipToday, true);
  t.equal(result.goal.status, "Skipped");
  t.ok(result.goal.skipReasons.includes("Day of week"));
});

test("does_not_skip_other_days", (t) => {
  t.mockData("oura", "activity_summary", {
    output: { steps: 0, active_calories: 0, distance: 0 },
  });

  const tomorrow = (new Date().getDay() + 1) % 7;
  const skip = t.createFunction("skip_day_weekly", { params: { dayOfWeek: [tomorrow] } });
  const goal = t.createFunction("oura.steps", { params: { steps: 5000 }, skipDays: [skip.id] });

  const result = goal.evaluate();

  t.equal(result.linkedFunctions[skip.id].skipDay.skipToday, false);
  t.equal(result.goal.status, "Failed");
});

test("instance_name_lists_the_days", (t) => {
  const skip = t.createFunction("skip_day_weekly", { params: { dayOfWeek: [1, 6] } });

  t.equal(skip.name(), "Rest days: Monday, Saturday");
});
