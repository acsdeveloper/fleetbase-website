// Rebuilt from the 7 Dec 2026 recording. README.md lists what the video did not show and was written later.
const $ = id => document.getElementById(id);
const COLOR = {ok: 'ok', risk: 'risk', urgent: 'urgent', off: 'off'}; // img/truck-*.png
const truck = c => `<img class="truck" src="img/truck-${c}.png" alt="">`;

function baseMap(id, opts) {
  const m = L.map(id, {zoomSnap: 0, zoomControl: false, ...opts});
  // OpenFreeMap needs no key. tile.openstreetmap.org blocks pages opened from a file (no Referer).
  L.maplibreGL({style: 'https://tiles.openfreemap.org/styles/bright', attribution: '© OpenFreeMap © OpenMapTiles, data from OpenStreetMap'}).addTo(m);
  return m;
}
const icon = (html, cls = '', size = [36, 30]) => L.divIcon({className: 'mk ' + cls, html, iconSize: size});

/* ---------- Hero demos ---------- */
const DEMOS = ['Rescue a collection', 'Check a vehicle', 'Email to trip', 'Document compliance', 'Auto-allocation'];
const DEMO_ICON = ['M1 3l5-2 4 2 5-2v12l-5 2-4-2-5 2zM6 1v12M10 3v12', 'M3 2h10v13H3zM6 1h4v3H6zM5.5 9l2 2 3-4', 'M1 3h14v10H1zM1 3l7 6 7-6', 'M8 1l6 2v5c0 4-3 6-6 7-3-1-6-3-6-7V3zM5 8l2 2 4-4', 'M2 3h12v12H2zM2 7h12M5 1v4M11 1v4M5 11h2M9 11h2'];
const phone = (body, cls = '') => `<div class="phone ${cls}"><div class="bar"><span>${cls === 'lock' ? '' : '14:20'}</span><span>▂▄▆ ▮</span></div>${body}</div>`;
const app = '<div class="app"><img src="img/logo.svg" alt="">FleetYes<small>Planner</small></div>';
const job = (place, booked, a, at, late, b, bt) => `<div class="job"><b>${place}</b><div class="bk"><small>Booked</small><b>${booked}</b></div><div class="cur"><small>Current</small><b>${a}</b><br><span class="${late ? 'late' : ''}">${at}</span></div><div class="new"><small>Proposed</small><b>${b}</b><br><b>${bt} ✓</b></div></div>`;
const swapScreen = phone(`${app}<h3>Swap suggested</h3>${job('Wakefield', '15:10', 'Leila', '15:25', true, 'Alex', '15:00')}${job('Morley', '15:45', 'Alex', '15:05', false, 'Leila', '15:35')}<button class="approve" data-go="5">Approve swap</button>`);
const SCENES = [
  {cap: 'One driver is running late. Another has time to spare. FleetYes spots the mismatch.', far: true, html: ''},
  {cap: 'Leila is due in Wakefield at 15:25, 15 minutes after the booked slot.', far: true, html: '<div class="card"><div class="warn"><i>!</i>Collection at risk</div><div class="row" style="font-size:17px">Wakefield · 15:10</div><div class="row">Leila<span class="late">15 min late</span></div></div>'},
  {cap: 'Nearby, Alex would reach Morley 40 minutes early and have to wait.', html: '<div class="card lines"><div class="warn" style="padding-bottom:8px"><i>!</i>Collection at risk</div><div class="row">Leila<span class="late">15 min late</span></div><div class="row">Alex<span style="color:#1f4e79">40 min wait</span></div><button data-go="3">Review swap</button></div>'},
  {cap: 'FleetYes sends a suggested swap to the planner’s phone.', html: phone('<b style="margin-top:14px">Planner</b><div class="clock">14:20</div><div class="note"><div><img src="img/logo.svg" alt="">FleetYes<small>now</small></div><b>Swap suggested</b><br>If Leila and Alex swap jobs, both can collect on time.</div>', 'lock')},
  {cap: 'Alex takes Wakefield. Leila takes Morley. Both would arrive 10 minutes early.', html: swapScreen},
  {cap: 'The planner checks both arrival times and approves the swap on the phone.', html: phone(`${app}<div class="ok">Swap approved<br><small>Both on time</small></div>`)},
  {cap: 'Both collections are on time. The alert clears from the fleet map.', far: true, clear: true, html: '<div class="card done">✓ Swap approved<span>Both on time</span></div>'},
];
// The three stories below and the vehicle check were not in the recording. They are new, with fictional data.
const row = (a, b, cls = '') => `<div class="row"><span>${a}</span><b class="${cls}">${b}</b></div>`;
const pane = (title, body, cls = '') => `<div class="pane ${cls}"><h3>${title}</h3>${body}</div>`;
const desk = (body, cls = '') => `<div class="desk ${cls}">${body}</div>`;
const act = (label, to) => `<button data-go="${to}">${label}</button>`;
const driverApp = app.replace('Planner', 'Driver');
// Driver phones follow the look of the 2027 driver app prototype.
const drv = body => phone(driverApp + body, 'drv') + '<span class="tag-new">New driver app design</span>';
const push = (title, text) => phone(`<b style="margin-top:14px">Driver</b><div class="clock">14:20</div><div class="note"><div><img src="img/logo.svg" alt="">FleetYes<small>now</small></div><b>${title}</b><br>${text}</div>`, 'lock');

