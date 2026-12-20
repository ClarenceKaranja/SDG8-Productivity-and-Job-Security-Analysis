"""Turn the raw World Bank files into the results tables and the dashboard data.

Run from anywhere:  python src/build.py
"""
import pandas as pd

import worldbank as wb

OUTPUT, INSECURE = "SL.GDP.PCAP.EM.KD", "SL.EMP.VULN.ZS"
FIRST, LAST = 2000, 2024


def changes(output, insecure, people):
    """Growth in output per worker and change in insecure work for countries with all four figures."""
    table = pd.DataFrame({"country": people["name"], "output_then": output[FIRST], "output": output[LAST],
                          "insecure_then": insecure[FIRST], "insecure": insecure[LAST]}).reindex(people.index).dropna()
    ratio = table["output"] / table["output_then"]
    table["growth"] = 100 * (ratio - 1)
    table["yearly"] = 100 * (ratio ** (1 / (LAST - FIRST)) - 1)
    table["change"] = table["insecure"] - table["insecure_then"]
    return table


def main():
    """Build everything."""
    output, insecure = wb.load(OUTPUT).loc[:, FIRST:], wb.load(INSECURE).loc[:, FIRST:]
    people = wb.countries(INSECURE)
    table = changes(output, insecure, people)
    grew = table[table["growth"] > 0]
    kenya = table.loc["KEN"]
    head = {
        "first": FIRST, "last": LAST, "countries": len(table), "grew": len(grew), "grew_worse": int((grew["change"] > 0).sum()),
        "link": round(float(table["growth"].corr(table["change"], method="spearman")), 2),
        "kenya_growth": round(kenya["growth"]), "kenya_then": round(kenya["insecure_then"]), "kenya_now": round(kenya["insecure"]),
        "africa_then": round(insecure.loc["SSF", FIRST]), "africa": round(insecure.loc["SSF", LAST]), "world": round(insecure.loc["WLD", LAST]),
    }
    wb.write_table("changes", table.round(2).rename_axis("code").reset_index())
    wb.publish(8, head, {"output": output, "insecure": insecure}, people, changes={c: [round(r["yearly"], 2), round(r["change"], 1), round(r["growth"])] for c, r in table.iterrows()})
    return table


if __name__ == "__main__":
    main()
