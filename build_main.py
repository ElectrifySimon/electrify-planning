import re, pathlib, sys

P = pathlib.Path('/home/simon/.hermes/cache/scratch/ep')
html = (P / 'index.html').read_text()

Q = '&quot;'

def sec(n):
    m = re.search(rf'<section class="[^"]*" id="act-{n}">.*?</section>', html, re.S)
    if not m:
        sys.exit(f'missing act-{n}')
    return m.group(0)

def body(head, paras, extra=''):
    out = [f'      <h2>{head}</h2>']
    for i, t in enumerate(paras):
        cls = ' class="act-lead"' if i == 0 else ''
        out.append(f'      <p{cls}>{t}</p>')
    if extra:
        out.append(extra)
    return "\n".join(out) + "\n"

def shell(sid, label, tabs):
    b = [f'      <div class="chart-shell" id="{sid}">',
         f'        <div class="chart-tabs" role="tablist" aria-label="{label}">']
    for i, (k, lab) in enumerate(tabs):
        act = ' is-active' if i == 0 else ''
        sel = 'true' if i == 0 else 'false'
        b.append(f'          <button class="tab{act}" role="tab" aria-selected="{sel}" data-chart="{k}">{lab}</button>')
    b += ['        </div>',
          '        <div class="chart-head">',
          '          <h3 class="chart-title"></h3>',
          '          <p class="chart-unit"></p>',
          '        </div>',
          '        <div class="chart" role="img" aria-label="Chart"></div>',
          '        <p class="chart-source"></p>',
          '      </div>']
    return "\n".join(b)

def wrap(num, kicker, tint, inner):
    cls = 'act act-tint' if tint else 'act'
    return f'''<section class="{cls}" id="act-{num}">
  <div class="wrap act-grid">
    <aside class="act-rail">
      <p class="act-num">{num:02d}</p>
      <p class="act-kicker">{kicker}</p>
    </aside>
    <div class="act-body">
{inner}    </div>
  </div>
</section>'''

# ---- extract reusable components from the current page
table_m = re.search(r'<table.*?</table>', sec(2), re.S)
TABLE = table_m.group(0) if table_m else ''
step_m = re.search(r'<figure class="act-figure">.*?</figure>', sec(4), re.S)
STEP = step_m.group(0) if step_m else ''
cite_m = re.search(r'<section[^>]*id="citation"[^>]*>.*?</section>', html, re.S)
CITE = cite_m.group(0) if cite_m else ''

S1 = body('Electricity demand profiles matter now more than ever.', [
 "Efforts to accelerate electrification are gaining momentum, with calls to increase electricity's share of final energy consumption from around 23% today to 35% by 2035. Under IRENA's 1.5&deg;C Scenario, the share would reach 54% by 2050, and overall electricity demand would more than double globally between 2023 and 2050. Electric vehicles and electrified heating and cooling will become increasingly dominant across the buildings, transport and industry sectors.",
 f'While energy planners rightly focus on securing renewable electricity supply and grid infrastructure for this transition, they must also understand how new electricity end uses will affect electricity demand profiles: how the rapid electrification of end-use sectors will drive peaks in electricity demand each day and each season, and what the flexibility of future demand could be.',
 f'Electricity demand profiles are a key input in the energy planning models used to develop long-term energy scenarios and to ensure that renewable supply matches demand at all times. With {Q}smart electrification{Q}, renewable expansion and widespread electrification will not only increase electricity demand, but also reshape the patterns of electricity consumption.',
 'Representing demand profiles poorly can lead to costly mistakes in the policies, plans and investment decisions needed to drive electrification.'])

