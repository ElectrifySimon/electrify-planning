import re, pathlib, shutil, sys

SRC = pathlib.Path('/home/simon/.hermes/cache/scratch/ep')
DST = SRC / 'v2'
if DST.exists():
    shutil.rmtree(DST)
DST.mkdir()
for item in ('assets', 'data', 'credits.html', '.nojekyll'):
    s = SRC / item
    if s.is_dir():
        shutil.copytree(s, DST / item)
    elif s.exists():
        shutil.copy2(s, DST / item)

html = (SRC / 'index.html').read_text()

R = [
("Countries with comparable annual electricity demand",
 "Two countries can use the same amount of electricity in a year and still need different power systems, because they draw it at different hours. Electrification is moving those hours, and the capacity a long-term plan must buy follows the shape before it follows the total."),

("Electricity's share of final energy rises from approximately 23%",
 "A country's annual total says nothing about the hours behind it, and those hours fix the generation, storage and network capacity a plan has to pay for. Electrification adds load in particular places at particular times, so the shape of demand moves before its size does."),

("A demand profile is the hourly shape behind an annual total",
 "A demand profile is the hourly shape behind an annual total, and IRENA feeds it to the long-term models that size wind, solar, storage and transmission, which credit capacity by when it can deliver, so a profile that misstates the shape produces a plan that misstates cost."),

("Planners already represent supply at hourly resolution",
 "Supply already enters the models hour by hour, because variable renewables forced that resolution. Demand usually enters as an annual figure with a growth rate attached, and the shortcut hides the load that sets the peak once heating, transport and industry electrify."),

("Technological choice, social and behavioural factors, flexibility and climate act in combination",
 "Four groups of drivers set the shape of demand, and each end-use sector weights them differently: technological choice, social and behavioural factors, flexibility, and climate."),

("Buildings are exposed to all four",
 "Buildings feel all four. Heating and cooling electrify at their own pace, use is timed differently in homes and offices, dynamic tariffs and smart devices reach a varying share of customers, and extreme weather sets the worst hours. Transport responds to three of them, because the mode, the timing of trips and the reach of managed charging vary independently. Industry responds to technology and demand response, and the evidence in this report shows little influence from behaviour or weather."),

("A single national average misrepresents the peak",
 "A national average hides that. One instrument can bend a single sector's curve and leave the others untouched, so an aggregate profile understates the peak."),

("Within one country the profile varies by season",
 "Within one country the profile also varies with the season and with the question asked: Danish households put 6% of daily consumption into the 18:00 hour, while a household with a heat pump draws 1.06 kW at 05:00, before the standard profile reaches its peak. Air conditioning takes 43% of India's demand on the hottest day, data centres stay inside a 5% band across the day, and passenger electric vehicles put 43% of their charging into the evening peak."),

("The annual figure conceals this variation",
 "An annual figure conceals all of it. The peak comes from a handful of hours that look nothing like the average, and electrification moves those hours first."),

("Residual demand is the load remaining once wind and solar generation has been dispatched",
 "Residual demand is what remains once wind and solar have been dispatched. It sets the dispatchable capacity a system needs, and it never appears in an annual total."),

("In Germany residual demand falls to 1.7 GW",
 "In Germany residual demand falls to 1.7 GW in its best hour and stays above 10 GW for 99% of the year, so a fleet sized on the average hour misses the condition that sets the requirement. In California on 21 June it climbs from 10.2 GW to 34.8 GW in nine hours, a 24.6 GW ramp the evening system has to cover."),

("Flexibility is the capacity of the same system to shift that load",
 "Flexibility is the same system's capacity to move that load. Across the EU-27 in 2030 IRENA finds 164 GW of upward and 130 GW of downward response, 22% and 17% of peak demand. Most of it sits in vehicles and electric heating, so the flexible resource and the new load are the same equipment."),

("This analysis surveys how planning models represent a year of hours",
 "A year of hours can be represented in a handful of ways, and the common one is a limited set of representative days or a grid of time slices, typically between 10 and 64."),

("A standard year contains 8,760 hours",
 "A standard year holds 8,760 hours and 2024 held 8,784. Clearing every hour across a thirty-year horizon is expensive, so models trade resolution for a problem they can solve. The trade costs fidelity: a year built from four seasons, two day types and four blocks a day leaves the German peak at 68.5 GW, against 81.5 GW measured on 10 July at 13:00. The 16% gap is the margin against which peaking capacity and storage get sized."),

("The report identifies the risk in its own example",
 "The risk sits inside the method: a peak can fall in a slice that also holds quieter hours, and the average then stands in for the extreme. The remedy the report recommends is to reserve one slice for the annual peak and adjust the rest of the profile for load that shifts."),

("Each priority changes how the demand profile enters the model",
 "Five priorities change how the profile enters the model, and each can be applied in the next national planning cycle."),

("Future profiles are best constructed from the effect of electrification on each end use",
 "Scaling a historical curve by annual growth keeps its shape, and the shape is what changes first. Building from each end use captures that change before it reaches the total."),

("Sector aggregation is the minimum",
 "Sector aggregation is the minimum. End-use detail is better: a heat pump, an electric vehicle, a cement kiln and a data centre each produce a different profile and answer to a different instrument."),

("Quantify the share of demand that can move",
 "The moveable share of demand is quantified, then dispatched on the timescale it can respond to. Aggregated flexibility is the resource, and the load underneath it is the constraint."),

("International literature and open databases provide usable profiles",
 "Where national data are thin, international literature and open databases supply usable profiles. The India cooling case is built that way, with its assumptions stated and its results checked against the national curve."),

("Several weather years and several electrification trajectories.",
 "Several weather years and several electrification trajectories turn a single plan into a resource adequacy finding, a flexibility finding and a cost range."),

("The analytical chain is direct",
 "The chain is short. How closely demand and renewable output line up decides how much of a wind or solar fleet counts as firm, and that credit moves the generation mix and the system cost, though the size of the effect varies by country and the mechanism does not."),

("While the magnitude of the effect varies by national context",
 "A closer temporal match raises the share of the renewable fleet counted as firm and cuts the storage needed to cover a peak that does not materialise."),

("The profile therefore determines whether the future fleet",
 "The profile decides whether a fleet is sized for an hour that happens or for an average that never does, which is why demand shape now enters resource adequacy, grid investment and least-cost capacity expansion."),

("The interactive dashboard presents the evidence base",
 "The dashboard holds the evidence base: hourly demand profiles, sectoral curves, residual load and the flexibility that balances it. A single hour of Germany's 2024 profile can be followed through the year, or the California evening ramp read against the generation stack beneath it."),

("IRENA published this report in December 2026",
 "IRENA published this report in December 2026. It continues the Agency's planning support to Member States, which since 2015 has concentrated on getting higher shares of variable renewable energy into long-term plans. That work taught planners to model supply as it varies through the day. This report takes the other half of the question: demand varies just as much, and electrification is about to make it vary differently."),
]

for anchor, new in R:
    i = html.find(anchor)
    if i < 0:
        print('MISSING ANCHOR:', anchor[:50]); sys.exit(1)
    start = html.rfind('<p', 0, i)
    gt = html.find('>', start)
    end = html.find('</p>', gt)
    html = html[:gt+1] + new + html[end:]

H = [
("Do not extrapolate the current profile", "Future profiles are built from each end use"),
("Build from sectors and end uses", "Sector detail sets the floor, end uses set the shape"),
("Separate flexible from inflexible demand", "Moveable demand is dispatched on its own timescale"),
("Use proxies where data are limited, and test them", "Thin data yield to tested proxies"),
("Test a range of profiles", "Several weather years turn one plan into a range"),
]
for old, new in H:
    tag = f'<h3>{old}</h3>'
    if tag not in html:
        print('MISSING H3:', old); sys.exit(1)
    html = html.replace(tag, f'<h3>{new}</h3>')

(DST / 'index.html').write_text(html)
print('v2 written:', len(html), 'chars;', html.count('<p'), 'p tags')
