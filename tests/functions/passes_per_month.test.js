// A passes function. Expectations are computed from the real clock because the
// harness has no injectable clock yet.

const MONTHS = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const thisMonth = MONTHS[new Date().getMonth()];

// Passes functions are evaluated as linked functions of a goal, not on their
// own. The goal below never passes, but the passes function still runs.
function goalWithPasses(t, numPasses) {
  t.mockData("oura", "activity_summary", {
    output: { steps: 0, active_calories: 0, distance: 0 },
  });

  const passes = t.createFunction("passes_per_month", { params: { num_passes: numPasses } });
  const goal = t.createFunction("oura.steps", { params: { steps: 5000 }, passes: [passes.id] });

  // Linked results are keyed by the linked instance's ID.
  return goal.evaluate().linkedFunctions[passes.id];
}

test("earns_one_pass_per_configured_slot", (t) => {
  const earned = goalWithPasses(t, 3).passes.earnedPass;

  t.deepEqual(Object.keys(earned).sort(), [
    "0_pass_for_" + thisMonth,
    "1_pass_for_" + thisMonth,
    "2_pass_for_" + thisMonth,
  ]);
  t.equal(earned["0_pass_for_" + thisMonth].earnedBy, "Monthly pass for " + thisMonth);
});

test("no_passes_earns_nothing", (t) => {
  t.deepEqual(goalWithPasses(t, 0).passes.earnedPass, {});
});

test("instance_name_uses_the_number_of_passes", (t) => {
  const passes = t.createFunction("passes_per_month", { params: { num_passes: 2 } });

  t.equal(passes.name(), "2 passes per month");
});

const editCases = {
  same_count_is_allowed: { from: 3, to: 3, want: "allow" },
  fewer_passes_warns: { from: 3, to: 2, want: "warn" },
  more_passes_needs_challenge: { from: 3, to: 4, want: "challenge" },
};

for (const [name, c] of Object.entries(editCases)) {
  test(name, (t) => {
    const passes = t.createFunction("passes_per_month", { params: { num_passes: c.from } });

    t.equal(passes.checkEdit({ num_passes: c.to }), c.want);
  });
}
