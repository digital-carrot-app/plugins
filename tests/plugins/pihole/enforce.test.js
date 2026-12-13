// The pihole plugin is an enforcement plugin: it posts blocked domains to a
// local Pi-hole. Every request is replayed from a cassette.
//
// Re-record with:
//   dc-dev test --record --credentials ~/pihole.credentials.yaml --run plugins/pihole

function configure(t, cassette) {
  t.useCassette(cassette);
  t.requireCredentials("pihole");
  t.configurePlugin("pihole", {
    url: "http://pi.hole",
    password: "replay-password",
    group_name: "digital_carrot",
  });
}

// An unmet goal keeps the block list active.
function unmetGoal(t) {
  t.mockData("oura", "activity_summary", {
    output: { steps: 0, active_calories: 0, distance: 0 },
  });

  return t.createFunction("oura.steps", { params: { steps: 5000 } });
}

test("blocks_configured_domains_while_goal_unmet", (t) => {
  configure(t, "cassettes/block_reddit.yaml");

  t.createBlock({
    name: "Social media",
    carrots: { pihole: { wildcard: ["reddit.com"] } },
    goals: [unmetGoal(t)],
  });

  t.evaluate();

  t.deepEqual(t.pluginErrors("pihole"), []);

  const added = t.http.requests().filter(
    (r) => r.method === "POST" && r.url.includes("/api/domains/deny/regex")
  );
  t.equal(added.length, 1, "the domain should be added exactly once");
  t.equal(added[0].json.domain, "(\\.|^)reddit\\.com$");
});

test("bad_password_is_reported", (t) => {
  // The save function authenticates successfully, then enforcement rejects the
  // password (the second auth recording).
  configure(t, "cassettes/bad_password.yaml");

  t.evaluate();

  const errors = t.pluginErrors("pihole");
  t.ok(errors.length >= 1, "the enforcement failure should be reported");
  t.ok(/authenticate/i.test(errors[0].message), errors[0].message);
});

test("enforcement_errors_are_reported", (t) => {
  configure(t, "cassettes/upstream_failure.yaml");

  t.createBlock({ name: "Anything", carrots: { pihole: { wildcard: ["x.com"] } } });

  t.evaluate();

  const errors = t.pluginErrors("pihole");
  t.equal(errors.length, 1);
  t.ok(/upstream failure/i.test(errors[0].message), errors[0].message);
});
