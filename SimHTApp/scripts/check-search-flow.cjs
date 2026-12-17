// Offline regression checks for SearchContext. This never calls the live API.
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");
const assert = require("node:assert/strict");
const babel = require("@babel/core");

const source = fs.readFileSync(
  path.join(__dirname, "../context/SearchContext.js"),
  "utf8",
);
const code = babel.transformSync(source, {
  configFile: false,
  babelrc: false,
  plugins: [
    ["@babel/plugin-transform-react-jsx", { runtime: "classic" }],
    "@babel/plugin-transform-modules-commonjs",
  ],
}).code;

const states = [];
let hookCursor = 0;
const requests = [];
const notices = [];
const loadingChanges = [];
const authContext = {};
const loadingContext = {};
const authValue = {
  userInfos: { id: "test-user-id" },
  userToken: "test-token",
};
const loadingValue = {
  SetLoading: (value) => loadingChanges.push(value),
};
const searchContext = { Provider: "SearchProvider" };

const React = {
  createContext: () => searchContext,
  createElement: (type, props) => ({ type, props }),
  useContext: (context) =>
    context === authContext
      ? authValue
      : context === loadingContext
        ? loadingValue
        : {},
  useEffect: () => {},
  useState: (initialValue) => {
    const index = hookCursor++;
    if (!(index in states)) states[index] = initialValue;
    return [
      states[index],
      (value) => {
        states[index] =
          typeof value === "function" ? value(states[index]) : value;
      },
    ];
  },
  useRef: (initialValue) => {
    const index = hookCursor++;
    if (!(index in states)) states[index] = { current: initialValue };
    return states[index];
  },
};

const compiled = { exports: {} };
vm.runInNewContext(code, {
  module: compiled,
  exports: compiled.exports,
  console: { log: () => {}, error: () => {} },
  requestAnimationFrame: (callback) => callback(),
  require: (name) => {
    if (name === "react") return React;
    if (name === "axios") {
      return {
        post: (url, body, options) =>
          new Promise((resolve, reject) =>
            requests.push({ url, body, options, resolve, reject }),
          ),
      };
    }
    if (name === "../constants/Config") {
      return {
        BASE_URL: "https://example.invalid",
        SEARCH_SIM_SORT_TYPE: { NORMAL: 0 },
        SEARCH_MY_SIM_SORT_TYPE: { SELLING: 0 },
      };
    }
    if (name === "./AuthContext") return { AuthContext: authContext };
    if (name === "./SetLoadingContext") {
      return { SetLoadingContext: loadingContext };
    }
    if (name === "../utils/showAppMessage") {
      return { showAppMessage: (message) => notices.push(message) };
    }
    return {};
  },
});

const render = () => {
  hookCursor = 0;
  return compiled.exports.SearchProvider({}).props.value;
};
const nextRequest = () => {
  const request = requests.shift();
  assert.ok(request, "expected a request to be made");
  return request;
};
const plain = (value) => JSON.parse(JSON.stringify(value));
const assertSearchRequest = (request, expectedBody) => {
  assert.equal(request.url, "https://example.invalid/api/sim/search-sim");
  assert.equal(request.options.timeout, 15000);
  assert.equal(request.options.headers.Accept, "application/json");
  assert.equal(request.options.headers["Content-Type"], "application/json");
  assert.deepEqual(plain(request.body), expectedBody);
};
const baseBody = (overrides = {}) => ({
  isPaged: true,
  pageIndex: 1,
  pageSize: 50,
  keyword: "",
  networkIds: [],
  simTypeIds: [],
  prefixs: [],
  productTypeIds: [],
  avoidNums: [],
  avoidSixNum: true,
  sortBy: 0,
  priceFrom: 0,
  priceTo: 0,
  userId: "test-user-id",
  ...overrides,
});

