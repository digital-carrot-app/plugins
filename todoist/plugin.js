function pad2(n) {
  return n < 10 ? "0" + n : "" + n;
}

function toRfc3339(date) {
  return (
    date.getUTCFullYear() +
    "-" +
    pad2(date.getUTCMonth() + 1) +
    "-" +
    pad2(date.getUTCDate()) +
    "T" +
    pad2(date.getUTCHours()) +
    ":" +
    pad2(date.getUTCMinutes()) +
    ":" +
    pad2(date.getUTCSeconds()) +
    "Z"
  );
}

// The range covering the current local day. Todoist's completed tasks endpoint
// takes UTC timestamps and treats "until" as exclusive, so the end is midnight
// of tomorrow.
function todayRange() {
  var now = new Date();
  var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return { since: toRfc3339(start), until: toRfc3339(end) };
}

// go can't handle # (and maybe &) in query params, so we need to replace them
// with the appropriate code.
function encodeFilter(query) {
  if (query == undefined) {
    return "";
  }
  return query.replaceAll("#", "%23").replaceAll("&", "%26");
}

// Returns the ids of the tasks that were completed today. If a filter is
// given, only the completed tasks matching that filter are returned.
function completedToday(query) {
  var range = todayRange();
  var url =
    "/api/v1/tasks/completed/by_completion_date?since=" +
    range.since +
    "&until=" +
    range.until;
  // "all" is the same as not passing a filter at all.
  if (query != undefined && query != "" && query != "all") {
    url = url + "&filter_query=" + encodeFilter(query);
  }
  var base_url = url;

  var done_tasks = new Set();
  while (true) {
    var res = http.get(url);
    if (res.statusCode != 200) {
      throw new Error("Unable to fetch completed tasks from Todoist.");
    }
    for (const t of res.body.json.items) {
      done_tasks.add(t.id);
    }
    if (res.body.json.next_cursor == undefined) {
      break;
    } else {
      // Build the url from the base, otherwise every page would append another
      // cursor to the previous one.
      url = base_url + "&cursor=" + res.body.json.next_cursor;
    }
  }
  return done_tasks;
}

function tasks(config, params) {
  http.setOauth(auth.auth(config.login));
  var url = "/api/v1/tasks/filter?query=";
  if (params.query != "" && params.query != undefined) {
    url = url + encodeFilter(params.query);
  } else {
    url = url + "all";
  }
  var res = http.get(url);
  var outTasks = Array();

  var count = 0;
  var pending = 0;

  var all_tasks = new Set();
  var cache = cached_tasks.get()
  if (cache != undefined){
    all_tasks = new Set(cache.task_ids);
  }

  var current_tasks = new Set();

  var base_url = url;
  while (true) {
    if (res.statusCode == 200) {
      var items = res.body.json.results;
      for (const t of items) {
        all_tasks.add(t.id);
        current_tasks.add(t.id);
        outTasks.push({
          added_at: t.added_at,
          checked: t.checked,
          completed_at: t.completed_at,
          content: t.content,
          due: t.due,
          id: t.id,
          labels: t.labels,
          note_count: t.note_count,
          priority: t.priority,
          updated_at: t.updated_at,
        });
        count += 1;
        if (!t.checked) {
          pending += 1;
        }
      }
    } else {
      throw new Error("API error");
    }
    if (res.body.json.next_cursor == undefined) {
      break;
    } else {
      res = http.get(base_url + "&cursor=" + res.body.json.next_cursor);
    }
  }

  cached_tasks.save({ task_ids: Array.from(all_tasks) })

  var done_tasks = completedToday(params.query);

  // The filter never returns completed tasks, so a task was deferred if we've
  // seen it today but it is no longer in the filter and it wasn't completed.
  var deferred = 0;
  for (const id of all_tasks) {
    if (!current_tasks.has(id) && !done_tasks.has(id)) {
      deferred += 1;
    }
  }

  return {
    all_tasks_count: count + done_tasks.size,
    // done_tasks only contains tasks that were completed today and match the
    // current filter.
    finished_tasks_count: done_tasks.size,
    deferred_task_count: deferred,
    pending_tasks_count: pending,
    tasks: outTasks,
  };
}