const email = on => pane('New load for tomorrow', `<p class="from">Northgate Foods · 14:02</p>${['Please collect 24 pallets of chilled food in Leeds tomorrow at 08:00.', 'Delivery in Bristol by 14:30. Keep the load at 3 °C.', 'Our reference is NF-4471.'].map(t => `<p>${on ? `<mark>${t}</mark>` : t}</p>`).join('')}`, on ? 'side' : '');
const order = weight => row('Customer', 'Northgate Foods') + row('Collection', 'Leeds · 08:00') + row('Delivery', 'Bristol · 14:30') + row('Load', '24 pallets') + row('Temperature', '3 °C') + row('Reference', 'NF-4471') + (weight || '');
const MAIL = [
  {cap: 'A customer sends a new load by email.', html: desk(email(false), 'one')},
  {cap: 'FleetYes reads the email and picks out the trip details.', html: desk(email(true) + pane('Trip details', order()))},
  {cap: 'The weight is missing. FleetYes prepares a question instead of guessing.', html: desk(pane('Trip details', order(row('Weight', 'Missing', 'late')), 'side') + pane('Suggested reply', '<p>Thank you for your order. Please confirm the total weight of the 24 pallets.</p>' + act('Send reply', 3)))},
  {cap: 'The customer replies and the last detail is filled in.', html: desk(pane('Reply from Northgate Foods', '<p class="from">14:09</p><p><mark>The total weight is 18 tonnes.</mark></p>', 'side') + pane('Trip details', order(row('Weight', '18 tonnes', 'good'))))},
  {cap: 'The planner checks the draft and creates the trip.', html: desk(pane('Draft trip', order(row('Weight', '18 tonnes')) + act('Create trip', 5)), 'one')},
  {cap: 'The trip is ready for a driver. The original email stays with it.', html: desk(pane('✓ Trip created', row('Trip', 'FY-512') + row('Route', 'Leeds to Bristol') + row('Attached', '2 emails') + row('Driver', 'Not allocated yet', 'late')), 'one')},
];

const docs = cpc => row('Driving licence · Ada Stone', 'Valid', 'good') + row('Driver CPC card · Tom Reed', ...cpc) + row('MOT certificate · HGV-039', 'Valid', 'good') + row('Goods in transit insurance', 'Valid', 'good');
const cpcCard = '<div class="idcard">' + ico('person') + '<div><small>Driver CPC card</small><b>Tom Reed</b><small>21.12.2031</small></div></div>';
const DOCS = [
  {cap: 'Driver, vehicle and company documents are in one list.', html: desk(pane('Documents', docs(['14 days left', 'late'])), 'one')},
  {cap: 'FleetYes warns the planner before a document expires.', html: desk(pane('Documents', docs(['14 days left', 'late']), 'side') + pane('Document expires soon', row('Document', 'Driver CPC card') + row('Driver', 'Tom Reed') + row('Expires', '21.12.2026', 'late') + act('Request new document', 2)))},
  {cap: 'The driver gets the request on the phone.', html: desk('') + push('Document needed', 'Your Driver CPC card expires in 14 days. Please add a photo of the new card.')},
  {cap: 'The driver takes a photo. The app reads the name and the expiry date.', html: desk(pane('Read from the photo', row('Name', 'Tom Reed') + row('Expires', '21.12.2031')), 'right') + drv(`<h3>New document</h3>${cpcCard}<button class="approve" data-go="4">Send to planner</button>`)},
  {cap: 'The planner compares the photo with the details and approves it.', html: desk(pane('Photo', cpcCard, 'side') + pane('Check the document', row('Name', 'Tom Reed', 'good') + row('Expires', '21.12.2031', 'good') + act('Approve document', 5)))},
  {cap: 'The record is up to date and ready for the next audit.', html: desk(pane('Documents', docs(['Valid', 'good'])) + pane('Audit history', row('Document requested', '14:20') + row('Photo received', '14:31') + row('Approved by planner', '14:35'), 'side'))},
];