(async () => {
  let context = render();
  let task = context.search("8888", null, [2], 9);
  let request = nextRequest();
  assertSearchRequest(
    request,
    baseBody({ keyword: "8888", networkIds: [2], simTypeIds: [9] }),
  );
  request.resolve({ data: [{ id: 1, simNumber: "0912348888" }] });
  assert.equal(await task, true);
  context = render();
  assert.equal(context.searchResult.length, 1);
  assert.equal(context.isSearching, false);
  console.log("PASS search-sim endpoint, request schema, result and loading state");

  task = context.search("timeout", null, null, null);
  request = nextRequest();
  assertSearchRequest(
    request,
    baseBody({ keyword: "timeout", networkIds: [2], simTypeIds: [9] }),
  );
  request.reject({ code: "ECONNABORTED", message: "timeout" });
  assert.equal(await task, false);
  context = render();
  assert.match(context.searchError, /quá thời gian chờ/i);
  assert.equal(context.searchResult.length, 0);
  assert.equal(context.isSearching, false);
  assert.equal(requests.length, 0, "timeout must not trigger a legacy fallback");
  console.log("PASS timeout reports an error without calling the retired endpoint");

  task = context.retrySearch();
  request = nextRequest();
  assertSearchRequest(
    request,
    baseBody({ keyword: "timeout", networkIds: [2], simTypeIds: [9] }),
  );
  request.resolve({ data: [{ id: 2 }] });
  assert.equal(await task, true);
  assert.equal(render().searchError, null);
  console.log("PASS retry repeats the latest search request");

  context = render();
  task = context.search("server-error", null, null, null);
  request = nextRequest();
  assertSearchRequest(
    request,
    baseBody({ keyword: "server-error", networkIds: [2], simTypeIds: [9] }),
  );
  request.reject({ response: { status: 503, data: { message: "Unavailable" } } });
  assert.equal(await task, false);
  assert.match(render().searchError, /HTTP 503/);
  assert.equal(requests.length, 0);
  console.log("PASS server errors expose the HTTP status and do not fallback");

  context = render();
  task = context.search(null, null, [1], null, { resetFilters: true });
  request = nextRequest();
  assertSearchRequest(request, baseBody({ networkIds: [1] }));
  request.resolve({ data: [{ id: 3 }] });
  assert.equal(await task, true);
  context = render();
  assert.deepEqual(plain(context.networkTypes), [1]);

  const staleTask = context.search("stale", null, null, null);
  const staleRequest = nextRequest();
  const latestTask = context.search("latest", null, null, null);
  const latestRequest = nextRequest();
  staleRequest.resolve({ data: [{ id: 30 }] });
  assert.equal(await staleTask, false);
  latestRequest.resolve({ data: [{ id: 31 }] });
  assert.equal(await latestTask, true);
  context = render();
  assert.deepEqual(plain(context.searchResult.map((item) => item.id)), [31]);
  console.log("PASS stale responses cannot replace the latest search results");

  task = context.searchFilter([3], 7, 100000, 500000, [2], [4], ["09"], false, 1);
  request = nextRequest();
  assertSearchRequest(
    request,
    baseBody({
      keyword: "latest",
      networkIds: [3],
      simTypeIds: [7],
      prefixs: ["09"],
      productTypeIds: [2],
      avoidNums: [4],
      avoidSixNum: false,
      sortBy: 1,
      priceFrom: 100000,
      priceTo: 500000,
    }),
  );
  request.resolve({ data: [{ id: 4 }] });
  assert.equal(await task, true);
  console.log("PASS filter request maps current filter fields to search-sim");

  context = render();
  task = context.searchPaging();
  request = nextRequest();
  assertSearchRequest(
    request,
    baseBody({
      pageIndex: 2,
      keyword: "latest",
      networkIds: [3],
      simTypeIds: [7],
      prefixs: ["09"],
      productTypeIds: [2],
      avoidNums: [4],
      avoidSixNum: false,
      sortBy: 1,
      priceFrom: 100000,
      priceTo: 500000,
    }),
  );
  request.resolve({ data: [{ id: 5 }] });
  assert.equal(await task, true);
  context = render();
  assert.deepEqual(plain(context.searchResult.map((item) => item.id)), [4, 5]);

  task = context.searchPaging();
  request = nextRequest();
  assert.equal(request.body.pageIndex, 3);
  request.resolve({ data: [] });
  assert.equal(await task, true);
  context = render();
  assert.equal(context.canLoadMore, false);
  assert.equal(await context.searchPaging(), false);
  assert.equal(requests.length, 0);
  console.log("PASS pagination appends results and stops after the empty page");

  context = render();
  task = context.search("paging-error", null, null, null);
  request = nextRequest();
  request.resolve({ data: [{ id: 6 }] });
  assert.equal(await task, true);
  context = render();
  task = context.searchPaging();
  request = nextRequest();
  request.reject({ code: "ECONNRESET" });
  assert.equal(await task, false);
  context = render();
  assert.equal(context.isPaging, false);
  assert.equal(context.canLoadMore, true);
  assert.match(notices.at(-1), /Không tải được trang tiếp theo/);
  console.log("PASS pagination failures notify the user and allow retry");

  context = render();
  task = context.search("empty", null, null, null);
  request = nextRequest();
  request.resolve({ data: [] });
  assert.equal(await task, true);
  context = render();
  assert.equal(context.searchError, null);
  assert.deepEqual(plain(context.searchResult), []);

  task = context.search("malformed", null, null, null);
  request = nextRequest();
  request.resolve({ data: { message: "Unexpected response" } });
  assert.equal(await task, false);
  context = render();
  assert.ok(context.searchError);
  assert.match(context.searchError, /Không tải được dữ liệu SIM/);
  console.log("PASS empty results differ from malformed responses");

  context = render();
  const ownerTask = context.getSimOwnerDetails("0763513168");
  request = nextRequest();
  assert.equal(request.url, "https://example.invalid/api/sim/search-owner-of-sim");
  assert.deepEqual(plain(request.body), {
    simNumber: "0763513168",
    userId: "test-user-id",
  });
  assert.equal(request.options.timeout, 15000);
  assert.equal(request.options.headers.Authorization, "Bearer test-token");
  request.resolve({ data: [{ ownerName: "Nhà mạng A", retailPrice: 1098000 }] });
  assert.deepEqual(
    plain(await ownerTask),
    [{ ownerName: "Nhà mạng A", retailPrice: 1098000 }],
  );
  console.log("PASS owner details use the current endpoint and authenticated request");

  const agentTask = context.getAgentSimList("agent-1", 3);
  request = nextRequest();
  assert.equal(request.url, "https://example.invalid/api/sim/search-sim-of-agent");
  assert.deepEqual(plain(request.body), {
    isPaged: true,
    pageIndex: 3,
    pageSize: 50,
    keyword: "",
    userId: "agent-1",
    simOnAppStatus: 0,
    sortBy: 0,
  });
  assert.equal(request.options.headers.Authorization, "Bearer test-token");
  request.resolve({ data: [{ id: 10 }] });
  assert.deepEqual(plain(await agentTask), [{ id: 10 }]);
  console.log("PASS agent SIM list uses search-sim-of-agent contract");

  assert.ok(loadingChanges.includes(true));
  assert.ok(loadingChanges.includes(false));
  assert.equal(notices.length, 1, "only the failed page request shows a notice");
  assert.match(notices[0], /Không tải được trang tiếp theo/);
  console.log("All SearchContext regression checks passed (offline mock only).");
})().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
