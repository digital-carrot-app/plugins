// Passes functions receive the goal's result and progress, so they are tested
// by linking them to a goal.

function goalWithPass(t, steps, mockedSteps) {
  t.mockData("oura", "activity_summary", {
    output: { steps: mockedSteps, active_calories: 0, distance: 0 },
  });

  const pass = t.createFunction("pass_for_double", {});
  const goal = t.createFunction("oura.steps", { params: { steps: steps }, passes: [pass.id] });

  return { result: goal.evaluate(), passId: pass.id };
}

test("earns_a_pass_for_doubling_the_goal", (t) => {
  const { result, passId } = goalWithPass(t, 100, 250);

  const pass = result.linkedFunctions[passId];
  t.deepEqual(Object.keys(pass.passes.earnedPass), ["2x-goal-multiplier"]);
  t.ok(/double/i.test(pass.passes.earnedPass["2x-goal-multiplier"].earnedBy));
});

test("no_pass_without_doubling_the_goal", (t) => {
  const { result, passId } = goalWithPass(t, 100, 150);

  t.deepEqual(result.linkedFunctions[passId].passes.earnedPass, {});
});

test("no_pass_when_the_goal_failed", (t) => {
  const { result, passId } = goalWithPass(t, 100, 0);

  t.deepEqual(result.linkedFunctions[passId].passes.earnedPass, {});
});

test("pass_function_name", (t) => {
  const pass = t.createFunction("pass_for_double", {});

  t.equal(pass.name(), "Earn a pass for doubling your goal");
});
