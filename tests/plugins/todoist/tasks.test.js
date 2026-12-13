// The todoist plugin fetches tasks over HTTP with an OAuth token. HTTP is
// replayed from cassettes, so the test needs no credentials and never touches
// the network.
//
// Re-record with:
//   dc-dev test --record --credentials ~/todoist.credentials.yaml --run plugins/todoist

function setup(t, cassette) {
  t.useCassette(cassette);
  t.requireCredentials("todoist");
  t.configurePlugin("todoist", {
    // Replay only needs a token that is never sent anywhere; recordings store
    // the Authorization header redacted.
    login: { access_token: "replay-token", token_type: "Bearer" },
  });
}

test("counts_finished_and_pending_tasks", (t) => {
  setup(t, "cassettes/tasks_all.yaml");

  const out = t.createDataSource("todoist", "tasks", { query: "all" }).run();

  t.equal(out.all_tasks_count, 3);
  t.equal(out.finished_tasks_count, 1);
  t.equal(out.pending_tasks_count, 2);
});

test("empty_query_requests_all_tasks", (t) => {
  setup(t, "cassettes/tasks_all.yaml");

  t.createDataSource("todoist", "tasks", {}).run();

  const request = t.http.requests()[0];
  t.equal(request.method, "GET");
  t.ok(request.url.endsWith("/api/v1/tasks/filter?query=all"), request.url);
  t.ok(request.headers.Authorization, "the OAuth token should be attached");
});

test("escapes_hash_and_ampersand_in_filters", (t) => {
  setup(t, "cassettes/tasks_filtered.yaml");

  t.createDataSource("todoist", "tasks", { query: "#Work & today" }).run();

  t.ok(t.http.requests()[0].url.endsWith("query=%23Work %26 today"), t.http.requests()[0].url);
});

test("task_fields_are_returned", (t) => {
  setup(t, "cassettes/tasks_all.yaml");

  const out = t.createDataSource("todoist", "tasks", { query: "all" }).run();

  t.equal(out.tasks.length, 3);
  const finished = out.tasks.find((task) => task.checked);
  t.ok(finished, "one task should be finished");
  t.equal(finished.content, "Review the plan");
});

test("expired_token_surfaces_as_data_source_error", (t) => {
  setup(t, "cassettes/unauthorized.yaml");

  const ds = t.createDataSource("todoist", "tasks", { query: "all" });

  t.throws(() => ds.run(), /API error|401/i);
  t.equal(ds.errors().length, 1);
});

test("instance_name_uses_the_filter", (t) => {
  setup(t, "cassettes/tasks_all.yaml");

  const ds = t.createDataSource("todoist", "tasks", { query: "all" });

  t.equal(ds.state().name, "Tasks matching filter: all");
});
