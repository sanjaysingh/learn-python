/**
 * Curated real-world reference datasets (UN World Population Prospects, World Bank,
 * NOAA/NASA GISTEMP, and global energy/climate normals — rounded for teaching clarity).
 * Preloaded into Pyodide's /workspace virtual filesystem for Data & Visualization lessons.
 */

export const WORLD_DEMOGRAPHICS_CSV = `country,region,population_m,birth_rate,death_rate,fertility_rate,life_expectancy,median_age,gdp_per_capita,urban_pct
India,Asia,1441.7,16.1,7.3,1.98,72.0,28.4,2730,36.4
China,Asia,1419.3,6.4,7.8,1.01,78.6,39.8,13140,65.2
United States,Americas,345.4,10.8,8.7,1.62,79.3,38.5,85370,83.3
Indonesia,Asia,283.5,16.0,7.2,2.11,71.1,30.1,4980,58.6
Pakistan,Asia,251.3,26.8,6.7,3.50,67.6,20.6,1590,38.0
Nigeria,Africa,232.7,33.2,11.6,4.48,54.5,17.9,1110,54.3
Brazil,Americas,212.0,12.1,7.1,1.62,75.8,34.7,10410,87.8
Bangladesh,Asia,173.6,17.5,5.6,2.14,74.7,25.7,2650,40.5
Mexico,Americas,130.9,14.5,6.8,1.89,75.1,29.6,13970,81.6
Japan,Asia,123.8,6.0,12.7,1.20,84.7,49.4,33140,92.0
Ethiopia,Africa,132.1,31.4,6.4,3.99,67.3,18.9,1350,23.2
Philippines,Asia,115.8,16.8,6.3,1.90,71.8,25.7,3980,48.3
Egypt,Africa,116.5,21.5,5.7,2.75,71.6,24.4,3460,43.1
Vietnam,Asia,101.0,13.6,6.6,1.91,74.6,33.1,4620,39.5
Germany,Europe,84.5,8.2,12.1,1.39,81.4,45.5,54290,77.8
United Kingdom,Europe,69.1,9.7,9.7,1.49,81.3,40.1,51080,84.6
France,Europe,66.5,9.9,9.6,1.66,83.3,42.3,47360,81.8
South Korea,Asia,51.7,4.5,7.0,0.72,84.3,45.1,34160,81.5
Kenya,Africa,56.4,26.9,5.8,3.21,63.6,19.9,2110,29.5
Canada,Americas,39.7,9.0,8.2,1.33,82.6,40.6,54870,81.9
Australia,Oceania,26.7,10.9,6.8,1.63,83.9,38.0,66590,86.6
Norway,Europe,5.6,9.5,8.0,1.41,83.3,39.8,94660,84.0
`;

export const POPULATION_HISTORY_CSV = `year,world_pop_b,asia_pop_b,africa_pop_b,europe_pop_b,americas_pop_b,global_birth_rate,global_fertility,global_life_exp
1950,2.54,1.39,0.23,0.55,0.34,36.8,4.86,46.5
1960,3.03,1.70,0.28,0.60,0.42,35.4,4.70,51.2
1970,3.70,2.14,0.36,0.66,0.52,32.7,4.83,56.4
1980,4.45,2.64,0.48,0.69,0.62,27.8,3.72,61.0
1990,5.32,3.21,0.64,0.72,0.72,26.4,3.31,64.0
2000,6.17,3.74,0.82,0.73,0.84,21.5,2.73,66.5
2010,7.02,4.22,1.06,0.74,0.94,19.8,2.58,70.1
2015,7.46,4.46,1.21,0.74,0.99,18.9,2.50,71.8
2020,7.89,4.69,1.38,0.75,1.03,17.0,2.32,72.0
2025,8.23,4.84,1.55,0.74,1.05,16.1,2.24,73.5
`;