S2 = body('Electricity demand varies across daily, weekly, seasonal and annual time scales.', [
 'Electricity demand profiles, also referred to as load profiles or load curves, represent the variation in electricity consumption over time. In a power system, supply needs to match demand at all times, and demand profiles play a decisive role in both the power system\'s real-time operation and long-term planning.',
 'As an integral input for long-term planning models, demand profiles are needed for an accurate assessment of necessary system capacity, flexibility needs and associated investment requirements. For example, a power system with higher peaks and troughs in the demand profile may require more investment in flexibility options, which need to be planned well in advance.',
 'Figure 1 shows the hourly demand profile for Germany across the entire year of 2024. The effect of seasonality is apparent, with higher average demand in the colder months related to lighting and partially electrified space heating in buildings, and lower average demand in the warmer months. Figure 2 shows a summer week in June 2024: although the demand cycles are similar across all days of the week, the daily peaks are higher on weekdays.',
 'In long-term planning, the information about peak demand has always been crucial.'],
 shell('curves', 'Curves', [('fig1', 'Germany 2024'), ('fig2', 'Summer week')]))

S3 = body('Residual demand is the portion of system demand to be met by non-VRE technologies.', [
 'When the hourly demand profile for a year is arranged in descending order, it is referred to as a load duration curve. The residual demand, also referred to as net load, is the difference between the grid demand and the variable renewable energy (VRE) supply at a given time. As the VRE share increases in a power system, the variabilities associated with residual demand also increase. Sorting the residual load gives the residual load duration curve, which allows assessing the correlation between demand profiles and VRE supply, and the levels of residual demand and their duration that are to be met by non-VRE technologies.',
 'In 2024, VRE contributed to meeting 40% of total electricity demand in Germany. At maximum, VRE contributed up to 98%, and at minimum up to 0.15%, of the hourly demand (Figure 3).',
 f'Residual demand profiles could become more dynamic in VRE-dominated power systems, creating new challenges. One challenge associated with integrating higher shares of solar PV is the so-called duck curve, first identified by the California Independent System Operator (CAISO) in 2013 (Figure 4). Strategies include strengthening interconnections, geographically targeted deployment of energy storage, demand response measures, and strategic deployment of renewable resources to cover peak demand periods, which can contribute to {Q}flattening{Q} the duck curve.'],
 shell('grid', 'The grid', [('fig3ldc', 'Load duration')]) + '\n' + STEP)

IMPACTS = '''
      <p><strong>Buildings:</strong> electrified heating and cooling bring higher weather-sensitive daily and seasonal peaks, unless flexibility measures for residential demand can be rolled out at scale. Data centre profiles represent a key uncertainty that will need dedicated investigation depending on their use case and advances in flexible operation.</p>
      <p><strong>Transport:</strong> electric vehicles bring a new, flexible but potentially daily peak-amplifying load, with peak impacts highly sensitive to expected charging behaviour and smart charging deployment.</p>
      <p><strong>Industry:</strong> future sector-wide profiles may still be relatively flat, but with greater ability to turn up and down, avoid exacerbating system peaks, and take advantage of low-cost electricity from variable renewable energy.</p>
      <p><strong>Cross-sectoral:</strong> energy planners need to account for the aggregate flexibility potential across the system over different time scales.</p>'''

S4 = body('The clean energy transition is driving changes to the temporal profiles of electricity demand.', [
 'Future demand profiles in the transport, buildings and industry sectors will be very different depending on the answers to the questions in the table below, as well as on cross-sector considerations. The report groups the drivers as macroeconomy, technological choice (sectoral electrification and technology efficiency), social/behavioural factors, flexibility and climate/weather, and focuses on the four with the largest influence in the clean energy transition: technological choice, social/behavioural factors, flexibility and climate/weather.',
 'System-wide flexibility through sector coupling matters because energy planners will need to understand how the aggregate of multiple sectoral demand profiles will evolve, and the flexibility that aggregate offers at system level. Demand flexibility can be achieved by shifting the time of consumption, adjusting devices to operate at a certain consumption rate for a limited period, and interrupting consumption in defined conditions at short notice and known cost.',
 'In a study for the EU-27 in 2030, the largest demand-side flexibility potential came from smart charging of EVs and residential electric heating. Overall, the upward and downward flexible power were 22% and 17%, respectively, of 2030 peak demand (Figure 5).'],
 '      <p class="fig-title">Most likely overall impacts on electricity demand profiles</p>\n' + TABLE + IMPACTS + '\n' +
 shell('drivers', 'Drivers', [('fig5', 'Flexibility'), ('fig13', 'India cooling'), ('fig14', 'Heat pumps'), ('fig17', 'Households'), ('fig18', 'Data centres'), ('fig19', 'EV charging'), ('fig23', 'Industry')]))