const crew = (...r) => ['Alex Mercer', 'Owen Price', 'Erin Walsh', 'Grace Bell'].map((n, i) => row(n, ...r[i])).join('');
const tripCard = pane('Trip FY-512', row('Collection', 'Leeds · 08:00') + row('Delivery', 'Bristol · 14:30') + row('Trailer', 'Refrigerated'), 'side');
const leg = (place, kind, at) => `<div class="line"><span><b>${place}</b><small>${kind}</small></span><b>${at}</b></div>`;
const LEEDS_PINS = [[[53.715, -1.63], COLOR.ok, 'big', 'Alex Mercer'], [[53.702, -1.46], COLOR.ok, 'big', 'Erin Walsh']];
const AUTO = [
  {cap: 'Trip FY-512 needs a driver for tomorrow at 08:00.', pins: LEEDS_PINS, html: `<div class="card"><div class="warn"><i>!</i>No driver yet</div>${row('Collection', 'Leeds · 08:00')}${row('Delivery', 'Bristol · 14:30')}<button data-go="1">Find a driver</button></div>`},
  {cap: 'FleetYes checks driving hours, rest, location and vehicle for every driver.', html: desk(tripCard + pane('Checking drivers', row('Driving hours left', '✓', 'good') + row('Daily rest', '✓', 'good') + row('Distance to collection', '✓', 'good') + row('Vehicle and trailer', '✓', 'good')))},
  {cap: 'Drivers who do not fit are ruled out, and the reason is shown.', html: desk(tripCard + pane('Drivers', crew(['Best match', 'good'], ['Not enough rest', 'late'], ['No refrigerated trailer', 'late'], ['Too far away', 'late'])))},
  {cap: 'FleetYes suggests the best match. The planner makes the decision.', html: desk(tripCard + pane('Suggested driver', row('Driver', 'Alex Mercer') + row('Rest before the trip', '13 h', 'good') + row('Drive to collection', '20 min', 'good') + row('Trailer', 'Refrigerated', 'good') + act('Allocate driver', 4)))},
  {cap: 'The driver receives the trip and accepts it in the app.', html: desk(pane('Trip FY-512', row('Driver', 'Alex Mercer') + row('Status', 'Waiting for the driver', 'late')), 'right') + drv(`<h3>New trip<small>Assigned</small></h3><div class="stop trip"><div class="when"><b>08:00</b> – <b>14:30</b>${truck(COLOR.ok)}</div>${leg('Leeds', 'Collection', '08:00')}${leg('Bristol', 'Delivery', '14:30')}</div><button class="approve" data-go="5">Accept trip</button><button class="approve no" data-go="2">Reject</button><div class="nav">${['Today', 'Trips', 'Checks', 'You'].map(t => `<span>${t}</span>`).join('')}</div>`)},
  {cap: 'The trip is covered and the plan is up to date.', pins: LEEDS_PINS.slice(0, 1), html: '<div class="card done">✓ Trip allocated<span>Alex Mercer · 08:00</span></div>'},
];

const item = (t, ok) => `<div class="line"><b>${t}</b><span class="rate"><i class="${ok ? 'yes' : ''}">✓</i><i>!</i><i class="${ok ? '' : 'bad'}">✕</i></span></div>`;
const CHECK = [
  {cap: 'The driver works through the checklist before leaving.', html: desk(pane('Walkaround check', row('Vehicle', 'HGV-039') + row('Checklist', 'Tractor') + row('Signal', 'Offline', 'late')), 'right') + drv(`<h3>Tractor checklist</h3><div class="stop">${item('Tyres', false)}${item('Lights', true)}${item('Brakes', true)}${item('Fluids', true)}</div><button class="approve bad" data-go="1">Record issue</button>`)},
  {cap: 'A tyre is damaged. The driver adds a photo and a note.', html: desk(pane('Problem found', row('Part', 'Rear left tyre') + row('Photos', '2') + row('Signal', 'Offline', 'late')), 'right') + drv(`<h3>Rear left tyre</h3><div class="stop"><small>Note</small><b>Cut in the side wall</b></div><div class="stop"><small>Photos</small><b>2</b></div><button class="approve" data-go="2">Save report</button>`)},
  {cap: 'The report is saved on the phone and sent when the signal returns.', html: desk(pane('Problem found', row('Part', 'Rear left tyre') + row('Signal', 'Connected', 'good')), 'right') + drv(`<div class="ok">Report sent<br><small>Signal is back</small></div>`)},
  {cap: 'The planner sees the problem and decides what happens next.', html: desk(pane('Vehicle check · HGV-039', row('Problem', 'Rear left tyre', 'late') + row('Note', 'Cut in the side wall') + row('Photos', '2')) + pane('Decision', row('Vehicle', 'Held for repair', 'late') + row('Repair', 'Requested', 'good'), 'side'))},
];
const STORIES = [SCENES, CHECK, MAIL, DOCS, AUTO];
const EXPLORE = [['Explore the driver swap', '#fleet'], ['Explore walkaround checks', 'platform.html#vehicles'], ['Explore trip planning', 'platform.html#planning'], ['Explore document checks', 'platform.html#compliance'], ['Explore driver allocation', 'platform.html#planning']];