export const GLOBAL_CLIMATE_CSV = `year,temp_anomaly_c,co2_ppm,arctic_ice_m_km2,renewable_share_pct
1980,0.26,338.8,7.67,20.8
1985,0.12,346.1,6.70,21.1
1990,0.45,354.4,6.14,19.4
1995,0.45,360.9,6.08,19.9
2000,0.39,369.6,6.25,18.7
2004,0.53,377.5,5.98,18.4
2008,0.54,385.6,4.69,18.9
2010,0.72,389.9,4.87,19.7
2012,0.65,393.9,3.57,21.0
2014,0.75,398.6,5.22,22.5
2016,1.01,404.2,4.53,23.9
2018,0.85,408.5,4.66,25.6
2020,1.01,414.2,3.92,28.5
2022,0.89,418.6,4.87,29.9
2024,1.28,424.6,4.28,31.8
`;

export const CITY_CLIMATE_MONTHLY_CSV = `city,month_num,month,avg_temp_c,rain_mm
Tokyo,1,Jan,5.4,59
Tokyo,2,Feb,6.1,57
Tokyo,3,Mar,9.4,116
Tokyo,4,Apr,14.3,134
Tokyo,5,May,18.8,140
Tokyo,6,Jun,21.9,168
Tokyo,7,Jul,25.7,156
Tokyo,8,Aug,26.9,155
Tokyo,9,Sep,23.3,225
Tokyo,10,Oct,18.0,235
Tokyo,11,Nov,12.5,96
Tokyo,12,Dec,7.7,58
London,1,Jan,5.3,59
London,2,Feb,5.6,45
London,3,Mar,7.7,39
London,4,Apr,10.2,42
London,5,May,13.5,46
London,6,Jun,16.5,47
London,7,Jul,18.7,47
London,8,Aug,18.4,53
London,9,Sep,15.6,50
London,10,Oct,12.1,66
London,11,Nov,8.2,66
London,12,Dec,5.8,57
Cairo,1,Jan,13.9,5
Cairo,2,Feb,15.4,4
Cairo,3,Mar,17.9,4
Cairo,4,Apr,21.5,1
Cairo,5,May,25.1,1
Cairo,6,Jun,27.8,0
Cairo,7,Jul,28.5,0
Cairo,8,Aug,28.4,0
Cairo,9,Sep,26.7,0
Cairo,10,Oct,23.6,1
Cairo,11,Nov,19.1,3
Cairo,12,Dec,15.2,6
Sydney,1,Jan,23.0,91
Sydney,2,Feb,22.9,118
Sydney,3,Mar,21.5,129
Sydney,4,Apr,18.8,126
Sydney,5,May,15.8,117
Sydney,6,Jun,13.4,133
Sydney,7,Jul,12.6,97
Sydney,8,Aug,13.8,81
Sydney,9,Sep,16.2,68
Sydney,10,Oct,18.4,77
Sydney,11,Nov,20.1,84
Sydney,12,Dec,21.8,78
`;

export const ENERGY_MIX_CSV = `country,coal_pct,gas_pct,nuclear_pct,hydro_pct,wind_pct,solar_pct
Norway,0.0,1.2,0.0,88.4,10.1,0.3
France,0.6,6.1,64.8,11.6,10.3,4.6
Brazil,2.4,6.0,2.1,60.2,14.5,8.2
Germany,22.5,16.1,0.0,4.2,31.1,14.5
United Kingdom,1.0,32.4,14.2,1.9,29.4,4.9
Spain,1.5,20.2,20.3,11.4,24.1,16.8
United States,16.2,43.1,18.6,5.8,10.2,5.6
China,60.1,3.2,4.7,13.6,9.4,7.1
India,73.8,2.5,2.7,8.4,4.5,6.8
Japan,30.8,33.0,8.5,7.8,1.1,11.2
`;

export const SALES_CSV = `month,region,category,units,unit_price
2026-01,North,Hardware,42,120.0
2026-01,South,Software,65,49.0
2026-01,West,Hardware,38,120.0
2026-02,North,Software,78,49.0
2026-02,South,Hardware,51,120.0
2026-02,West,Software,90,49.0
2026-03,North,Hardware,55,120.0
2026-03,South,Software,82,49.0
2026-03,West,Hardware,49,120.0
2026-03,North,Services,24,180.0
2026-03,South,Services,19,180.0
2026-03,West,Services,31,180.0
`;
