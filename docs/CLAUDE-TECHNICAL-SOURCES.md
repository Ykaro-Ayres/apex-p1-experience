# Technical sources

Every figure shown in APEX is tagged in the interface as **Official figure**, **Secondary reference**, **Simulated** or **Assumption**. This file lists the sources behind them. It mirrors `src/data/sources.ts`, which is what the site renders.

McLaren's own 2012–2015 press pages are no longer online at their original addresses. Where possible, figures are cited from the manufacturer's press releases as republished by news outlets ("manufacturer, reproduced"). Wikipedia is used only as a clearly labelled secondary reference.

| ID | Source | Publisher | Date | Kind | Used for |
| --- | --- | --- | --- | --- | --- |
| `mcl-powertrain-2013` | [McLaren Automotive announces powertrain for the McLaren P1](https://prnewswire.com/news-releases/mclaren-automotive-announces-powertrain-for-the-mclaren-p1-192043171.html) | McLaren Automotive via PR Newswire | 2013-02-20 | Manufacturer | IPAS, DRS, E-mode range above 10 km, 916 PS / 900 Nm combined |
| `mcl-performance-2013` | [Performance figures for the McLaren P1 confirmed](https://www.automotiveworld.com/?p=201544) | McLaren Automotive, reproduced by Automotive World | 2013-10-22 | Manufacturer, reproduced | 0–100 km/h 2.8 s, 0–200 km/h 6.8 s, 0–300 km/h 16.5 s, 400 m in 9.8 s at 245 km/h, 350 km/h limited |
| `mcl-press-pack-2013` | [McLaren P1 press pack (Geneva 2013)](https://www.pistonheads.com/news/general-pistonheads/mclaren-p1-press-pack/29409) | McLaren Automotive, reproduced by PistonHeads | 2013-03 | Manufacturer, reproduced | 375-unit limit, Race mode lowers the car 50 mm, 11 km NEDC electric range, dry-sump lubrication |
| `mcl-release-supercars` | [2013 McLaren P1](https://www.supercars.net/blog/2013-mclaren-p1) | Supercars.net (McLaren release text) | 2013 | Manufacturer, reproduced | V8 737 PS at 7,500 rpm and 720 Nm from 4,000 rpm; e-motor 260 Nm from standstill; off-throttle energy recovery; engine restarts to charge an empty battery |
| `autoexpress-engine` | [McLaren P1: Engine details](https://www.autoexpress.co.uk/mclaren/p1/62803/mclaren-p1-engine-details) | Auto Express | 2013-02-20 | Press | 727 bhp / 720 Nm engine, 176 bhp / 260 Nm e-motor, plug-in recharge in about two hours, DRS −23 % drag |
| `topgear-end-2015` | [McLaren P1 production has ended](https://www.topgear.com/car-news/supercars/mclaren-p1-production-has-ended-sad-face) | Top Gear | 2015-12-10 | Press | All 375 cars built, end of production |
| `autocar-end-2015` | [McLaren P1 production comes to an end](https://autocar.co.uk/node/68080) | Autocar | 2015-12-10 | Press | 21 development prototypes; all cars sold before production |
| `wiki-p1` | [McLaren P1](https://en.wikipedia.org/wiki/McLaren_P1) | Wikipedia (secondary) | accessed 2026-12-15 | Reference | 4.7 kWh / 400 V battery, 324 cells, Graziano 7-speed DCT, 1,395 kg dry / 1,490 kg kerb, 600 kg downforce at 257 km/h, Cd 0.34, dimensions, timeline |
| `wiki-m838t` | [McLaren M838T engine](https://en.wikipedia.org/wiki/McLaren_M838T_engine) | Wikipedia (secondary) | accessed 2026-12-15 | Reference | 90° flat-plane V8, 3,799 cc, 93 × 69.9 mm, 108 mm bore spacing, DOHC 4 valves/cylinder, 8,500 rpm |
| `motor1-m838tq` | [Motori, il V8 biturbo McLaren](https://it.motor1.com/news/593577/motori-v8-biturbo-mclaren-nissan/) | Motor1 Italia | 2022 | Press | The P1's engine variant is designated M838TQ |
| `pirelli-p1` | [Geneva Motor Show: from Formula 1 track to road](https://press.pirelli.com/geneva-motor-show-from-formula-1-track-to-road/) | Pirelli press | 2013-03 | Manufacturer (supplier) | Bespoke P Zero Corsa, 245/35 ZR19 front, 315/30 ZR20 rear |
| `gtspirit-modes` | [Exclusive: McLaren P1 review](https://gtspirit.com/2014/01/20/exclusive-mclaren-p1-review/) | GTspirit | 2014-01-20 | Press | Driving modes; IPAS and DRS steering-wheel buttons |
| `evo-p1` | [McLaren P1 (2013–2015) review](https://www.evo.co.uk/mclaren/p1) | evo | accessed 2026-12-15 | Press | Production window; the P1 as the benchmark for McLaren's later hybrid flagship |

## Units — PS, cv, hp and bhp

- **PS** (Pferdestärke) is metric horsepower: 735.5 W. In Portuguese it is **cv** (cavalo-vapor).
- **bhp** / **hp** (imperial) is 745.7 W.
- 916 PS and 903 bhp are the *same* 674 kW. The interface always labels the unit; the conversion is covered by a unit test (`tests/unit/data.test.ts`).

## What is deliberately *not* claimed

- No material is listed for any engine component: none was found in a public, reliable source, so the field is left blank on purpose.
- Gear ratios, final drive, centre-of-gravity height, weight distribution, connecting-rod length and valve timing are **not published**; where the simulator or the engine demo needs them they are marked as assumptions (see `docs/SIMULATION.md`).
- The wind-tunnel chapter computes no pressures or forces. Its only numbers are the manufacturer's claims above.
- The hybrid chapter shows only behaviours described by the sources: E-mode, IPAS boost, torque fill, off-throttle recovery and engine charging, and plug-in charging. It does not show all-wheel drive or front motors, which the P1 does not have.
