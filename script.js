
const $ = id => document.getElementById(id);

const city = $('city');

for (let i = 0; i < 19; i++) {
    let b = document.createElement('div');
    b.className = 'building';
    b.style.height = (25 + Math.random() * 70) + '%';
    city.appendChild(b);
}

let audioCtx = null;
let soundOn = true;
let current = 0;
let lineTimer = null;
let choice1 = null;
let choice2 = null;
let started = false;

const scenes = [

{
    chapter: 'SCENE 1 // CITY-09',
    caption: 'CITY-09 • 02:17 AM',
    tint: '',
    zoom: 1.08,
    drone: [50, 52],
    rain: true,

    lines: [
        ['NARRATOR',
        'In City-09, the night never ended. Tower lights watched every street, and the people had forgotten what a real sunrise looked like.'],

        ['NARRATOR',
        'A maintenance drone named NOVA drifted between the rooftops. Small, scratched, and easy to overlook — but carrying a curious mind.'],

        ['NOVA',
        'Routine patrol complete. No faults detected. ...Wait. What is that sound?'],

        ['NARRATOR',
        'A pulse of blue light flickered from an old communication tower. A signal that should not exist.']
    ]
},

{
    chapter: 'SCENE 2 // THE SIGNAL',
    caption: 'UNKNOWN SIGNAL DETECTED',
    tint: 'rgba(0,80,130,.12)',
    zoom: 1.25,
    drone: [66, 48],
    rain: true,

    lines: [
        ['NOVA',
        'Signal source: the old Helix Laboratory. Access has been forbidden for twelve years.'],

        ['NARRATOR',
        'A voice crackled through Nova’s receiver. It was soft, familiar, and almost lost beneath the static.'],

        ['DR. MIRA',
        'Nova... if you can hear me, please. The city core is failing. You have to find the backup key.'],

        ['NOVA',
        'Dr. Mira? You built me. I thought you were gone.'],

        ['DR. MIRA',
        'There is still time. But the central system has started its final shutdown.']
    ]
},

{
    chapter: 'SCENE 3 // HELIX LABORATORY',
    caption: 'HELIX LAB • RESTRICTED ZONE',
    tint: 'rgba(80,0,100,.18)',
    zoom: 1.42,
    drone: [42, 54],
    rain: false,

    lines: [
        ['NARRATOR',
        'Nova crossed the silent industrial district. The camera follows its tiny blue light into the abandoned laboratory.'],

        ['NOVA',
        'Security doors sealed. Power at twelve percent. This place remembers me...'],

        ['DR. MIRA',
        'The backup key is inside the core chamber. But the security system will challenge you.'],

        ['NARRATOR',
        'A red scanner swept across the room. Somewhere below, a giant machine began to wake.'],

        ['NOVA',
        'I am not leaving without the key.']
    ]
},

{
    chapter: 'SCENE 4 // FIRST DECISION',
    caption: 'THE CORE CHAMBER',
    tint: 'rgba(0,40,80,.2)',
    zoom: 1.55,
    drone: [50, 49],
    rain: false,

    lines: [
        ['NARRATOR',
        'At the center of the laboratory, Nova found two routes. One led to the backup key. The other led to a sealed memory archive containing Dr. Mira’s last recording.'],

        ['NOVA',
        'The city needs the key. But I need to know what happened to Mira.']
    ],

    choice: {
        title: 'Which path should Nova take?',
        prompt: 'Your decision changes what Nova discovers.',

        options: [
            ['GET THE BACKUP KEY', 'key'],
            ['OPEN THE MEMORY ARCHIVE', 'memory']
        ]
    }
},

{
    chapter: 'SCENE 5 // THE LAST DEFENSE',
    caption: 'CORE SECURITY ACTIVATED',
    tint: 'rgba(120,0,30,.22)',
    zoom: 1.32,
    drone: [58, 50],
    rain: false,

    lines: [
        ['NARRATOR',
        'The core chamber shook. A security guardian rose from the floor, its red eye locking onto Nova.'],

        ['GUARDIAN',
        'UNAUTHORIZED UNIT. SURRENDER THE SIGNAL.'],

        ['NOVA',
        'I am not your enemy. I am trying to save this city.'],

        ['DR. MIRA',
        'Nova, listen. The system can be stopped — but only one power cell remains. You must choose where it goes.'],

        ['NARRATOR',
        'Nova looked at the glowing cell. Beyond the laboratory walls, the city lights began to blink out.']
    ]
},

{
    chapter: 'SCENE 6 // FINAL DECISION',
    caption: 'ONE CELL • TWO FUTURES',
    tint: 'rgba(0,60,100,.2)',
    zoom: 1.18,
    drone: [50, 47],
    rain: false,

    lines: [
        ['NOVA',
        'I can send the energy to the city grid... or use it to bring Mira’s life-support system back online.'],

        ['NARRATOR',
        'There was no time for another plan. Nova had to decide what mattered most.']
    ],

    choice: {
        title: 'What should Nova save?',
        prompt: 'This choice determines the ending.',

        options: [
            ['RESTORE THE CITY', 'city'],
            ['SAVE DR. MIRA', 'mira']
        ]
    }
}

];

