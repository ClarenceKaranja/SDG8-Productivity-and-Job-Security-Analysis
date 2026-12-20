# SDG 8: When workers produce more, do jobs get safer?

An interactive dashboard on output per worker and insecure work. Part of a series with one project for each Sustainable Development Goal.

**Finding.** Usually, but not in Kenya. Kenya's output per worker grew by 47% between 2000 and 2024, yet insecure work rose from 59 to 64 of every 100 workers.

![Two charts. Left: insecure work in Kenya, Viet Nam and the world since 2000, rising in Kenya and falling in Viet Nam. Right: yearly growth in output per worker against the change in insecure work, by country.](results/output_and_insecure_work.png)

## Open the dashboard

Download the project and open `dashboard/index.html` in a browser. It needs no server and no internet connection. You can:

- guess how many African workers are in insecure work, then check
- compare two countries on output and job security
- see where growth came with less secure work
- compare regions

## Problem

SDG 8 asks for growth and for decent work. Growth is often expected to bring safer jobs. This project checks whether that has happened.

## Key findings

- In Kenya, output per worker grew by 47% between 2000 and 2024, while insecure work rose from 59 to 64 of every 100 workers.
- Output per worker grew in 142 of 170 countries. Insecure work rose as well in 20 of those.
- Countries with faster growth usually saw insecure work fall more (rank correlation -0.41).
- In Sub-Saharan Africa, 71 of every 100 workers were in insecure work in 2024, down from 74 in 2000. The world figure was 42.

## Data and ethics

| Series | Code | Original source |
|---|---|---|
| Output (GDP) per person employed, 2021 international dollars | `SL.GDP.PCAP.EM.KD` | World Bank estimates |
| Vulnerable employment, % of all employment | `SL.EMP.VULN.ZS` | International Labour Organization, modelled |

Licence: CC BY 4.0, as stated in the World Bank's record for each series. Download date, web address and checksum for each file are in [`data/sources.json`](data/sources.json).

The data are national and regional figures, with no personal information. Limits to keep in mind:

- Insecure work here is what the International Labour Organization calls vulnerable employment: people who work for themselves with no employees, and unpaid family workers.
- Some people who work for themselves earn well, and some employees have no contract. This measure is a guide, not a full picture of job quality.
- Both series are modelled. In countries with few labour surveys, the figures lean on assumptions, so small changes mean little.
- Average output per worker says nothing about how it is shared.
- Two things moving together does not show that one caused the other. There is no forecast here, because the yearly figures already come from models.

## Methods

1. **Growth.** Total change in output per worker between 2000 and 2024, and the average yearly rate used on the chart.
2. **Change in insecure work.** The 2024 share minus the 2000 share, in percentage points.
3. **Link.** Spearman rank correlation between growth and change in insecure work across 170 countries.
4. **No forecast.** The yearly figures already come from models.

## Reproduce it

Python 3.13.

```
pip install -r requirements.txt
python src/build.py
python src/check.py
```

`build.py` rebuilds every table and the dashboard data from the files in `data/raw`. `check.py` recalculates the published figures with separate code and confirms they match. To refresh the data, run `python src/download_data.py` first; newer files will change the results. [`notebooks/main.ipynb`](notebooks/main.ipynb) walks through the analysis.

## Future improvements

- Add wages and hours worked.
- Use national labour surveys for Kenya to check the modelled figures.

Author: Clarence Karanja