S5 = body('In long-term planning, the alignment between VRE supply and demand profiles ensures the accurate representation of the value of low-cost VRE.', [
 f'Future demand profiles are one of the main inputs in long-term energy planning models. The temporal matching between profiles determines the VRE contribution to firm capacity, known as {Q}capacity credit{Q}. The choice and accuracy of capacity credit has major implications on the resulting generation mix and system costs in energy modelling, and ensuring the temporal alignment between profiles requires sufficient temporal granularity to capture variabilities on both sides.',
 'For long-term planning studies, demand profile data are generally developed in hourly resolution and then approximated by means of a limited number of hours or sets of hours, to keep modelling within practical computational limits. A common approach is to use a representative set of the 8 760 hours in each year, often referred to as representative days or weeks; the number used should be sufficient to capture the extremes in variability on the demand and supply sides.',
 'Another commonly used approach is to represent the year through a limited number of blocks, known as time slices. In general, long-term planning models use 10 to 64 time slices to represent the profiles in all hours of the year. Figure 7 shows how the demand and VRE supply profiles for a summer week in Germany could be approximated with three time slices per day (0 to 6 h, 7 to 18 h and 19 to 24 h).',
 'During the development of the Continental Master Plan for Africa, IRENA developed an algorithm to preserve the annual peak demand in a unique time slice that would otherwise have been averaged out with other hours in the same slice. The extra demand in the peak time slice is compensated by removing demand from the rest of the time slices proportionately, ensuring accurate modelling of the planning reserve margin.'])

def card(num, head, text):
    return f'<li><span class="step-num">{num}</span><div><h3>{head}</h3><p>{text}</p></div></li>'

CARDS = ('      <p class="act-kicker">Where data and resources allow</p>\n      <ol class="steps">\n        '
 + card('01', 'Replace static projections with bottom-up approaches', 'Overall profiles must at minimum reflect an aggregation of future electricity profiles by sector, and ideally an aggregation with granularity across end uses (for example detailed electric vehicle usage, or heat pump deployment in industry and buildings), based on comprehensive research and data from the region under analysis.')
 + '\n        ' + card('02', 'Represent flexible demand as a resource', f'Split sector or end-use demand profiles into flexible and inflexible parts, then include the flexible amount as a resource that an optimisation model can dispatch at relevant time scales to reduce overall system costs (for example, a fixed profile for must-run industrial processes plus an amount of flexible {Q}batch{Q} production).')
 + '\n      </ol>\n      <p class="act-kicker">Where data or resources are limited</p>\n      <ol class="steps">\n        '
 + card('03', 'Use international literature and open databases', 'Find reasonable proxies for future sectoral demand profiles in the targeted region, then project the share of each sector into the future. Assumptions can be validated by relevant stakeholders to account for local differences (as in the case of India, Box 7).')
 + '\n        ' + card('04', 'Use literature estimates of flexibility', f'Make a reasonable assumption of how flexibility may reduce future peak demand or smoothen the overall profile, and use it to create alternate future profiles of {Q}flexible demand{Q} for scenario analysis.')
 + '\n      </ol>\n      <p class="act-kicker">In any long-term planning context</p>\n      <ol class="steps">\n        '
 + card('05', 'Model a range of demand profiles', 'Always, if possible, perform sensitivity analysis by modelling a range of demand profiles for different weather years and different possible electrification futures, to assess resource adequacy needs, flexibility needs and system costs for a broad range of scenarios.')
 + '\n      </ol>')

