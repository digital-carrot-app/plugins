/// <reference path="./hints.d.ts" />

// Every function called from Go receives one input object.
//
// The function name (example_function) must match the key that we defined in
// data_plugin.exports.
//
// input.config.plugin corresponds to the schema we defined in my_config_schema.
//
// input.config.local corresponds to the schema we defined in example_params.
//
// input.imports holds the capabilities declared in the manifest's imports.
//
// This function MUST output an object that is valid according to its
// output_schema, in this case, that would be the "example_out" schema.

/** @type {ExampleFunctions["example_function"]} */
function example_function(input) {
  // We can use the http client declared in imports to make REST calls to
  // example.com. Note that the plugin can ONLY make API calls to the url
  // provided in the manifest.
  //
  // input.imports.my_http_client.get("/")

  return {
    multiplied:
      input.config.plugin.plugin_number * input.config.local.function_number,
  };
}