const UK = [[49.6, -11], [59.6, 6]], LEEDS = [[53.64, -1.95], [53.84, -1.38]];
const demoMap = baseMap('demoMap', {dragging: false, scrollWheelZoom: false, doubleClickZoom: false, touchZoom: false, boxZoom: false, keyboard: false});
demoMap.attributionControl.setPrefix(false);
const demoPins = L.layerGroup().addTo(demoMap);
let story = SCENES, scene = 0, playing = !matchMedia('(prefers-reduced-motion:reduce)').matches, timer;

function showScene(n) {
  scene = n;
  const s = story[n];
  $('scene').innerHTML = s.html;
  $('chip').classList.toggle('right', s.html.includes('class="phone'));
  $('cap').textContent = s.cap;
  $('count').textContent = `${n + 1} / ${story.length}`;
  [...$('bars').children].forEach((b, i) => { b.classList.toggle('on', i <= n); b.setAttribute('aria-current', i === n); });
  $('demoMap').classList.toggle('far', !!s.far);
  demoMap.invalidateSize({animate: false});
  demoMap.fitBounds(s.far ? UK : LEEDS, {animate: false});
  demoPins.clearLayers();
  const pin = (at, c, cls, name = '') => L.marker(at, {interactive: false, icon: icon(truck(c) + (name && `<span class="nm">${name}</span>`), cls, s.far ? [32, 27] : [50, 42])}).addTo(demoPins);
  if (s.pins) s.pins.forEach(p => pin(...p));
  else if (s.far) {
    [[57.1, -2.4], [55.95, -3.5], [54.6, -5.9], [52.6, 0.7], [51.5, -3.2], [51.5, -0.3]].forEach(p => pin(p, COLOR.ok, ''));
    pin([53.79, -1.54], s.clear ? COLOR.ok : COLOR.risk, s.clear ? '' : 'big risk');
  } else {
    pin([53.785, -1.51], COLOR.risk, 'big risk', 'Leila Hart');
    pin([53.715, -1.63], COLOR.ok, 'big', 'Alex Mercer');
  }
  schedule();
}
function schedule() {
  clearTimeout(timer);
  $('pp').innerHTML = ico(playing ? 'pause' : 'play');
  $('pp').setAttribute('aria-label', playing ? 'Pause demo' : 'Play demo');
  if (playing) timer = setTimeout(() => showScene((scene + 1) % story.length), 4500);
}
function showStory(n) {
  story = STORIES[n];
  $('walk').hidden = true;
  $('rescue').hidden = $('play').hidden = false;
  $('bars').innerHTML = story.map((_, i) => `<button aria-label="Step ${i + 1}"></button>`).join('');
  showScene(0);
}
function showDemo(n) {
  [...$('demoTabs').children].forEach((b, i) => b.setAttribute('aria-selected', i === n));
  [$('explore').textContent, $('explore').href] = EXPLORE[n];
  if (n !== 1) return showStory(n);
  clearTimeout(timer);
  $('rescue').hidden = $('play').hidden = true;
  $('walk').hidden = false;
  $('cap').textContent = 'The driver inspects the vehicle and decides what to report.';
}
$('demoTabs').innerHTML = DEMOS.map((d, i) => `<button role="tab"><svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="${DEMO_ICON[i]}"/></svg>${d}</button>`).join('');
[...$('demoTabs').children].forEach((b, i) => b.onclick = () => showDemo(i));
$('bars').onclick = e => { const i = [...$('bars').children].indexOf(e.target); if (i >= 0) showScene(i); };
$('pp').onclick = () => { playing = !playing; schedule(); };
$('scene').onclick = e => { const b = e.target.closest('[data-go]'); if (b) showScene(+b.dataset.go); };
$('watch').onclick = () => showStory(1);

