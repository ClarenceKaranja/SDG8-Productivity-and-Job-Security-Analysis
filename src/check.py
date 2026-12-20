"""Check the published figures against the raw files, without using build.py.

Run:  python src/check.py
"""
import sys

from checklib import claims, expect, finish, headline, opening, points_match, read


def ranks(values):
    """Average ranks, so ties share a rank."""
    order = sorted(values)
    return [order.index(v) + (order.count(v) + 1) / 2 for v in values]


def link(pairs):
    """Spearman rank correlation of [(x, y), ...]."""
    a, b = (ranks([p[i] for p in pairs]) for i in (0, 1))
    ma, mb = sum(a) / len(a), sum(b) / len(b)
    top = sum((x - ma) * (y - mb) for x, y in zip(a, b))
    return top / (sum((x - ma) ** 2 for x in a) * sum((y - mb) ** 2 for y in b)) ** 0.5


def main():
    """Run every check."""
    head, data = opening()
    output, insecure = ({c: {y: v for y, v in line.items() if y >= 2000} for c, line in read(code).items()} for code in ("SL.GDP.PCAP.EM.KD", "SL.EMP.VULN.ZS"))
    points_match(data, {"output": (output, 1), "insecure": (insecure, 1)})
    both = [c for c in data["countries"] if all(y in t.get(c, {}) for t in (output, insecure) for y in (2000, 2024))]
    growth = {c: 100 * (output[c][2024] / output[c][2000] - 1) for c in both}
    change = {c: insecure[c][2024] - insecure[c][2000] for c in both}
    same = all(abs(data["changes"][c][1] - change[c]) < 0.0501 and abs(((1 + data["changes"][c][0] / 100) ** 24 - 1) * 100 - growth[c]) < 0.2 + abs(growth[c]) * 0.02 for c in both)
    expect(set(data["changes"]) == set(both) and same, "changes on the chart match the raw files")
    grew = [c for c in both if growth[c] > 0]
    rho = link([(growth[c], change[c]) for c in both])
    expect(rho < -0.2 and "KEN" in grew and change["KEN"] > 0, "growth usually goes with safer work, and Kenya is an exception")
    headline(head, {
        "first": 2000, "last": 2024, "countries": len(both), "grew": len(grew), "grew_worse": sum(change[c] > 0 for c in grew), "link": rho,
        "kenya_growth": growth["KEN"], "kenya_then": insecure["KEN"][2000], "kenya_now": insecure["KEN"][2024],
        "africa_then": insecure["SSF"][2000], "africa": insecure["SSF"][2024], "world": insecure["WLD"][2024],
    }, dict.fromkeys(("kenya_growth", "kenya_then", "kenya_now", "africa_then", "africa", "world"), 0.5001) | {"link": 0.0051})
    claims(f"Kenya's output per worker grew by {head['kenya_growth']}% between 2000 and 2024, yet insecure work rose from {head['kenya_then']} to {head['kenya_now']} of every 100 workers.")
    return finish()


if __name__ == "__main__":
    sys.exit(main())
