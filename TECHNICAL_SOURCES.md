# APEX · Technical sources

These references cover the road-going **McLaren P1** with its original hybrid system. The figures exclude the P1 GTR, later conversions and battery upgrades. Historical copies of McLaren's own pages are linked where the manufacturer now redirects its old URLs.

## Quoted specifications

| Quantity | Reference value | Source |
| --- | --- | --- |
| Petrol engine | 3,799 cm³ (3.8 litres), twin-turbo V8, M838TQ variant of the M838T | [1], [3] |
| Petrol engine output | 737 PS at 7,500 rpm, 720 Nm from 4,000 rpm | [3] |
| Electric drive | One motor, up to 179 PS | [1], [3] |
| Peak combined output | 916 PS, approximately 903 bhp, 900 Nm | [1], [2], [3] |
| Battery | Approximately 4.7 kWh for the original pack, six modules of 54 cells | [4], [3] |
| Transmission | Seven-speed dual-clutch SSG, rear-wheel drive | [1], [3], [6] |
| Standing start | 0–100 km/h in 2.8 s, 0–200 km/h in 6.8 s, 0–300 km/h in 16.5 s | [1], [2] |
| Top speed | 350 km/h, electronically limited | [1], [2] |
| Mass | 1,490 kg DIN kerb weight, 1,395 kg lightest dry weight | [1] |
| Limited production | 375 road cars | [1], [8] |

McLaren reports both PS (metric horsepower, equivalent to cv in Brazil) and bhp (brake horsepower expressed in mechanical horsepower). One PS is 735.49875 W, so 916 PS corresponds to about 673.7 kW or 903.5 mechanical horsepower. The table keeps McLaren’s published whole-number pair. Peak system torque is the manufacturer’s combined figure. The motor has its own reduction gearing, and the driveline limits torque at the clutch, so simply adding the two shaft torques would be misleading.

## What the chapters illustrate

- **Powertrain.** The P1’s engine designation is **M838TQ**. The reinforced aluminium block accepts the electric motor. The V8 has a flat-plane crankshaft, dry-sump lubrication and two water-cooled, oil-lubricated turbochargers [3], [4]. These sources establish architecture. They do not supply CAD geometry, service dimensions, explosion vectors, cam timing or a verified bill of materials for the interactive model.
- **Hybrid drive.** E-mode uses the electric motor through the seven-speed transmission while charge permits. The V8 can restart automatically. The default IPAS drive uses both power sources, including electric torque while the turbochargers respond. With Boost enabled the driver can request assistance using the IPAS button near full throttle. A separate V8 diagram isolates one contribution for teaching purposes. It is not a selectable petrol-only mode [3], [4], [7].
- **Charging.** The battery sits between cabin and engine compartment. Charge uses the V8 to drive the motor as a generator. The car also accepts external charging and can recover energy on throttle lift. McLaren distinguished this from regeneration directly through brake-pedal application, which it avoided to preserve brake feel [3]. The arrows describe paths, without quantifying power flow or state of charge.
- **Aerodynamics.** The door ducts feed cooling circuits and the canopy guides air toward the rear wing. Two active front flaps work with the rear wing, which can extend 120 mm on the road or 300 mm in Race. DRS reduces the wing angle. The launch dossier quotes a drag coefficient of 0.34 [3]. Actual forces depend on speed and configuration. The site’s airflow lines are an illustration, with no CFD or measured pressure field.
- **Performance.** Manufacturer figures are benchmarks. Real-time values shown during a run come from the project model described in [the simulator notes](docs/PERFORMANCE.md). A measured 0–60 mph run covers a different speed interval from 0–100 km/h.
- **Development and production.** The P12 design study appeared in Paris in 2012 [5]. The production car debuted in Geneva on 5 March 2013 [6], [10]. McLaren tested in the Arctic Circle, Death Valley and at the Nürburgring [9]. The first customer deliveries began in October 2013 [1], [2]. In March 2014, Motor Trend reported a 9.8-second quarter mile with validation prototype VP5 [7]. Autocar reported completion of all 375 cars in Woking in December 2015 [8].

## References

1. [McLaren Automotive · P1 Specification][1]. Manufacturer specification sheet archived on 12 January 2021. Includes unit pairs, hybrid architecture, original kerb and dry masses, delivery date and production count.
2. [McLaren Automotive · Performance figures for the McLaren P1 confirmed as the first customer car is delivered][2]. Manufacturer release reproduced below the Autoblog article of 21 October 2013. Includes acceleration through 300 km/h and the assembly process at Woking.
3. [McLaren P1 · Technical dossier, reproduced by NetCarShow][3]. Consult the petrol engine, electric motor, battery, transmission, E-mode, IPAS drive and adjustable aerodynamics sections. For combined output, the final McLaren specification [1] takes priority over rounded figures in the introductory text.
4. [K. C. Colwell · Car and Driver, 13 May 2013][4]. Reporting from McLaren’s technical workshop on the block, reduction gear, disconnect clutch, high-voltage battery and starter-generator.
5. [CAR · McLaren P1 at the Paris Motor Show, 2012][5]. Design study, MonoCage and project P12.
6. [Vijay Pattni · Top Gear, 5 March 2013][6]. Production reveal, rear-wheel drive, seven-speed dual clutch and electric assistance.
7. [Motor Trend · McLaren P1 production-car test, 13 March 2014][7]. Identifies the tested VP5 prototype and distinguishes E-mode, automatic power assistance and Boost.
8. [Autocar · McLaren P1 production comes to an end, 10 December 2015][8]. Article archived on 16 August 2023. Confirms the final road car and the 375-car production run.
9. [McLaren Automotive · P1 Performance][9]. Manufacturer development and testing account archived on 12 January 2021.
10. [Akebono Brake Industry · P1 braking system, 5 March 2013][10]. Supplier account of carbon-ceramic discs and the Geneva unveiling.

[1]: https://web.archive.org/web/20210112062608/https://cars.mclaren.com/gb-en/legacy/mclaren-p1/specification
[2]: https://www.autoblog.com/news/mclaren-p1-official-performance-figures
[3]: https://www.netcarshow.com/mclaren/2014-p1/
[4]: https://www.caranddriver.com/news/a15370070/ten-things-you-probably-didnt-know-and-neither-did-we-about-mclarens-p1/
[5]: https://www.carmagazine.co.uk/car-news/first-official-pictures/mclaren/mclaren-p1---full-story-at-paris-motor-show-2012/
[6]: https://www.topgear.com/car-news/geneva-motor-show/meet-production-mclaren-p1
[7]: https://www.motortrend.com/reviews/mclaren-p1-how-i-set-the-motor-trend-production-car-record
[8]: https://web.archive.org/web/20230816213152/https://www.autocar.co.uk/car-news/new-cars/mclaren-p1-production-comes-end
[9]: https://web.archive.org/web/20210112200106/https://cars.mclaren.com/gb-en/legacy/mclaren-p1/performance
[10]: https://www.akebono-brake.com/static/news/2013/03/05/ne20130305_01.html
