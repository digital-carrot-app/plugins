// Type declarations for the dc-dev test API. Drop this file into a tests/
// directory (dc-dev init-repo writes it) so editors autocomplete `t`.

declare interface DcDevResult {
  goal?: { status: string; result: boolean; earnedPasses?: Record<string, unknown>; skipReasons?: string[] };
  rule?: { isActive: boolean; activateAt?: string; deactivateAt?: string };
  skipDay?: { skipToday: boolean; skipReason?: string };
  passes?: { earnedPasses: Record<string, unknown> };
  messageErrors?: { errors: { message: string }[] };
  hooks?: unknown[];
  progress?: unknown;
}

declare interface DcDevFunction {
  readonly id: string;
  /** Evaluate the app and return this instance's result. */
  evaluate(): DcDevResult;
  /** The whole serialized instance. */
  state(): Record<string, unknown>;
  /** The instance's name. */
  name(): string;
  /** Data sources keyed by the requiredData key. */
  dataSources(): Record<
    string,
    { id: string; pluginId: string; functionId: string; params: Record<string, unknown>; name: string }
  >;
  /** Update the instance's params. */
  edit(params: Record<string, unknown>): void;
  /** Dry-run an edit in commitment mode and return allow, warn or challenge. */
  checkEdit(params: Record<string, unknown>): "allow" | "warn" | "challenge";
  /** Hooks emitted by the last evaluation. */
  hooks(): unknown[];
  /** Compiled uiConfig widgets. */
  widgets(): Record<string, unknown>;
  /** Run an expression in the app's environment. */
  analyze(expression: string): unknown;
  delete(): void;
}

declare interface DcDevDataSource {
  readonly id: string;
  /** Run the data source and return its schema-validated output. */
  run(): Record<string, unknown>;
  /** The data source's errors from the last evaluation. */
  errors(): { message: string }[];
  /** The whole serialized data source. */
  state(): Record<string, unknown>;
}

declare interface DcDevFunctionOptions {
  params?: Record<string, unknown>;
  name?: string;
  description?: string;
  linkedData?: Record<string, { custom: { variablePath: string[]; unit?: string; name?: string } }>;
  passes?: string[];
  skipDays?: string[];
  createdFrom?: { group: string; option?: string };
}

declare interface DcDevMockSpec {
  output?: Record<string, unknown>;
  error?: string;
  noData?: boolean;
  match?: Record<string, unknown>;
}

declare interface DcDevRequest {
  method: string;
  url: string;
  headers: Record<string, string>;
  body: string;
  json?: unknown;
  status: number;
}

declare interface DcDevTest {
  equal(actual: unknown, expected: unknown, message?: string): void;
  notEqual(actual: unknown, unexpected: unknown, message?: string): void;
  deepEqual(actual: unknown, expected: unknown, message?: string): void;
  ok(value: unknown, message?: string): void;
  notOk(value: unknown, message?: string): void;
  throws(fn: () => void, pattern?: RegExp, message?: string): void;
  fail(message?: string): void;
  skip(message?: string): void;
  matchSnapshot(name: string, value: unknown): void;
  fixture(path: string): unknown;

  mockData(pluginId: string, exportName: string, spec: DcDevMockSpec): void;
  mockApi(pluginId: string, apiName: string, spec: DcDevMockSpec): void;
  useCassette(path: string): void;
  configurePlugin(pluginId: string, config: Record<string, unknown>): void;
  requireCredentials(pluginId: string): boolean;
  setPreferences(preferences: { imperial?: boolean }): void;
  addLocation(id: string, options: { name: string; lat: number; lng: number; radius: number }): void;
  addLocationRecord(id: string, event: "enter" | "exit", time: Date | number): void;
  setPlatform(platform: "ios" | "android" | "macos" | "windows" | "linux"): void;

  createFunction(functionId: string, options?: DcDevFunctionOptions): DcDevFunction;
  createDataSource(pluginId: string, exportName: string, params?: Record<string, unknown>): DcDevDataSource;
  createBlock(options: {
    name: string;
    carrots?: Record<string, Record<string, unknown>>;
    goals?: DcDevFunction[];
  }): { id: string };

  evaluate(): void;
  pluginErrors(pluginId: string): { message: string }[];
  callApi(
    pluginId: string,
    apiName: string,
    args: Record<string, unknown>,
    options?: { dataSource?: DcDevDataSource }
  ): { response: Record<string, unknown>; actions: unknown[]; messageErrors?: { errors: { message: string }[] } };
  renderWidget(options: {
    dataSource?: DcDevDataSource;
    plugin?: string;
    widget: string;
    state?: Record<string, unknown>;
    props?: Record<string, unknown>;
  }): unknown;

  readonly http: { requests(): DcDevRequest[] };
}

declare function test(name: string, fn: (t: DcDevTest) => void): void;
declare namespace test {
  function skip(name: string, fn?: (t: DcDevTest) => void): void;
}
declare function beforeEach(fn: (t: DcDevTest) => void): void;
declare function afterEach(fn: (t: DcDevTest) => void): void;