function beep(freq = 440, dur = .12, type = 'sine', vol = .035) {

    if (!soundOn) return;

    try {
        audioCtx = audioCtx ||
            new (window.AudioContext || window.webkitAudioContext)();

        let o = audioCtx.createOscillator();
        let g = audioCtx.createGain();

        o.type = type;
        o.frequency.value = freq;
        g.gain.value = vol;

        o.connect(g);
        g.connect(audioCtx.destination);

        o.start();

        g.gain.exponentialRampToValueAtTime(
            .001,
            audioCtx.currentTime + dur
        );

        o.stop(audioCtx.currentTime + dur);

    } catch (e) {}
}

function ambience() {

    if (!soundOn) return;

    try {
        audioCtx = audioCtx ||
            new (window.AudioContext || window.webkitAudioContext)();

        let o = audioCtx.createOscillator();
        let g = audioCtx.createGain();

        o.type = 'sine';
        o.frequency.value = 54;
        g.gain.value = .012;

        o.connect(g);
        g.connect(audioCtx.destination);

        o.start();

        window.ambienceOsc = o;
        window.ambienceGain = g;

    } catch (e) {}
}

function stopAmbience() {

    try {
        window.ambienceGain?.gain.setTargetAtTime(
            0,
            audioCtx.currentTime,
            .2
        );

        window.ambienceOsc?.stop(audioCtx.currentTime + 1);

    } catch (e) {}
}

function flash() {

    $('flash').style.transition = 'opacity .25s';
    $('flash').style.opacity = '.85';

    setTimeout(() => {
        $('flash').style.opacity = '0';
    }, 280);
}

function showLine(speaker, line) {

    $('speaker').textContent = speaker;
    $('line').textContent = line;

    beep(
        speaker === 'NOVA' ? 520 :
        speaker === 'DR. MIRA' ? 660 :
        speaker === 'GUARDIAN' ? 170 : 390,
        .08,
        speaker === 'GUARDIAN' ? 'sawtooth' : 'sine'
    );
}

function setScene(i) {

    current = i;

    let s = scenes[i];

    $('chapter').textContent = s.chapter;
    $('caption').textContent = s.caption;
    $('caption').style.opacity = 1;

    $('world').style.transform = `scale(${s.zoom})`;
    $('sceneTint').style.background = s.tint;

    $('rain').style.display = s.rain ? 'block' : 'none';

    $('drone').style.left = s.drone[0] + '%';
    $('drone').style.top = s.drone[1] + '%';

    $('drone').classList.toggle('damaged', i >= 4);

    $('holo').classList.toggle(
        'show',
        i === 1 || i === 2 || i >= 4
    );

    flash();

    $('bar').style.width = (i / 6 * 100) + '%';

    playLines(s.lines, 0, i);
}