/* ---------- Fleet map ---------- */
const ALERTS = [
  {n: 1, title: 'Delivery at risk', who: 'Isla Grant', id: 'FY-214', city: 'Glasgow', road: 'M8', state: 'At risk', note: 'ETA 25 min late', tag: 'Delivery at risk', at: [55.86, -4.0], text: 'Traffic on the M8 is slowing the trip. Delivery is booked for 15:00 and the driver is now expected at 15:25.', action: ['Tell the customer', 'Share the new arrival time with the delivery site and ask for a later slot.']},
  {n: 2, title: 'Next collection at risk', who: 'Leila Hart', id: 'FY-308', city: 'Leeds', to: 'Wakefield', road: 'M621', state: 'At risk', note: '15 min clash', tag: 'Collection clash', at: [53.782, -1.54], text: 'The current handover ends at 15:05. With 20 minutes to the next site, the driver will miss the 15:10 collection.'},
  {n: 3, title: 'Late for collection', who: 'Owen Price', id: 'FY-117', city: 'Liverpool', to: 'Crewe', road: 'A565', state: 'Urgent', note: '20 min overdue', tag: 'Already late', left: true, at: [53.434, -2.993], text: 'Collection was booked for 14:00. At 14:20 there is still no arrival record.', action: ['Check arrival status', 'Confirm whether the driver is at the gate. Share the updated arrival time with the collection site.']},
  {n: 4, title: 'Stationary for 2 hours', who: 'Nia Evans', id: 'FY-426', city: 'Cardiff', road: 'A48', state: 'At risk', note: 'Stopped since 12:20', tag: 'Long stop', left: true, at: [51.5, -3.15], text: 'The vehicle has not moved since 12:20. No break or delay has been recorded.', action: ['Call the driver', 'Check that the driver is safe. Then record the reason for the stop.']},
  {n: 5, title: 'Shift ends before delivery', who: 'Ravi Shah', id: 'FY-205', city: 'Birmingham', to: 'Oxford', road: 'A38(M)', state: 'Urgent', note: '45 min without cover', tag: 'No relief driver', left: true, at: [52.495, -1.885], text: 'The driver’s shift ends at 16:00. Delivery is expected at 16:45 and nobody is assigned to take over.'},
  {n: 6, title: 'Nearing daily driving limit', who: 'Finn Cole', id: 'FY-332', city: 'Cambridge', road: 'A14', state: 'Urgent', note: '25 min left', tag: 'Driving time low', at: [52.23, 0.08], text: 'The driver has 25 minutes of driving time left today. The next stop is 55 minutes away.', action: ['Plan a relief driver', 'Agree a safe place to stop. Then hand the trip to a driver with enough hours.']},
];
const DRIVERS = [
  ...ALERTS.map(a => ({name: a.who, sub: `${a.id} · ${a.city} · ${a.state}`, at: a.at, alert: a})),
  {name: 'Grace Bell', sub: 'FY-154 · Belfast', at: [54.65, -5.8]},
  {name: 'Tom Reed', sub: 'FY-487 · Exeter', at: [50.72, -3.5]},
  {name: 'Ada Stone', sub: 'London', at: [51.5, -0.3]},
  {name: 'Alex Mercer', sub: 'Morley area', at: [53.715, -1.63]},
  {name: 'Erin Walsh', sub: 'Normanton · Tractor unit, no trip', at: [53.702, -1.42]},
  {name: 'Priya Nair', sub: 'Warwick depot · No load', at: [52.285, -1.585], person: true},
  {name: 'Hugo Lane', sub: 'FY-162 · Norwich', at: [52.63, 1.25]},
  // The numbered circle on the map stands for these three.
  {name: 'Iris Cope', sub: 'FY-171 · Newcastle'}, {name: 'Noah Finch', sub: 'FY-176 · Sunderland'}, {name: 'Zara Holt', sub: 'FY-183 · Durham'},
  {name: 'Evan Marsh', sub: 'No location reported'},
];
const NIGHT = [{name: 'Maya Reid', sub: 'FY-711 · Southwaite', at: [54.8, -2.87], off: true}, {name: 'Luca Webb', sub: 'FY-728 · Cherwell Valley', at: [51.95, -1.2], off: true}];
const WAITING = [['Rosa Field', 'Leeds', 15], ['Sam Doyle', 'Crewe', 16], ['Nina Frost', 'Oxford', 16], ['Kofi Grant', 'Cardiff', 17], ['Lena Cross', 'Glasgow', 18]].map(([name, city, h]) => ({name, sub: `${city} · Shift starts ${h}:00`}));
const TRUCKS = [...DRIVERS.filter(d => !d.person), ...NIGHT, {name: 'Warwick depot', sub: 'Parked', at: [52.285, -1.585], off: true}].map((d, i) => ({...d, name: `HGV-0${21 + i}`, sub: `${d.name} · ${d.alert ? d.alert.city : d.sub}`}));
const TRAILERS = [...TRUCKS.slice(0, 7).map(d => ({...d, sub: `With ${d.name} · ${d.sub}`})), ...Array(2).fill({sub: 'Warwick depot · Parked', at: [52.285, -1.585], off: true})].map((d, i) => ({...d, name: `TRL-10${i + 1}`}));
const PRIORITY = ALERTS.filter(a => a.n !== 4).map(a => ({name: a.id, sub: `${a.who} · ${a.city}`, at: a.at, alert: a}));
const LISTS = [[...DRIVERS, ...NIGHT, ...WAITING], DRIVERS, WAITING, NIGHT, PRIORITY, TRUCKS, TRAILERS];
const INFO = ['All drivers in this fictional fleet.', 'Drivers currently on duty or available after an overnight rest.', 'Drivers whose shift has not started yet.', 'Drivers currently taking an overnight rest away from base.', 'Loads marked as priority.', 'Trucks and tractor units in this fleet.', 'Trailers in this fleet.'];
const P = {people: 'M6 7a2.5 2.5 0 100-5 2.5 2.5 0 000 5zM1 14c0-3 2-5 5-5s5 2 5 5M11 2.5a2.5 2.5 0 010 4.5M12 9c2 .5 3 2 3 5', moon: 'M13 10A6 6 0 016 3a6 6 0 107 7z', star: 'M8 1l2 5h5l-4 3 2 5-5-3-5 3 2-5-4-3h5z', truck: 'M1 3h8v8H1zM9 6h3l3 3v2H9M4 13a1 1 0 100-2 1 1 0 000 2zM12 13a1 1 0 100-2 1 1 0 000 2z', trailer: 'M1 3h14v8H1zM5 14a1 1 0 100-2 1 1 0 000 2zM11 14a1 1 0 100-2 1 1 0 000 2z'};
const STATS = [['Total drivers', 24, '#3d5370', P.people], ['Clocked in', 17, '#007a5c', P.people], ['Not clocked in', 5, '#c5283d', P.people], ['Night out', 2, '#7c3aed', P.moon], ['Priority loads', 5, '#96590a', P.star], ['Trucks', 19, '#3d5370', P.truck], ['Trailers', 9, '#3d5370', P.trailer]];
const PLANS = [
  {label: 'Fleet overview'},
  {label: 'Swap two loads', alert: 2, bounds: [[53.55, -2.15], [53.93, -1.0]], who: ['Leila Hart', 'Alex Mercer'], why: 'Leila Hart would miss the 15:10 collection in Wakefield. Swapping with Alex Mercer keeps both bookings and leaves the spare tractor free.'},
  {label: 'Spare driver and tractor', alert: 2, bounds: [[53.69, -1.62], [53.8, -1.32]], who: ['Leila Hart', 'Erin Walsh'], why: 'Leila Hart would miss the 15:10 collection in Wakefield. Erin Walsh can arrive at 14:38 with a spare tractor, leaving the later booking unchanged.'},
  {label: 'Shift handover', alert: 5, bounds: [[52.26, -2.1], [52.52, -1.4]], who: ['Ravi Shah', 'Priya Nair'], why: 'Ravi Shah’s shift ends at 16:00, before delivery at 16:45. Priya Nair can take over the same vehicle in Warwick at 15:55.'},
];
const NAMED = ['Grace Bell', 'Owen Price', 'Alex Mercer', 'Priya Nair', 'Ada Stone']; // the only labels the original shows at UK level
const HOME = [[49.9, -10.4], [56.6, 6.9]];
const S = {stat: 1, plan: 0, tab: 'alerts', alert: null, only: false};
const reviewed = new Set();

