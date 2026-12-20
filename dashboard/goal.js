/* SDG 8 dashboard. Every figure shown comes from data.js, which src/build.py writes. */
(function () {
  "use strict";
  const { el, lineChart, scatter, bars, countryList, at, guess, SHAPES, dates } = window.SDGKit;
  const D = window.SDG_DATA, H = D.head;
  const $ = (id) => document.getElementById(id);
  const pct = (v) => `${v.toFixed(1)}%`, dollars = (v) => `$${Math.round(v).toLocaleString("en-GB")}`;
  const moved = (v) => (Math.abs(v) < 0.05 ? "did not change" : `${v > 0 ? "rose" : "fell"} by ${Math.abs(v).toFixed(1)} points`);
  const names = Object.fromEntries(Object.entries(D.regions).map(([k, r]) => [k, r.name]));

  guess({ shape: SHAPES.person[0], size: SHAPES.person[1], columns: 20, truth: H.africa, near: 4,
    reveal: [`It is about ${H.africa} of every 100.`, `Worldwide it is about ${H.world}.`] });

  /* Two countries */
  const first = $("first"), second = $("second");
  for (const s of [first, second]) countryList(s, D.countries, names, (id) => id in D.changes);
  let money, safe;
  function draw() {
    const ids = [...new Set([first.value, second.value])];
    $("says").replaceChildren(...ids.map((id) => { const [, change, growth] = D.changes[id];
      return el("span", {}, el("b", {}, D.countries[id].name), `: output per worker ${growth < 0 ? "fell" : "grew"} by ${Math.abs(growth)}% between ${H.first} and ${H.last}, and insecure work ${moved(change)}.`); }));
    const series = (key) => ids.map((id, i) => ({ name: D.countries[id].name, colour: i ? "var(--c2)" : "var(--c1)", values: D.countries[id].s[key] }));
    const label = ids.map((id) => D.countries[id].name).join(" and "), to = 2025;
    const a = { series: series("output"), from: H.first, to, rest: H.last, height: 290, format: dollars, tick: (t) => (t >= 1000 ? `$${t / 1000}k` : `$${t}`), max: Math.max(...series("output").flatMap((s) => s.values.map((v) => v[1]))), label: `Output per worker since ${H.first}: ${label}.` };
    const b = { series: series("insecure"), from: H.first, to, rest: H.last, height: 290, format: pct, tick: (t) => `${t}%`, max: 100, label: `Share of workers in insecure work since ${H.first}: ${label}.` };
    if (money) { money.update(a); safe.update(b); } else { money = lineChart($("output"), a); safe = lineChart($("insecure"), b); }
  }
  first.value = "KEN"; second.value = "VNM";
  first.addEventListener("change", draw); second.addEventListener("change", draw); draw();

  /* Growth against change in insecure work */
  const dots = Object.entries(D.changes).map(([id, [x, y, growth]]) => ({ id, name: D.countries[id].name, x, y, growth, colour: x > 0 && y > 0 ? "var(--c4)" : "var(--c1)" }));
  const country = $("country"), span = (k, s) => [Math.floor(Math.min(...dots.map((p) => p[k])) / s) * s, Math.ceil(Math.max(...dots.map((p) => p[k])) / s) * s];
  countryList(country, D.countries, names, (id) => id in D.changes);
  const x = span("x", 1), y = span("y", 10), steps = (a, s) => { const out = []; for (let v = a[0]; v <= a[1]; v += s) out.push(v); return out; };
  const signed = (t, unit) => `${t > 0 ? "+" : t < 0 ? "−" : ""}${Math.abs(t)}${unit}`;
  const plot = scatter($("scatter"), { points: dots, chosen: "KEN", x, y, xTicks: steps(x, 1), xTicksSmall: steps(x, 2), yTicks: steps(y, 10), xTick: (t) => signed(t, "%"), yTick: (t) => signed(t, ""), line: [[x[0], 0], [x[1], 0]],
    xName: "Growth in output per worker a year (up: more insecure work)", key: [["Output grew and insecure work rose", "var(--c4)"], ["Other countries", "var(--c1)"]],
    describe: (p) => `output per worker ${p.growth < 0 ? "fell" : "grew"} by ${Math.abs(p.growth)}% in all, and insecure work ${moved(p.y)}.`,
    columns: [["Country", (p) => p.name], ["Growth in output per worker a year", (p) => pct(p.x)], ["Change in insecure work, points", (p) => p.y.toFixed(1)]],
    label: `Growth in output per worker and change in insecure work between ${H.first} and ${H.last}, by country.`, onPick: (id) => { country.value = id; plot.update({ chosen: id }); } });
  country.value = "KEN"; country.addEventListener("change", () => plot.update({ chosen: country.value }));

  bars($("regions"), { max: 100, rows: Object.entries(D.regions).sort((a, b) => at(b[1].s.insecure, H.last) - at(a[1].s.insecure, H.last)).map(([id, r]) => ({ name: r.name, strong: id === "SSF",
    values: [[H.first, "var(--c2)"], [H.last, "var(--c1)"]].map(([year, colour]) => { const v = at(r.s.insecure, year); return { value: v, text: `${v.toFixed(1)} in ${year}`, colour }; }) })) });

  $("dates").textContent = dates(D.sources);
})();