function playLines(lines, n, sceneIndex) {

    if (sceneIndex !== current) return;

    if (n >= lines.length) {

        let c = scenes[sceneIndex].choice;

        if (c) {
            showChoice(c);
            return;
        }

        setTimeout(() => nextScene(), 800);
        return;
    }

    showLine(lines[n][0], lines[n][1]);

    $('bar').style.width =
        ((sceneIndex + (n + 1) / lines.length) / 6 * 100) + '%';

    clearTimeout(lineTimer);

    lineTimer = setTimeout(
        () => playLines(lines, n + 1, sceneIndex),
        Math.max(5200, lines[n][1].length * 52)
    );
}

function nextScene() {

    if (current < scenes.length - 1) {
        setScene(current + 1);
    } else {
        finish();
    }
}

function showChoice(c) {

    clearTimeout(lineTimer);

    $('choices').style.display = 'block';

    $('choiceTitle').textContent = c.title;
    $('choicePrompt').textContent = c.prompt;

    let holder = $('choiceButtons');

    holder.innerHTML = '';

    c.options.forEach(([label, val]) => {

        let b = document.createElement('button');

        b.textContent = label;

        b.onclick = () => {

            if (current === 3) {
                choice1 = val;
            } else {
                choice2 = val;
            }

            $('choices').style.display = 'none';

            beep(740, .2);

            $('speaker').textContent = 'NOVA';
            $('line').textContent =
                'Decision recorded. Moving forward...';

            setTimeout(() => nextScene(), 1300);
        };

        holder.appendChild(b);
    });
}

function finish() {

    stopAmbience();

    $('bar').style.width = '100%';
    $('dialogue').style.display = 'none';
    $('choices').style.display = 'none';
    $('endScreen').style.display = 'flex';
    $('caption').style.opacity = 0;

    let title, txt;

    if (choice2 === 'city' && choice1 === 'key') {

        title = 'THE CITY REMEMBERS';

        txt = 'Nova sends the last power cell into the city grid. One by one, the towers glow again. The people step outside and see the first sunrise in twelve years. Mira’s voice fades, but her final message remains: “You were always more than a machine.”';

    } else if (choice2 === 'mira') {

        title = 'A FRIENDSHIP REIGNITED';

        txt = 'Nova sends the last power cell to Mira’s life-support system. Her eyes open. The city falls dark, but Mira promises they will find another way. Together, they face the unknown — no longer creator and creation, but friends.';

    } else {

        title = 'A SIGNAL OF HOPE';

        txt = 'Nova restores the city’s power, even though the backup key was never fully recovered. The lights return only in patches, but across the rooftops, people begin helping one another. A small blue signal blinks into the night: hope is still alive.';
    }

    $('endTitle').textContent = title;
    $('endText').textContent = txt;
}

function start() {

    if (started) return;

    started = true;

    $('titleScreen').style.display = 'none';
    $('dialogue').style.display = 'block';

    ambience();

    setScene(0);
}

function restart() {

    clearTimeout(lineTimer);

    choice1 = null;
    choice2 = null;
    current = 0;
    started = false;

    $('endScreen').style.display = 'none';
    $('dialogue').style.display = 'block';

    $('drone').classList.remove('damaged');

    $('world').style.transform = 'scale(1)';

    $('holo').classList.remove('show');

    $('bar').style.width = '0';

    $('choices').style.display = 'none';

    $('titleScreen').style.display = 'flex';
}

function advance() {

    if (!started ||
        $('choices').style.display === 'block') return;

    clearTimeout(lineTimer);

    nextScene();
}

$('startBtn').onclick = () => {
    start();
    beep(600, .25);
};

$('restartBtn').onclick = () => {
    restart();
    beep(500, .15);
};

$('skipBtn').onclick = () => {

    if (started &&
        $('choices').style.display !== 'block') {

        clearTimeout(lineTimer);
        nextScene();
    }
};

$('soundBtn').onclick = () => {

    soundOn = !soundOn;

    $('soundBtn').textContent =
        soundOn ? '♫ SOUND ON' : '♫ SOUND OFF';

    if (!soundOn) {
        stopAmbience();
    } else {
        ambience();
    }
};

$('movie').addEventListener('click', e => {

    if (e.target.closest('button')) return;

    if (started) advance();
});

document.addEventListener('keydown', e => {

    if (e.code === 'Space') {

        e.preventDefault();

        if ($('titleScreen').style.display !== 'none') return;

        advance();
    }
});