const map = baseMap('fleetMap', {scrollWheelZoom: false});
L.control.zoom({position: 'topright'}).addTo(map);
map.attributionControl.setPrefix('Leaflet');
const pins = L.layerGroup().addTo(map);

const alertOf = n => ALERTS.find(a => a.n === n);
const urgent = a => a.state === 'Urgent';
const num = a => `<span class="num ${urgent(a) ? 'urgent' : ''}">${a.n}</span>`;
const list = () => LISTS[S.stat];

function fit() {
  map.invalidateSize({animate: false});
  if (S.plan) map.fitBounds(PLANS[S.plan].bounds);
  else if (S.alert) map.setView(alertOf(S.alert).at, 13.5);
  else map.fitBounds(HOME);
}
function drawPins() {
  pins.clearLayers();
  const plan = PLANS[S.plan];
  let shown = list().filter(d => d.at);
  if (S.plan) shown = shown.filter(d => plan.who.includes(d.name));
  if (S.only) shown = shown.filter(d => d.alert);
  const uk = (S.stat < 2 || S.stat === 5) && !S.plan && !S.alert;
  shown.forEach(d => {
    const a = d.alert, c = d.off ? COLOR.off : !a ? COLOR.ok : urgent(a) ? COLOR.urgent : COLOR.risk;
    const body = d.person ? '<span class="dot">' + ico('person') + '</span>' : truck(c);
    const tag = a && S.alert !== a.n ? `<span class="tag">${a.tag}</span>` : '';
    L.marker(d.at, {title: d.name, icon: icon(body + (a ? num(a) : '') + tag + (uk && !NAMED.includes(d.name) ? '' : `<span class="nm">${d.name}</span>`), a && a.left ? 'left' : '', d.person ? [20, 20] : [36, 30])})
      .on('click', () => a && openAlert(a.n)).addTo(pins);
  });
  const overview = S.stat < 2 && !S.plan && !S.only;
  if (overview) L.marker([54.75, -1.7], {title: '3 drivers', icon: icon('<span class="cluster">3</span>', '', [28, 28])}).addTo(pins);
  $('hint').hidden = !overview || !!S.alert;
}
function detail(a) {
  const planTab = S.tab === 'plans';
  const slot = (t, who, route, eta) => `<div class="slot"><b>${t}</b><div><b>${who}</b><br>${route}<br><span class="eta">${eta}</span></div></div>`;
  let cover = '';
  if (a.n === 2) {
    const spare = S.plan === 2;
    cover = `<div class="cover"><b>Suggested cover</b><div class="seg"><button data-plan="1" aria-pressed="${!spare}">Swap two loads</button><button data-plan="2" aria-pressed="${spare}">Use a spare driver</button></div>` +
      (spare ? '<p>Erin Walsh is clocked in at Normanton with a tractor unit and no trip assigned. Alex Mercer keeps the 15:45 load.</p>' + slot('15:10', 'Erin Walsh', 'Wakefield to Doncaster', 'ETA 14:38 · 32 min to spare')
             : '<p>Alex Mercer takes Leila Hart’s collection. Leila Hart takes Alex Mercer’s later load.</p>' + slot('15:10', 'Alex Mercer', 'Wakefield to Doncaster', 'ETA 15:00 · 10 min to spare') + slot('15:45', 'Leila Hart', 'Morley to York', 'ETA 15:35 · 10 min to spare')) +
      `<button class="show" data-plan="${spare ? 2 : 1}">Show drivers on map</button><details><summary>Check the timings</summary>${spare ? '<p>Erin Walsh can leave Normanton at 14:20. The drive to Wakefield takes 18 minutes, so arrival is at 14:38.</p>' : '<p>Alex Mercer can leave at 14:20. The drive to Wakefield takes 40 minutes, so arrival is at 15:00.</p><p>Leila Hart is free at 15:05. The drive to Morley takes 30 minutes, so arrival is at 15:35.</p>'}</details><p>Example plan with fictional assignments.</p></div>`;
  } else if (a.n === 5) {
    cover = '<div class="cover"><b>Suggested relief driver<br>Priya Nair</b><p>Priya Nair is clocked in at the Warwick depot with no load assigned.</p><p>Meet Ravi Shah at 15:45. Priya Nair takes over HGV-025 at 15:55, before the 16:00 shift end. Delivery 16:45, relief shift ends 18:00.</p><button class="show" data-plan="3">Show drivers on map</button><p>Example plan with fictional assignments.</p></div>';
  } else if (a.action) {
    cover = `<div class="cover act"><small>Suggested action</small><br><b>${a.action[0]}</b><p>${a.action[1]}</p></div>`;
  }
  const done = reviewed.has(a.n);
  return `<div class="detail"><div class="line"><button class="back" data-back>${planTab ? 'Back to suggested plans' : 'Back to fleet'}</button><button class="sm sp" data-step="-1">Previous alert</button><button class="sm" data-step="1">Next alert</button></div>
    <div class="line">${num(a)} ${a.id}<b class="sp" style="color:${urgent(a) ? '#7d1f2b' : '#8f4a0c'};font-weight:600">${a.state} · ${a.note}</b></div>
    ${truck(urgent(a) ? COLOR.urgent : COLOR.risk)}<h3>${a.title}</h3><p>${ico('pin')}${a.city}${a.to ? ' to ' + a.to : ''} <span class="road">${a.road}</span> Driver · ${a.who}</p>
    <p>${a.text}</p>${cover}
    <button class="sm" data-locate>${ico('fit')}Locate on map</button> <button class="sm" data-review aria-pressed="${done}">✓ ${done ? 'Reviewed' : 'Mark as reviewed'}</button></div>`;
}
function panel() {
  const people = list();
  const alertCount = S.stat === 1 ? ALERTS.length : 0;
  $('ptabs').innerHTML = [['plans', 'Suggested plans'], ['alerts', 'Alerts', alertCount], ['drivers', S.stat > 3 ? STATS[S.stat][0] : 'Drivers', STATS[S.stat][1]]].map(([k, t, c]) => `<button role="tab" data-tab="${k}" aria-selected="${S.tab === k}">${t}${c === undefined ? '' : ` <em>${c}</em>`}</button>`).join('');
  let h;
  if (S.alert) h = detail(alertOf(S.alert));
  else if (S.tab === 'plans') h = S.stat === 1 ? PLANS.slice(1).map((p, i) => `<button class="item" data-plan="${i + 1}"><span><b>${p.label}</b><small>${p.who.join(' · ')}</small></span></button>`).join('') : '<p class="info">No suggested plans for this list.</p>';
  else if (S.tab === 'alerts') h = alertCount ? ALERTS.map(a => `<button class="item" data-alert="${a.n}">${num(a)}<span><b>${a.title}</b><small>${a.who} · ${a.city} · ${a.road}</small></span><span class="r">${a.state} · ${a.note}</span></button>`).join('') : '<p class="info">No alerts for this list.</p>';
  else h = `<p class="info">${INFO[S.stat]}</p>` +
    people.map(d => d.alert ? `<button class="item" data-alert="${d.alert.n}"><span><b>${d.name}</b><small>${d.sub}</small></span><span class="r">${num(d.alert)}</span></button>` : `<div class="item"><span><b>${d.name}</b><small>${d.sub}</small></span></div>`).join('');
  $('pbody').innerHTML = h;
  $('pbody').className = 'pbody ' + (S.tab === 'alerts' ? 'alerts' : '');
  $('pbody').scrollTop = 0;
}
function render(refit = true) {
  $('stats').innerHTML = STATS.map(([t, n, c, d], i) => `<button data-stat="${i}" aria-pressed="${S.stat === i}" style="--c:${c}"><i><svg width="15" height="15" viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="${d}"/></svg></i><span>${t}<b>${n}</b></span></button>`).join('');
  [...$('opts').querySelectorAll('button')].forEach((b, i) => b.setAttribute('aria-pressed', S.plan === i));
  $('why').hidden = !S.plan;
  $('why').textContent = PLANS[S.plan].why || '';
  $('located').innerHTML = S.plan ? ico('pin') + 'Comparing 2 locations' : S.stat === 1 ? ico('pin') + '16 of 17 with a reported location' : S.stat === 3 ? ico('pin') + '2 of 2 with a reported location' : '';
  $('only').setAttribute('aria-pressed', S.only);
  $('only').hidden = S.stat !== 1;
  panel();
  drawPins();
  if (refit) fit();
}
function openPlan(i) { Object.assign(S, {stat: 1, plan: i, only: false, alert: PLANS[i].alert || null, tab: i ? 'plans' : 'alerts'}); render(); }
function openAlert(n) { Object.assign(S, {stat: 1, plan: 0, alert: n, tab: 'alerts'}); render(); }