S6 = body('Recommendations for long-term planners.', [
 'Demand profiles for long-term modelling should be able to underpin analyses of future dynamics independent from historical trends. Development of future demand profiles should account for the profiles of emerging and future end uses, as well as the influence of demand-side flexibility.'], CARDS)

S7 = body('Improving the accuracy of future demand profiles can ensure that costs are not over- or under-estimated.', [
 'Modellers often assume that future demand profile patterns will follow historical patterns, only scaling them with projected annual electricity demand. This risks ignoring the numerous sources of variabilities and uncertainties in the future, and could result in temporal mismatch between demand and VRE availability, leading to inaccurate and unreliable model results.',
 'The overestimation of demand profile components, particularly the peaks, may result in over-investment and surplus generation capacity, with underutilised generators, curtailment and the risk of stranded assets, which can be passed on to consumers. Underestimation may result in generation shortages leading to loss of load, and a surge in electricity prices across different hours.',
 'An energy system design informed by accurate modelling minimises loss of load, grid congestion and curtailment, and contributes to a systematic integration of variable renewable energy resources to reduce emissions. Testing a range of demand profiles is valuable to formulate robust investment plans and policies and to develop appropriate electricity tariffs, procurement strategies and interconnection timelines.',
 'In terms of future research, it would be beneficial for the energy planning field to develop and disseminate more prominent public repositories of typical load profiles for a wider range of end uses, especially emerging and future technologies, which would be valuable to planners in emerging and developing countries.'])

NEW = [
 (1, 'The case', False, S1),
 (2, 'Curves', True, S2),
 (3, 'The grid', False, S3),
 (4, 'Drivers', True, S4),
 (5, 'Models', False, S5),
 (6, 'Method', True, S6),
 (7, 'What changes', False, S7),
]

# replace the seven sections in place, in the new order
blocks = [wrap(n, k, t, inner) for n, k, t, inner in NEW]
first = html.find('<section class="act" id="act-1">')
last_end = html.find('</section>', html.find('id="act-7"')) + len('</section>')
html = html[:first] + '\n\n'.join(blocks) + html[last_end:]

# hero lead
old_lead = re.search(r'<p class="lede">.*?</p>', html, re.S)
new_lead = ('<p class="lede">This report explains why it is increasingly important to better represent the temporal '
 'variation of electricity demand profiles in planning work. Representing demand profiles poorly can lead to costly '
 'mistakes in the policies, plans and investment decisions needed to drive electrification.</p>')
if old_lead:
    html = html[:old_lead.start()] + new_lead + html[old_lead.end():]

# about block
ab = re.search(r'<h3>About this report</h3>.*?</div>', html, re.S)
if ab:
    about = ('<h3>About this report</h3>\n'
      '<p>Since 2015, IRENA has supported its Member States to enhance the quality of energy planning with higher shares of variable renewable energy through the Addressing Variable Renewables in Long-term Energy Planning (AVRIL) project. Its first report, in 2017, focused on planning strategies and modelling tools for integrating high shares of VRE, and a 2019 expert workshop explored geospatial aspects of VRE in long-term planning.</p>\n'
      '<p>This report extends the scope of the project to the importance of defining and representing electricity demand profiles in long-term planning, in light of increasing end-use electrification. While much attention is often placed on understanding the variability of electricity supply, it is equally important to understand the representation of demand at various resolutions, which must be matched.</p>\n'
      '<p>The report focuses on long-term planning (10 to 30 years ahead). Its target audience is energy planners and decision makers responsible for long-term scenarios in the resource planning stage, such as power system masterplans and integrated resource plans, often using capacity expansion modelling. The scientific community may also find it useful to identify and address methodological gaps.</p>\n</div>')
    html = html[:ab.start()] + about + html[ab.end():]

(P / 'index.html').write_text(html)
print('main page rewritten:', len(html), 'chars;', html.count('<section'), 'sections;', html.count('chart-shell'), 'shells')