$('opts').insertAdjacentHTML('beforeend', PLANS.map((p, i) => `<button data-plan="${i}">${p.label}</button>`).join(''));
$('only').onclick = () => { S.only = !S.only; render(false); };
document.querySelector('.fleet').addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.plan) openPlan(+d.plan);
  else if (d.alert) openAlert(+d.alert);
  else if (d.stat) { Object.assign(S, {stat: +d.stat, plan: 0, alert: null, only: false, tab: d.stat === '1' ? 'alerts' : 'drivers'}); render(); }
  else if (d.tab) { Object.assign(S, {tab: d.tab, plan: 0, alert: null}); render(); }
  else if ('back' in d) { Object.assign(S, {plan: 0, alert: null}); render(); }
  else if (d.step) openAlert((S.alert - 1 + +d.step + ALERTS.length) % ALERTS.length + 1);
  else if ('locate' in d) map.setView(alertOf(S.alert).at, 13.5);
  else if ('review' in d) { reviewed.has(S.alert) ? reviewed.delete(S.alert) : reviewed.add(S.alert); render(false); }
});
const reset = L.control({position: 'topright'});
reset.onAdd = () => {
  const el = L.DomUtil.create('div', 'leaflet-bar');
  el.innerHTML = '<a href="#fleet" role="button" aria-label="Fit map" title="Fit map">' + ico('fit') + '</a>';
  L.DomEvent.on(el, 'click', e => { L.DomEvent.stop(e); fit(); });
  return el;
};
reset.addTo(map);

showDemo(0);
render();
